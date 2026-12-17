---
title: Function-Space Consensus: Convergence of Asynchronous P2P Gossip Distillation
summary: Why parameter averaging fails across mismatched peer architectures, how Hilbert-space logit consensus converges at O(1/ηT), and how IID data filtering cuts disagreement 40–61×.
badge: 04 · Decentralized ML
meta: UCSC Research · arXiv:2609.01952
pills: arXiv:2609.01952, UCSC Inter-Networking Research Group
nav_label: P2P Gossip KD Convergence
---

Standard decentralized SGD breaks down as soon as edge nodes run different model architectures. During my internship with the UCSC Inter-Networking Research Group, we moved node consensus from raw parameter vectors into prediction function space and proved convergence bounds for asynchronous peer-to-peer gossip distillation.

## 1. Why Parameter Averaging Breaks Across Heterogeneous Nodes

In decentralized SGD or Federated Averaging, peers merge updates by taking weighted averages of model weights: `w_i ← Σ a_ij w_j`. That operation only makes sense when every peer stores identical tensor shapes and layer layouts. On heterogeneous networks, one node may run a small MLP, another a compact ResNet, and a third a lightweight attention model, making coordinate-wise weight averaging undefined.

**Knowledge Distillation (KD)** avoids architectural lock-in by trading soft logit predictions on a shared reference set rather than raw weight tensors. The open theoretical question was whether asynchronous peer-to-peer (P2P) gossip KD still converges without a central coordinator or synchronized rounds.

## 2. Tracking Consensus in Function Space

Rather than measuring Euclidean distance between incompatible weight matrices, we modeled each peer's predictor inside a **Hilbert space of functions** evaluated over a reference measure. Each pairwise gossip step acts as a **contraction operator** in logit space: a student pulls its output distribution toward a neighbor's soft predictions while keeping local SGD steps on its own private data.

> **Convergence Bound:** Under standard smoothness, bounded variance, and realizability alignment assumptions, time-averaged functional stationarity and pairwise disagreement decay at **O(1 / ηT)** toward an asymptotic neighborhood of **O(η) + O(B_f²) + O(ζ_f²)**, where `B_f` reflects model-class expressivity differences and `ζ_f` reflects persistent local data heterogeneity.

## 3. Interactive Function-Space Simulator

Step through asynchronous P2P gossip rounds below to compare isolated local training, unfiltered gossip KD, and IID reference-filtered gossip convergence toward the ~5% theoretical neighborhood:

<!-- viz:gossip-sim -->

## 4. Network Simulation and IID Noise Filtering

Convergence proofs assume clean stochastic estimates, while deployed P2P networks experience dropped messages, clock skew, and noisy teacher logits. By integrating network simulation directly into the training testbed and curating IID reference batches, we pulled empirical disagreement down into a **~5% neighborhood** of the `O(1/T)` rate. Across homogeneous, width-heterogeneous, and mixed-family topologies, disagreement dropped by **40–61×** compared with isolated training.

Read the full paper on [arXiv:2609.01952](https://arxiv.org/abs/2609.01952).
