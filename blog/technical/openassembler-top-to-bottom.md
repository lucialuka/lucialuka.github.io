---
title: OpenAssembler Top to Bottom: How a PyTorch Repo Compiles to Native SM80 SASS
summary: A clear, top-to-bottom walkthrough of OpenAssembler's architecture, from zero-TOML repo discovery and converging frontends down to SM80 scheduling, CUDA 13 cubin splicing, and A100 runtime execution.
badge: 01 · Architecture Walkthrough
meta: OpenAssembler · Dec 2026
pills: Website: openassembler.lucaf.me, Paper: arXiv:2612.18701, Tests: 5,848 local passing
nav_label: OpenAssembler Top to Bottom
---

Most GPU compilers live deep inside vendor toolchains where you pass in framework code at the top and trust a closed binary box to spit out GPU machine code at the bottom. [OpenAssembler](https://openassembler.lucaf.me) replaces that box for NVIDIA Ampere (`sm_80` / A100) so the entire path from a Python repository to executable cubins stays inspectable and under project ownership, with no Triton, TorchInductor, `ptxas`, or cuBLAS fallback at runtime.

This post walks through the updated architecture from top to bottom. It follows the actual path data takes when you point the CLI at a model repository or kernel file. For full CLI reference docs and updated benchmarks, visit [openassembler.lucaf.me](https://openassembler.lucaf.me) or read the paper at [arXiv:2612.18701](https://arxiv.org/abs/2612.18701).

<!-- viz:oa-top-down-arch -->

## 1. Entry Point and Safe Repository Discovery

Compilation starts at `project.py` and `repository.py`. When you point OpenAssembler at an ordinary PyTorch repository, you do not have to hand-write a build manifest first. The zero-TOML discovery pass walks tracked source files using Python's standard-library AST parser. Because it reads syntax trees instead of importing modules, untrusted repository setup scripts never execute during scanning.

Sometimes static AST rules find multiple candidate model classes or cannot isolate a unique input shape contract. For those ambiguous cases, OpenAssembler provides an opt-in `--discovery-assistant` flag (`local`, `nemotron`, `ollama`, or `hybrid`) inside `modelfront/discovery*.py`. Before proposing anything, a static RAM guard blocks oversized definitions above `150M` parameters. The assistant then runs a bounded three-gate counterexample-guided loop (at most three rounds) using only pure-stdlib AST context. On a 21-repository test corpus, the calibrated offline `local` policy recovers `17/17` valid contracts and rejects `4/4` invalid cases, while remaining isolated from backend SM80 code generation. Across local runs, SSH hosts, and Modal GPU workers, the CLI prints structured live stage progress so each phase from discovery to execution is visible.

## 2. Two Frontends Meet at One Intermediate Representation

Real ML codebases rarely fit cleanly into one abstraction. A team might write almost everything in standard `torch.nn.Module` layers while dropping into raw CUDA C++ for one custom normalization step. OpenAssembler supports both habits with two converging frontends:

1. **The PyTorch model route (`modelfront/graph.py`):** A CPU graph tracer (`OAFxTracer`) records forward operations, performs symbolic automatic differentiation for training, and lowers operations into SSA form with in-place buffer reuse (`allow_inplace`). Developers can wire custom kernels into a model graph via `@custom_op` or `[[model.custom_ops]]` and either supply a matching backward pass or let OpenAssembler derive gradients where supported.
2. **The standalone kernel route (`pyfront/`, `cppfront.py`, `ptx/`):** Typed `@kernel` and `@device` Python functions compile from AST directly, raw PTX flows through an internal linker and inliner, and CUDA C++ `.cu` files pass through cleanly even when they were originally written as PyTorch extensions. `cppfront.py` ships 14 PyTorch extension stub headers and strips C++ host glue using `#if 0` guards so only device kernels continue down the pipeline.

Both routes lower into one shared intermediate representation, and any unsupported operator stops compilation with an explicit error instead of falling back silently.

## 3. Middle Passes, Register Allocation, and SM80 Scheduling

Once kernels live in a common IR, `opt/` and `backend/` prepare them for physical Ampere silicon. Rather than letting a downstream assembler hide scheduling decisions, OpenAssembler owns these lowering passes directly:

- **Arithmetic and control flow:** Loops can unroll up to 4x, dead code and redundant moves are eliminated, and constant 32-bit integer division lowers through Z3-proved identities across 66 cases.
- **Register allocation:** A liveness-driven allocator (`ra.py`) assigns physical registers across `R0..R249`, spilling overflow into a bounded 256-slot local stack frame only when pressure demands it.
- **Latency and barrier scheduling:** The instruction scheduler (`sched.py`) tracks six SM80 hardware scoreboards to insert wait masks and yield bits accurately. After a hardware bug surfaced on real A100 runs where shared-memory writes raced ahead of warp barriers, the scheduler also wraps divergent loops exiting toward a barrier in `BSSY`/`BSYNC` reconvergence pairs.
- **Tensor core pipeline (`backend/tensor.py`):** Matrix workloads emit warp-level `HMMA.16816`, asynchronous shared-memory copies (`LDGSTS`), matrix loads (`LDSM`), 15-cycle epoch drains, and register `.reuse` hints.

## 4. 128-Bit Machine Encoding, Cubin Splicing, and Verification

At the bottom of the compiler, `isa/` packs every scheduled operation into a 128-bit Ampere instruction word. Instead of guessing undocumented encodings or trusting disassembly text blindly, `Encoder("sm_80")` holds **627 scalar templates across 86 base mnemonics** learned from `13,800` observed instruction records and `136` bit-flip fuzzing seeds, plus **54** tensor templates. Every word checks bit positions explicitly: opcode (`0..8`), form (`9..11`), predicate (`12..15`), stall cycles (`105..108`), active-low yield (`109`), barrier waits (`110..121`), and reuse bits (`122..125`).

To hand machine code to NVIDIA's driver without invoking `ptxas` for kernel bodies, `container/` splices OpenAssembler's encoded `.text.<kernel>` bytes directly into a donor ELF64 cubin shell, supporting both **CUDA `<=12.x` ABI v7** and **CUDA `13.0+` ABI v8** (read via `(e_flags >> 8) & 0xFF`). Provenance checks in `native_ownership.py` record SHA-256 hashes inside `manifest.json` so every loaded cubin can be traced back to OpenAssembler output.

Before touching a real GPU, kernels can run on `emu/`, a software CTA SASS emulator paired with a PTX reference interpreter. Registers initialize to poisoned values (`0xdeadbeef`), buffers carry `0xa5` canaries, and tensor math uses exact IEEE-754 `Fraction` arithmetic alongside 24-bit truncation (`RZ`) behavior across 1,024 lanes.

## 5. Direct Driver Runtime and Recent A100 Capabilities

At execution time, `modelfront/runtime.py` loads owned cubins directly through `ctypes` against `libcuda.so.1` with a `4,096`-entry kernel argument cache. Launch overhead stays low by capturing per-phase CUDA graphs (`cuGraphExecKernelNodeSetParams`), using a guarded `_fast_forward` path, and checking embedding or loss indices directly on the GPU (`_STATUS_OPS`) rather than pulling error flags back to the CPU on every step. Whole training steps replay via `TrainingReplay`, while autoregressive generation runs through `DecodeSession`.

Recent updates also added tuned kernels for common transformer and vision bottlenecks:

- **Fused FP32 decode attention:** A short-query decode path runs attention in `31.23 µs` and a full KV-cache update plus attention step in `54.27 µs` at 8,192 keys, compared with `126.08 µs` for TorchInductor on A100.
- **Selected projection and shortlist training:** Runs forward in `30.59 µs` versus `326.14 µs` for TorchInductor, and forward plus backward in `279.30 µs` versus `807.04 µs`.
- **Checked gather, index reductions, and convolutions:** Added fast checked gather (`3.20 µs` forward, `8.70 µs` backward), FP32 index reductions verified clean under Memcheck/Racecheck/Synccheck, grouped `ConvTranspose1d/2d`, compensated `tf32x3_f32_accum`, and opt-in BF16 matrix operands (which speed up causal decoder runs from `2.42 ms` to `0.76 ms` while remaining opt-in due to wider numeric tolerance).
- **Specialists and test coverage:** Exact matrix (`gemm`, `44` contracts with `36` tuned) and normalization (`rowwise`, `58` contracts tested with `5` promoted) generators supplement generic codegen. Locally, the suite passes **5,848 tests**, alongside **23/24** wins against TorchInductor on small and standard measurements from the December 7 A100 sweep.

Honest engineering scope matters as much as wins. OpenAssembler targets `sm_80` only, and large inference workloads still hit a throughput ceiling when dense FP32 matrix multiplications dominate (parity stands at `2/10` on large inference vs `9/10` on small and standard inference on the broader benchmark branch, and isolated GEMM kernels still trail cuBLAS and same-source `ptxas`).

If you want to inspect specific flags, read benchmark tables, or follow ongoing passes, check [openassembler.lucaf.me](https://openassembler.lucaf.me) and [arXiv:2612.18701](https://arxiv.org/abs/2612.18701). For a closer look at how the SM80 instruction table was built from bit-flip probes, read [Black-Box SM80 SASS](/blog/technical/sm80-reverse-engineering.html).
