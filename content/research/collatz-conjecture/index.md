---
title: "Collatz conjecture"
description: "The undergraduate thesis that led to Collatz conjecture–driven cryptographic framework, alongside the published paper and its introduction."
manuscript: true
---

## Undergraduate thesis

My undergraduate thesis, *A Novel Cryptographic Scheme Based on the Collatz Conjecture*, was completed at the University of Peradeniya in August 2022 under the supervision of Dr. Rajitha Ranasinghe. This work led to our paper, *Collatz conjecture–driven cryptographic framework*.

{{< vikum-document path="papers/undergraduate-thesis.pdf" label="Read my undergraduate thesis" meta="B.Sc. project report · University of Peradeniya · August 2022" >}}

### How two starting numbers reach the same path

Start with 3. The odd-number rule gives 10, and halving gives 5. From 5 the path runs through 16, 8, 4, 2 and 1. Starting with 20 also leads to 10. Once the paths meet, every later step is shared. Chapter 3 uses this observation to organize integers into connected subsequences and study their predecessors.

{{< landscape-figure src="connected-subsequences.jpg" alt="Branching diagram of connected Collatz subsequences, with successive doublings arranged along each branch." caption="Connected subsequences in the Collatz structure. Thesis figure 3.1, p. 18." >}}

### How long does a trajectory take?

Chapter 4 reports Python experiments with starting values from 1 through 1,000,000. The plot below shows the lengths recorded for the ordinary Collatz rule. Nearby starting values can take very different numbers of steps to reach 1. The thesis then compares related rules involving primes below 50 and records the loops reached in those experiments. The general convergence question remains open.

{{< figure src="sequence-lengths.png" alt="Plot of starting integers against the length of their Collatz trajectories to 1." caption="Trajectory lengths for the ordinary 3n + 1 rule. Thesis figure 4.1, p. 29." >}}

### From trajectories to encryption

The final part of the thesis uses a starting odd integer and an iteration count as a shared key. These two values let the sender and receiver generate the same sequence for encryption and decryption. Section 4.2 describes the proposed scheme, and appendices A and B give the Python implementations. This proposal became the starting point for the joint paper below.

## 1. Introduction

*From “Collatz conjecture–driven cryptographic framework,” by Rajitha Ranasinghe and Vikum Bandara.*

The introduction below reproduces the paper’s wording, notation, and first figure. Citation numbers are retained as printed and link to the paper’s reference pages. Some citation numbers in the published introduction do not match the named works in its bibliography; they have not been silently corrected here.

{{< collatz-introduction >}}

## Full paper

{{< vikum-document path="papers/collatz-cryptography.pdf" label="Collatz conjecture–driven cryptographic framework" meta="Journal of Discrete Mathematical Sciences & Cryptography · 2026" >}}
