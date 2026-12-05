---
title: "Bulgarian solitaire with distinguishable cells"
description: "Follow five cards through four versions of Bulgarian solitaire and see how their labels determine the period."
manuscript: true
---

*Vikum Bandara and Svetlana Poznanović · [arXiv:2611.10437](https://arxiv.org/abs/2611.10437)*

Arrange five cards in three stacks of heights **3, 1, 1**. Take one card from each stack and use the three cards to make a new stack. The two singletons disappear, and the original tall stack has two cards left. Repeat twice more and the heights trace a complete circuit:

**(3, 1, 1) → (3, 2) → (2, 2, 1) → (3, 1, 1).**

Now write a different letter on each card. When the heights return, where is card *a*? Our paper asks how many moves it takes for **every card** to come back to its starting position. Even with five cards, the answer can be six moves or fifteen, depending on how you pick up the cards.

## Four ways to build the next stack

Write the starting arrangement as **((a, b, c), (d), (e))**, reading each stack from bottom to top. Visit the stacks from left to right. Two choices determine the move: which end you take a card from and which end of the new stack receives the first card. Here is the first move under each rule (Definition 3.2).

| Action | Take from | First card goes to | New stack, bottom to top | Surviving stack |
|---|---|---|---|---|
| T₁ | Bottom | Bottom | a, d, e | b, c |
| T₂ | Bottom | Top | e, d, a | b, c |
| T₃ | Top | Bottom | c, d, e | a, b |
| T₄ | Top | Top | e, d, c | a, b |

After each move, order the stacks from tallest to shortest. The new stack comes first in a tie, and surviving stacks of equal height keep their relative order. This detail matters as soon as two labeled stacks have the same height.

Choose **T₂** below and advance three moves. The left stack again has height three, but now reads **c, d, b** from bottom to top. The singletons hold **e** and **a**. This is the first return of the shape.

{{< solitaire-slides >}}

## When does a shape repeat?

A **partition** records the stack heights in decreasing order, allowing ties. Draw each stack as a column of squares to obtain its Ferrers diagram. Write Δ<sub>m</sub> = m(m + 1)/2 for the number of squares in a staircase with column heights *m, m − 1, …, 1*. Choose the largest such staircase that fits the card count and call the number of leftover cards *s*, so *n* = Δ<sub>m</sub> + *s* and 0 ≤ *s* ≤ *m*.

Toom’s characterization (Theorem 2.3) describes every periodic shape. Its first *m* diagonals form the full staircase. The *s* extra squares occupy positions on the next diagonal. A move shifts their occupancy pattern cyclically. Imagine stringing those *m* + 1 positions on a necklace, using a black bead for an occupied position and a white bead for a gap. The number of shifts until the pattern returns is the **shape period**, denoted by ℓ. Counting necklaces up to rotation therefore counts classical periodic orbits (Theorem 2.4).

For five cards, the staircase contains three squares and the outer diagonal has two occupied positions and one gap. It takes three shifts for the gap to return. All four labeled games follow this same sequence of shapes. More generally, a labeled configuration enters a periodic orbit on exactly the move when its shape does (Propositions 3.3–3.4 and Corollary 3.5).

## Why three moves can become fifteen

Compare the original five-card arrangement with the one after three T₂ moves. The position that held *a* now holds *c*. The position that held *c* now holds *b*. Continuing this comparison gives a single cycle **a → c → b → d → e → a** (Example 4.4). Each block of three moves advances one place in this five-letter cycle. All five positions agree with the starting arrangement after **3 × 5 = 15 moves**.

Reversing every stack exchanges T₁ with T₄, and T₂ with T₃ (Proposition 3.7). This reduces the period calculation to two cases. For T₁ and T₄, let *k* be the smallest integer with Δ<sub>k</sub> ≥ *n*. Every periodic orbit has length **lcm(1, 2, …, k)** (Theorem 4.1). For five cards *k* = 3, giving the six-move orbit in the slideshow.

## Reading a label permutation from the diagram

For T₂, the shape always returns after *m* + 1 moves. Compare labels at corresponding positions before and after those moves to obtain a permutation σ. Its **order** is the number of repetitions needed to restore all labels. The coloring algorithm in Section 4 finds its cycles directly from the initial diagram.

In the 31-card example, the staircase has seven steps. The three extra cells sit at **(1, 8), (4, 5), (7, 2)**, with coordinates counted from the bottom left. Pairing each extra cell’s column with the next extra cell’s row gives **(1, 5)** and **(4, 2)**. Repeating once gives **(1, 2)**. The algorithm assigns one color to the original three cells and the last intersection, and a second color to the middle pair. It then extends the coloring down columns and left across rows (Example 4.7).

Following the colored chains gives one cycle of length 14 and another of length 7. The ten uncolored labels stay fixed after eight moves. Both cycles finish together after 14 such blocks. Theorem 4.14 proves that the permutation read from the colors agrees with the permutation obtained by moving the cards. Example 4.12 gives the individual cycles for this diagram.

## The exact periods for T₂ and T₃

Two quantities determine the answer. First compute the order *q* of σ from the number of extra cells (Theorem 4.15).

| Extra cells | Order *q* |
|---|---|
| *s* = 0 | 1 |
| *s* = 1 | *m* + 1 |
| 2 ≤ *s* ≤ *m* | 2*m* − *s* + 3 |

Then count the gaps on the outer diagonal. If *m* − *s* ≥ 2, the labeled period is **(*m* + 1) × *q***. Otherwise it is **ℓ × *q***, where ℓ is the shape period (Theorem 5.5). The second case explains why the arrangement of the gaps can matter even when the card count stays the same.

Consider **eight cards** (Example 4.18). Here *m* = 3, *s* = 2, and *q* = 7. On the four-position necklace, two adjacent black beads give a shape period of four, so the labels return after **28 moves**. Alternating black and white beads give a shape period of two, so the labels return after **14 moves**. For **18 cards**, *m* = 5 and *s* = 3. The first case applies, and all four possible shape orbits give the same labeled period, **6 × 10 = 60**, including the alternating necklace (Example 4.17).

## Running a periodic orbit backward

Reflect the diagram across its main diagonal, carrying each label with its square. This operation, called **conjugation**, interchanges rows and columns. On a periodic orbit of T₁ or T₂, a forward move between two diagrams becomes a backward move between their reflections (Proposition 6.2). For T₃ and T₄, reverse each stack before and after reflecting. Section 6 closes with a three-card example showing why periodicity is needed.

[Read the numbered statements, proofs, and references in the preprint (PDF)](/papers/bulgarian-solitaire.pdf)
