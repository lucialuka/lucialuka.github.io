---
title: Black-Box SM80: Cracking 128-Bit SASS Words, Scoreboards, and Hardware-Only Bugs
summary: Mapping 627 instruction templates across 86 base mnemonics via bit-flip fuzzing, why disassembly text drops bits, debugging a divergent-loop BAR.SYNC race on A100s, and keeping a negative-control log.
badge: 03 · Reverse Engineering
meta: SM80 ISA & Hardware Verification · Dec 2026
pills: Templates: 627 across 86 mnemonics, Observed: 13,800 records
nav_label: Black-Box SM80 SASS
---

NVIDIA documents PTX publicly, while the binary format of SM80 SASS machine instructions remains undocumented. To build a direct assembler and ELF splicer ([openassembler.lucaf.me](https://openassembler.lucaf.me), [arXiv:2612.18701](https://arxiv.org/abs/2612.18701)), OpenAssembler probed real tool output and A100 silicon directly.

## 1. Decoding the 128-Bit Ampere Instruction Word

Rather than decompiling full vendor runtimes, OpenAssembler treats `ptxas` and `nvdisasm` as black-box test oracles. The extractor compiles targeted PTX sequences, mutates 128-bit instruction words using a **136-seed bit-flip fuzzing sweep** (17,408 mutations), inspects disassembler changes, and verifies kernel output on real A100 hardware.

Across **13,800 observed instruction records**, the updated encoder now holds **627 templates across 86 base mnemonics**, plus **54 tensor templates**. One practical lesson showed up early: never re-encode solely from disassembly text. For instance, an `ISETP` immediate instruction carries control bits that affect hardware behavior even when `nvdisasm` omits them from printed assembly. OpenAssembler stores complete bit templates and checks every field bit range before packing.

<!-- viz:sm80-bits -->

## 2. A Hardware-Only Bug: Barriers After Divergent Loops

A software ISA emulator cannot capture every physical warp scheduling hazard, even when its math matches PTX across 1,024 tensor lanes. A CUDA C block softmax failure exposed that limit directly.

Consider a reduction loop `for (j = tid; j < n; j += blockDim.x)` followed immediately by `__syncthreads()` (`BAR.SYNC`). When `n` is not a clean multiple of `blockDim.x`, early warp threads leave the loop first while active sibling lanes are still issuing `STS` shared-memory stores.

Our software emulator implicitly reconverged warps with zero cycle lag and passed every test. On a real A100, running that softmax right after a GEMM kernel that left non-zero data in shared memory produced deterministic wrong rows because early warps released at the barrier before late stores finished landing in shared memory.

<!-- viz:barrier-sim -->

Inspecting `ptxas` output revealed two requirements for divergent loops reaching a barrier: wrap the loop entry and exit in a `BSSY` and `BSYNC` reconvergence pair, and keep at least a **6-issue-cycle gap** between `LDS`/`STS.64` operations and `BAR.SYNC` (a 1-cycle model corrupted 64-bit exchanges in 64 of 768 launches). Regression tests now deliberately seed shared memory with dirty values in a prior kernel launch so similar hazards show up right away.

## 3. Measuring the Single-Kernel Gap Against ptxas and cuBLAS

OpenAssembler's specialized `gemm` generator covers 44 exact FP16/BF16 contracts (36 tuned policies and 8 baseline retentions). In the December 6 comparison across 42 exact contracts (lifting OpenAssembler's own baseline by **1.033–2.460×**), same-source `ptxas` still finished ahead on isolated matrix shapes. Hardware counters on FP16 `1024 × 4096 × 1024` explain the gap:

| Method (FP16 1024×4096×1024) | Dynamic Instructions | Tensor Active | Long-Scoreboard Stall |
| --- | --- | --- | --- |
| OpenAssembler (direct + early advance) | 4.37 M | 62.0% | 12.8% |
| Same-source ptxas | 3.23 M | 72.1% | 9.2% |
| cuBLAS GemmEx | 5.42 M | 73.1% | 1.8% |

OpenAssembler emits the exact same count of tensor-core (`HMMA`) ops as `ptxas`. Cycle probes with `%clock64` confirm that dependency chain depth governs throughput: one dependent HMMA accumulator chain runs at about 24 cycles per op, two independent chains drop to 12 cycles, and three drop to 8 cycles. The remaining slowdown comes from roughly 1.14 million extra scalar address-calculation instructions and tighter `LDGSTS` / `LDSM` overlap in `ptxas`.

## 4. Keeping a Negative-Control Log

Experiments that lose on hardware stay documented alongside working passes so future tuning work does not repeat dead ends:

- **Software producer/consumer warp specialization:** Splitting warps manually into loader warps and math warps passed four large correctness checks (`1.019–1.943 ms`) but lost consistently to unified-warp schedules on SM80.
- **Runtime low-rank Strassen and AlphaTensor on Triton:** On `4096³` FP16, cuBLAS finished in `0.511 ms` and direct Triton in `1.325 ms`, while runtime Strassen (`11.611 ms`) and AlphaTensor (`13.041 ms`) were slowed down by extra staging copies.
- **Register fragment caching windows:** Software B-fragment caching passed correctness across seven paired runs, yet the extra scalar register pressure ran slower than the uncached baseline.

Keeping failed hypotheses recorded with measured timings keeps optimization work grounded in real A100 counters.
