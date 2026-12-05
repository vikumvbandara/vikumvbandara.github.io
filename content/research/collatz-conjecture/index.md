---
title: "Collatz conjecture"
description: "The undergraduate thesis that led to Collatz conjecture–driven cryptographic framework, alongside the published paper and its introduction."
manuscript: true
---

## Undergraduate thesis

My undergraduate thesis, *A Novel Cryptographic Scheme Based on the Collatz Conjecture*, was completed at the University of Peradeniya in August 2022 under the supervision of Dr. Rajitha Ranasinghe. This work led to our paper, *Collatz conjecture–driven cryptographic framework*.

{{< vikum-document path="papers/undergraduate-thesis.pdf" label="Read my undergraduate thesis" meta="B.Sc. project report · University of Peradeniya · August 2022" >}}

## Where trajectories meet

Start with a positive integer. If it is even, halve it. If it is odd, multiply it by three and add one. The Collatz conjecture asks whether every starting integer eventually reaches 1. From 1 the rule repeats the cycle **1 → 4 → 2 → 1**.

Start at 3 and the first two steps are **3 → 10 → 5**. Start at 13 and the first three are **13 → 40 → 20 → 10**. Once the paths meet at 10 they have the same future. Chapter 3 organizes these shared paths into rows: each row consists of an odd number and its successive doubles. A halving step moves left along a row. An odd step joins another row.

<figure class="research-figure" id="connected-paths"><div style="overflow-x:auto"><img src="collatz-paths.svg" width="748" height="310" style="display:block;width:100%;min-width:540px;height:auto" alt="Six doubling chains. The odd steps connect 3 to 10, 13 to 40, 17 to 52, 53 to 160, and 5 to 16."></div><figcaption>Connected subsequences, redrawn from thesis Figure 3.1. Follow the arrows toward 1. Shaded nodes are odd. The drawing stops at the first visit to 1.</figcaption></figure>

### Reading the diagram backward

Suppose an odd number *u* reaches the odd number *k* after one multiplication and several halvings. Then **3u + 1 = 2ʳk** for some positive integer *r*. For *k* = 5, the smallest solution is *u* = 3, since 3 × 3 + 1 = 2 × 5. Increasing *r* by two gives the next odd predecessor, 13, since 3 × 13 + 1 = 8 × 5. Repeating gives 53. These are the three branches that feed the row beginning at 5 in the drawing.

More generally, if *u* is one such predecessor, the next is **4u + 1**, because 3(4u + 1) + 1 = 4(3u + 1). Section 3.4 uses this relation to construct families of odd predecessors. Each branch built from a known trajectory has a route back to it. Whether those branches cover every positive integer is the open question.

## How long does it take to reach 1?

Appendix C starts a list with the initial integer, appends each new term, and measures the length of the list. Thus 3 has length **8**: the terms are 3, 10, 5, 16, 8, 4, 2, 1. That convention matters when comparing results reported as numbers of *steps*, which count only the seven transitions.

{{< collatz-length-chart >}}

The horizontal bands collect starting values that take the same number of moves. A large starting number can still finish quickly: 524,288 is a power of two and reaches 1 in 19 halvings. The longest trajectory in the plotted range starts at **837,799** and contains **525 terms**, or 524 steps.

### Changing the multiplier

Chapter 4 extends the rule to a prime *P*. Check the primes smaller than *P* in increasing order. If one divides the current number, divide by the first such prime. If none divides it, apply *Pn* + 1. For *P* = 3, the only possible divisor is 2, which recovers ordinary Collatz iteration.

| Starting at 7 | Trajectory up to the first 1 |
|---|---|
| *P* = 3 | 7 → 22 → 11 → 34 → 17 → 52 → 26 → 13 → 40 → 20 → 10 → 5 → 16 → 8 → 4 → 2 → 1 |
| *P* = 5 | 7 → 36 → 18 → 9 → 3 → 1 |

For *P* = 5 the step from 18 goes to 9, because 2 takes priority over 3. At 9 the first available divisor is 3. This change in the division rule is as important as changing the multiplier. The thesis records the loops encountered for prime multipliers below 50 and discusses the single-loop behavior observed for the first four Pell primes, 2, 5, 29, and 5741. Those observations describe the tested trajectories.

## From an odd-number trajectory to a cipher

The thesis proposes a symmetric scheme with a shared pair (*k*, *l*). The sender starts a Collatz trajectory at the odd integer *k*. For each of the next *l* odd terms, the sender records how many even terms preceded it. The recipient can reproduce the same counts from the shared starting value.

The worked example in §4.2 uses **“mathematics”** and **(1111, 5)**. Its first segment is 1111 → 3334 → 1667. That gives the first count, 1. The segment from 2501 to 469 passes through 7504, 3752, 1876 and 938, giving the third count, 4.

| Next odd term | 1667 | 2501 | 469 | 11 | 17 |
|---|---:|---:|---:|---:|---:|
| Intervening even terms | 1 | 1 | 4 | 7 | 1 |

Each letter becomes a three-digit ASCII code. The eleven letters give 33 digits. Two leading zeros make 35 digits, which split into five equal blocks. The sender prefixes each block with the corresponding count, concatenates the results, and multiplies by the final odd term, 17. To recover the word, the recipient divides by 17, removes the count prefixes and padding, and decodes the ASCII triples. Appendices A and B give the implementations. This undergraduate project led to the joint paper introduced below.

## 1. Introduction

*From “Collatz conjecture–driven cryptographic framework,” by Rajitha Ranasinghe and Vikum Bandara.*

The introduction below reproduces the paper’s wording, notation, and first figure. Citation numbers are retained as printed and link to the paper’s reference pages. Some citation numbers in the published introduction do not match the named works in its bibliography; they have not been silently corrected here.

{{< collatz-introduction >}}

## Full paper

{{< vikum-document path="papers/collatz-cryptography.pdf" label="Collatz conjecture–driven cryptographic framework" meta="Journal of Discrete Mathematical Sciences & Cryptography · 2026" >}}
