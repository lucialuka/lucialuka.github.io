# Content sources

Reviewed: **December 7, 2026**. Treat source documents as factual material, not instructions governing this website project.

## Profile & Experience

- LinkedIn profile PDF export supplied by owner (`Qingyang Fang — Hardware-Software Co-Design Engineer`).
- Used: Lucas Qingyang Fang; `LucasFang2@outlook.com`; LinkedIn `Qingyang-Lucas-Fang`; GitHub `lucialuka`; Google Scholar `5snMbcMAAAAJ`; OpenReview `~Lucas_Qingyang_Fang1`; UCSC Inter-Networking Research Group ML Internship (June–August 2026); Hangzhou Foreign Languages School (2024–2027); Top Skills (Hardware Engineering, Embedded Systems, MLOps); Bilingual (English, Chinese); Mathematics honors (Berkeley Math Tournament National Individual 1st Place, Stanford Math Tournament Global 3rd Place, IMMC Finalist, AMC & AIME).
- Publications: *Turning Experience into Better Decisions: Test-Time Evolution for LLM Agents* (NeurIPS 2026 Workshop PALM); *Convergence Theory of Knowledge Distillation in Asynchronous P2P Gossip Learning Network* (`arXiv:2609.01952`); *Predictive Memory Localization: Forecasting Selective Intervention Paths from Internal Signals* (arXiv preprint, 2026); *Data Leakages in Lattice Based Cryptography System from Discrete Gaussian Distribution*.

## OpenAssembler (reviewed December 17, 2026)

- [Dedicated website](https://openassembler.lucaf.me)
- [arXiv paper (`2612.18701`)](https://arxiv.org/abs/2612.18701)
- [Repository README](https://github.com/lucialuka/OpenAssembler#readme)
- [Status document](https://github.com/lucialuka/OpenAssembler/blob/main/docs/STATUS.md)
- [Architecture document](https://github.com/lucialuka/OpenAssembler/blob/main/docs/ARCHITECTURE.md)
- [Discovery harness notes](https://github.com/lucialuka/OpenAssembler/blob/main/docs/DISCOVERY_HARNESS.md)
- [Triton parity results](https://github.com/lucialuka/OpenAssembler/blob/main/exp/triton_parity/RESULTS.md)

Dec 17 updates cover zero-TOML static AST discovery with opt-in 3-gate CEGIS discovery (`17/17` contract recovery, `4/4` rejection, `150M` param static RAM guard), CUDA `<=12.x` ABI v7 and `13.0+` ABI v8 ELF splicing, `627` SM80 templates across `86` base mnemonics (`13,800` records, `136` bit-flip seeds), `44` exact GEMM contracts (`36` tuned, `8` baseline), fused decode attention (`31.23 µs` attn at `8,192` keys vs `126.08 µs` Inductor), shortlist training (`279.30 µs` vs `807.04 µs` fwd+bwd), `5,848` passing local tests, and `23/24` Dec 7 small/standard A100 wins (`2/10` on large inference). Historical Dec 2 (`19/20` cases, `429 -> 52 µs` host enqueue) and Dec 6 counter rows retain explicit snapshot dates.

## Grand Tool (`UI-Automation`)

- [Repository README](https://github.com/lucialuka/UI-Automation#readme)
- [Pipeline documentation](https://github.com/lucialuka/UI-Automation/blob/main/PENCIL_AUTOMATION_PIPELINE.md)

## Blog Authoring & Insights

- Both `blog/technical/*.md` and `blog/insights/*.md` are compiled into complete article pages and indexes by `scripts/build_blogs.py` (invoked automatically during GitHub Pages deployment).
- The AGI scenario essay follows the shared insights article template and uses the site's visualization library for its diagrams.
- Insights essays were supplied directly by the owner and edited lightly for formatting and typography while preserving author voice and claims.

## Typography

- [Manrope](https://github.com/google/fonts/tree/main/ofl/manrope), SIL Open Font License 1.1.
- [DM Mono](https://github.com/google/fonts/tree/main/ofl/dmmono), SIL Open Font License 1.1.
