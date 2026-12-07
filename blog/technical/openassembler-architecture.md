---
title: Inside OpenAssembler: How Dual Frontends and CUDA Graphs Beat TorchInductor
summary: Why OpenAssembler splits standalone kernels from whole-repo PyTorch FX capture, how register allocation and CUDA-graph replay cut enqueue overhead from 429 µs to 52 µs, and where single-kernel limits remain.
badge: 01 · OpenAssembler Compiler
meta: Architecture & Runtime · Dec 2026
pills: Target: A100 / SM80, Tests: 5,461 passing
nav_label: Inside OpenAssembler
---

In standard GPU toolchains, everything below PTX disappears into a closed binary compiler. OpenAssembler replaces that opaque layer for NVIDIA Ampere (SM80)—and shows why whole-model speed is often won on the host and in memory checks before a single tensor core instruction runs.

## 1. Why Build Two Front Halves Into One Backend

When people hear "GPU compiler," they usually picture either a kernel DSL or a framework graph compiler. In practice, real ML repositories need both: a PyTorch training loop defines high-level module graphs, yet custom layers (or performance-critical reductions) drop down to CUDA C++ extensions or handwritten kernels.

OpenAssembler splits compilation into two independent front halves—a **standalone kernel route** and a **PyTorch model bridge**—that converge on one SM80 machine backend and CUDA driver runtime:

<!-- viz:dual-frontend -->

On the **standalone side**, typed Python `@kernel` functions are AST-parsed (without executing arbitrary import side effects) and lowered to PTX, while CUDA C/C++ sources pass through `nvcc --ptx`. A key usability update in v0.4 automatically strips PyTorch C++ extension boilerplate (`torch/extension.h`, `PYBIND11_MODULE`, triple-chevron launches) from `.cu` files so custom device code compiles seamlessly and can even be registered via `[[model.custom_ops]]` inside model graphs with custom or derived backward passes.

On the **model side**, `modelfront/` captures a CPU `nn.Module` using `torch.fx`, differentiates forward graphs itself, plans tensor storage, and compiles one OpenAssembler kernel per operation into a self-contained bundle. At execution time, PyTorch supplies only raw GPU tensor allocations and the CUDA stream; every executed instruction is OpenAssembler's.

## 2. How OA Went from 0.07–0.86× to 1.3–5.0× of TorchInductor

Looking purely at single-kernel throughput might suggest a compiler without cuBLAS/ptxas parity would always lose end-to-end. Yet on December 2, across five whole-stack A100-40GB ML repositories (10 train/inference configurations total), OpenAssembler went from **0.07–0.86×** of TorchInductor to beating Inductor in **19 of 20 passing measurements (1.32–4.99×)**.

How did that jump happen? Almost none of it came from magic instruction tweaks. Four structural bottlenecks were quietly dominating runtime:

1. **Replacing brittle shape-specific admission with general kernels:** A register-tiled FP32 GEMM, implicit-GEMM convolution, deterministic reductions, and wide-row softmax/LayerNorm removed per-shape kernel admission rejects (including lifting the 65,535-row ceiling and 1,024-column rowwise limit).
2. **Fixing a register allocator bug:** Large matrix kernels had been spilling up to 192 registers; fixing the allocator dropped usage to 128 registers, unlocking higher occupancy cleanly.
3. **Moving index validation onto the GPU:** Checking embedding indices and cross-entropy labels on the host forced a synchronizing CPU–GPU stall on every step. Invalid indices now taint output rows with `NaN` directly on the device and surface cleanly at the next runtime boundary.
4. **Per-phase CUDA graphs + guarded forward fast path:** Repeated launch sequences replay as CUDA graphs, matching direct launches bit-for-bit over 6 graphed steps.

<!-- viz:enqueue-stages -->

## 3. Interactive A100 Whole-Model Results

Use the toggles below to compare the early December 2 baseline against the v0.4 final run across both training and inference steps (measured in µs/step on the same A100-40GB worker as Eager PyTorch and TorchInductor):

<!-- viz:oa-bench -->

## 4. Where OpenAssembler Still Loses—and Why

> **Honest Bottleneck Accounting:** Look at `causal_decoder · standard` inference: OpenAssembler runs at `357 µs` vs. Inductor's `339 µs` (`0.95×`). Profiling isolates the exact reason: the decoder's large FP32 LM-head GEMM executes at roughly half of cuBLAS SGEMM throughput.

Unlike end-to-end launch-bound graphs where CUDA graphs and zero-sync checks erase framework overhead, compute-bound single-GEMM shapes expose pure instruction-scheduling efficiency. That brings us directly to how OpenAssembler actually cracked SM80 binary encoding and why same-source `ptxas` still maintains a lead on standalone tensor GEMMs: read [Black-Box SM80 SASS](/blog/technical/sm80-reverse-engineering.html).
