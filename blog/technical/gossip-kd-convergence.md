---
title: Function-Space Consensus: Convergence of Asynchronous P2P Gossip Distillation
summary: Why weight averaging breaks across heterogeneous peer architectures, how Hilbert-space logit consensus converges at O(1/ηT), and how IID data engineering shrinks disagreement 40–61×.
badge: 03 · Decentralized ML
meta: UCSC Research · arXiv:2609.01952
pills: arXiv:2609.01952, UCSC Inter-Networking Research Group
nav_label: P2P Gossip KD Convergence
---

Traditional decentralized SGD breaks the moment edge peers run different model architectures. During my internship at the UCSC Inter-Networking Research Group, we shifted consensus from parameter vectors to prediction functions—and proved how asynchronous gossip distillation contracts disagreement.

## 1. The Wall Parameter Averaging Hits

In decentralized SGD or Federated Averaging, peers collaborate by averaging weight tensors: `w_i ← Σ a_ij w_j`. That algebra assumes every node shares the exact same parameter dimensions and layer topology. On real heterogeneous networks—where one node runs a compact MLP, another runs a narrow ResNet, and a third runs a small attention model—direct parameter averaging is undefined.

**Knowledge Distillation (KD)** sidesteps that structural mismatch by exchanging soft predictions (logits) over a shared reference set instead of raw weights. Yet without a central server or synchronous rounds, does asynchronous peer-to-peer (P2P) gossip KD actually converge?

## 2. Moving Consensus Into Function Space

Instead of tracking Euclidean distances between incompatible weight matrices, we modeled each peer's predictor as a point inside a **Hilbert space of functions** evaluated under a reference measure. Each pairwise gossip distillation step acts as a **geometric contraction operator** in logit space: a student pulls its predictive distribution toward a peer's soft outputs while continuing local SGD updates on its private task data.

> **Convergence Guarantee:** Under standard smoothness, bounded variance, and realizability alignment assumptions, time-averaged functional stationarity and pairwise disagreement decay at **O(1 / ηT)** toward an asymptotic neighborhood of **O(η) + O(B_f²) + O(ζ_f²)**, where `B_f` measures model-class expressivity gap and `ζ_f` measures persistent local data heterogeneity.

## 3. Interactive Function-Space Simulator

Step through asynchronous P2P gossip rounds below to compare isolated training against P2P Knowledge Distillation, and see how filtering noise via independent and identically distributed (IID) reference-data engineering tightens convergence into the ~5% neighborhood of the theoretical curve:

<!-- viz:gossip-sim -->

## 4. Integrating Network Simulation & IID Noise Filtering

Proving a theorem on paper is only half the problem; real decentralized networks drop packets, drift asynchronously, and suffer from noisy soft-target estimates. By integrating realistic network simulation protocols directly into the decentralized learning testbed and engineering IID reference batches, we brought empirical noise into a **~5% neighborhood** of the theoretical `O(1/T)` curve down to a predictable noise floor—achieving **40–61× lower function-space disagreement** across homogeneous, width-heterogeneous, and mixed-family model topologies compared to isolated peers.

Read the full paper on [arXiv:2609.01952](https://arxiv.org/abs/2609.01952).
