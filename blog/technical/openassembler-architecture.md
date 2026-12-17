---
title: Inside OpenAssembler: Removing Host and Memory Bottlenecks for Whole-Model Parity
summary: How removing per-shape rejects, fixing a 192-to-128 register spill, moving index checks onto the GPU, and using per-phase CUDA graphs cut enqueue overhead from 429 µs to 52 µs.
badge: 02 · Runtime & Whole-Model Parity
meta: Runtime Optimization · Dec 2026
pills: Target: A100 / SM80, Snapshot: Dec 2 Corpus + Dec 7–17 Updates
nav_label: Runtime & Whole-Model Parity
---

For the current five-layer architecture, read [OpenAssembler Top to Bottom](/blog/technical/openassembler-top-to-bottom.html), or visit the documentation site at [openassembler.lucaf.me](https://openassembler.lucaf.me) and the paper at [arXiv:2612.18701](https://arxiv.org/abs/2612.18701).

This article focuses on a specific engineering problem in OpenAssembler's runtime: why whole-model training and inference performance often depends as much on host launch latency and device error checking as on raw matrix throughput.

## 1. Two Frontends Sharing One Backend

Machine learning repositories usually mix high-level framework modules with small custom kernels. OpenAssembler handles both inputs through two converging frontends backed by one SM80 machine emitter and direct CUDA driver runtime:

<!-- viz:dual-frontend -->

On the standalone path, typed Python `@kernel` functions parse through static AST inspection without executing arbitrary module imports, raw PTX goes through an internal linker, and CUDA `.cu` sources compile via `nvcc --ptx`. Host PyTorch extension code (`torch/extension.h`, `PYBIND11_MODULE`, triple-chevron launches) is stripped behind `#if 0` guards using 14 stub headers so device code compiles cleanly and can register into model graphs via `@custom_op` or `[[model.custom_ops]]`.

On the model path, `modelfront/` captures CPU `nn.Module` graphs using `OAFxTracer`, derives symbolic backward steps, plans tensor storage with SSA buffer reuse, and compiles native OpenAssembler cubins. At runtime, PyTorch provides tensor memory allocations and the CUDA stream while OpenAssembler executes the machine code.

## 2. Four Structural Fixes Behind Whole-Model Parity

If you judge a compiler only by isolated GEMM throughput, losing to cuBLAS would seem to guarantee slow end-to-end training. Yet in the December 2 benchmark run across five whole-stack A100-40GB repositories (10 train and inference configs), OpenAssembler moved from **0.07–0.86×** of TorchInductor to faster runtimes in **19 of 20 passing measurements (1.32–4.99×)**. Subsequent December 7 and December 17 work expanded test coverage to 5,848 local tests and kept parity on **23 of 24 small and standard measurements**.

Four targeted compiler and runtime changes accounted for almost all of that gain:

1. **Generalizing kernel shape support:** Replacing shape-specific admission with register-tiled FP32 GEMM, implicit-GEMM convolution, deterministic reductions, and wide-row normalization removed fallback stalls (including lifting earlier 65,535-row and 1,024-column limits).
2. **Fixing a register allocator spill:** Large matrix kernels had been spilling up to 192 registers. Tightening register reuse brought usage down to 128 registers and raised active warp occupancy.
3. **Moving index checks to the GPU:** Checking embedding indices and cross-entropy targets on the host forced a CPU synchronization stall on every step. `_STATUS_OPS` validation now checks bounds on the device, marks invalid rows with `NaN`, and reports status cleanly without stalling normal batches.
4. **Per-phase CUDA graphs and guarded fast forward:** Replaying fixed launch sequences through CUDA graphs (`cuGraphExecKernelNodeSetParams`) and a slim `_fast_forward` dispatch path dropped `causal_decoder-small` host enqueue time from `429 µs` down to `52 µs`, matching direct kernel launches bit-for-bit.

<!-- viz:enqueue-stages -->

## 3. December 2 A100 Corpus Comparison

The interactive chart below shows the December 2 baseline alongside the tuned December 2 corpus run in microseconds per step on an A100-40GB worker (`exp/triton_parity/RESULTS.md`), compared against eager PyTorch and TorchInductor:

<!-- viz:oa-bench -->

## 4. Where Throughput Still Trails

> **Bottleneck Check:** On `causal_decoder · standard` inference in the Dec 2 run, OpenAssembler finished in `357 µs` compared to TorchInductor's `339 µs` (`0.95×`). Profiling traced the gap directly to the large FP32 LM-head GEMM, which executed at roughly half of cuBLAS SGEMM speed. Similarly, on the broader December benchmark branch, large dense inference shapes stood at `2/10` parity against TorchInductor (`9/10` on small and standard inference).

When host launch overhead disappears, compute-heavy single matrix multiplies expose raw instruction scheduling efficiency. To see how OpenAssembler mapped 128-bit SM80 words from bit-flip probes and diagnosed hardware barrier hazards, read [Black-Box SM80 SASS](/blog/technical/sm80-reverse-engineering.html).
