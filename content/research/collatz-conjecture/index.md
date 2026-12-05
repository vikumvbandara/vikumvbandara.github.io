---
title: "Collatz conjecture"
description: "An illustrated reading of Vikum Bandara’s undergraduate thesis, with Collatz graphs, fourteen computed trajectory plots, the cipher example, and the original Python appendices."
manuscript: true
---

## Undergraduate thesis

My undergraduate thesis, *A Novel Cryptographic Scheme Based on the Collatz Conjecture*, was completed at the University of Peradeniya in August 2022 under the supervision of Dr. Rajitha Ranasinghe. This work led to our paper, *Collatz conjecture–driven cryptographic framework*.

{{< vikum-document path="papers/undergraduate-thesis.pdf" label="Read my undergraduate thesis" meta="B.Sc. project report · University of Peradeniya · August 2022" >}}

The work asks three questions. Which odd starting values feed the same trajectory? What happens when another prime replaces 3? Can the pattern of even and odd terms encode a message? The diagrams below follow individual paths. The plots then show how much the length of a path can vary across nearly a million starting values.

[Background](#background-and-literature) · [Connected subsequences](#where-trajectories-meet) · [Prime experiments](#how-long-does-it-take-to-reach-1) · [Cipher example](#from-an-odd-number-trajectory-to-a-cipher) · [Python appendices](#python-appendices) · [Bibliography](#thesis-bibliography)

{{< collatz-preface >}}

## Background and literature

Chapters 1 and 2 approach the problem through iteration. Start at an integer, apply the same function repeatedly, and ask what the orbit can do. A positive Collatz orbit can reach the cycle through 1, enter another cycle, or grow beyond every bound. A bounded orbit must eventually revisit an integer, and from that point the same steps repeat.

{{< collatz-background >}}

Collatz's notebook entry of July 1, 1932 considered a different map. Chapter 2 connects his interest in arithmetic functions to lectures by Landau, Perron, and Schur and his use of directed graphs to his interest in graph theory. The problem circulated by word of mouth. The thesis traces its discussion to the 1950 International Congress of Mathematicians in Cambridge, Massachusetts, and credits B. Thwaites with independently considering the 3*n* + 1 problem in 1952.

In the notebook permutation, the three branches send *n* to 2*n*/3, (4*n* − 1)/3, or (4*n* + 1)/3 according as its remainder modulo 3 is 0, 1, or 2. The first nine inputs map to **1, 3, 2, 5, 7, 4, 9, 11, 6**. The question about 8 asks whether its orbit returns to 8 or takes infinitely many distinct values.

For the familiar 3*n* + 1 map, the thesis gives two formulations of the conjecture. In the first, the graph of positive integers is connected when arrow directions are ignored. In the second, every starting integer above 1 has finite stopping time. The thesis defines stopping time as the first positive iteration at or below the starting value and total stopping time as the first visit to 1. A common descent formulation requires a value strictly below the start, which allows induction on the starting value.

<figure class="research-figure" id="thesis-graph"><div tabindex="0" role="region" aria-label="Scrollable accelerated Collatz diagram"><img src="accelerated-graph.svg" width="760" height="480" style="display:block;width:100%;height:auto" alt="A directed graph in which the paths from 3, 5 and 21 merge into the powers of two. The final arrows connect 2 and 1 in both directions."></div><figcaption>Figure 2.1. Follow a branch toward 1. This drawing combines each odd step with the immediately following halving, so 3 points to 5 through the omitted intermediate value 10. Green nodes mark odd integers. The predecessor of 170 is labeled 113 because (3 × 113 + 1)/2 = 170.</figcaption></figure>

Section 2.2 records five related questions from the literature. Are there finitely many cycles on the integers? Can an integer orbit of the 3*n* + 1 map diverge? Can one diverge for the analogous 5*n* + 1 map with even inputs halved? For a generalized Collatz permutation of infinite order, must there be finitely many periodic orbits? Does each orbit of such a permutation have a natural density, and under what hypotheses would that density be zero? The division rules for the prime experiments in Chapter 4 differ from those in the third question.

## Where trajectories meet

Start with a positive integer. If it is even, halve it. If it is odd, multiply it by three and add one. The Collatz conjecture asks whether every starting integer eventually reaches 1. From 1 the rule repeats the cycle **1 → 4 → 2 → 1**.

Start at 3 and the first two steps are **3 → 10 → 5**. Start at 13 and the first three are **13 → 40 → 20 → 10**. Once the paths meet at 10 they have the same future. Chapter 3 organizes these shared paths into rows: each row consists of an odd number and its successive doubles. A halving step moves left along a row. An odd step joins another row.

<figure class="research-figure" id="connected-paths"><div style="overflow-x:auto"><img src="collatz-paths.svg" width="748" height="310" style="display:block;width:100%;min-width:540px;height:auto" alt="Six doubling chains. The odd steps connect 3 to 10, 13 to 40, 17 to 52, 53 to 160, and 5 to 16."></div><figcaption>Connected subsequences, redrawn from thesis Figure 3.1. Follow the arrows toward 1. Shaded nodes are odd. Dotted arrows mark the continuation of each doubling row. The drawing stops at the first visit to 1.</figcaption></figure>

### Reading the diagram backward

Suppose an odd number *u* reaches the odd number *k* after one multiplication and several halvings. Then **3u + 1 = 2ʳk** for some positive integer *r*. For *k* = 5, the smallest solution is *u* = 3, since 3 × 3 + 1 = 2 × 5. Increasing *r* by two gives the next odd predecessor, 13, since 3 × 13 + 1 = 8 × 5. Repeating gives 53. These are the three branches that feed the row beginning at 5 in the drawing.

More generally, if *u* is one such predecessor, the next is **4u + 1**, because 3(4u + 1) + 1 = 4(3u + 1). Section 3.4 uses this relation to construct families of odd predecessors. Each branch built from a known trajectory has a route back to it. Whether those branches cover every positive integer is the open question.

### The first predecessor and its family

The odd-to-odd map *f* takes *u* to the odd part of 3*u* + 1. To find the predecessors of *k*, solve 2ʳ*k* ≡ 1 modulo 3. The powers of two alternate between 2 and 1 modulo 3.

| Remainder of *k* modulo 3 | Permitted positive exponents *r* | First odd predecessor |
|---|---|---|
| 0 | None | None |
| 1 | 2, 4, 6, … | (4*k* − 1)/3 |
| 2 | 1, 3, 5, … | (2*k* − 1)/3 |

Write [*k*] for the ordered family and *a* for its first member. The member with index *j*, starting at zero, is **4ʲa + (4ʲ − 1)/3**. Thus [1] begins 1, 5, 21, 85, 341. The next generation includes [5] = 3, 13, 53, … and [85] = 113, 453, … . The family [13] starts 17, 69, … . A multiple of three such as 21 has no odd predecessor. The thesis also describes a two-stage reduction within a family, sending a later member to its first member and then sending that first member to the parent under *f*.

The powers of two form level one. Each attached row at the next level has a path to its parent, so induction gives a path to 1 for every vertex introduced at a finite level. The stronger assertion that every odd integer occurs somewhere in these generations is precisely the coverage issue.

### Following the reverse rule

Section 3.5 extends the first-predecessor rule to a function *g* on every positive odd integer. The first two branches use the fractions in the table. For a multiple of three, the extension sends *k* to 4*k* + 1. These two odd numbers have the same forward odd successor because 3(4*k* + 1) + 1 = 4(3*k* + 1).

The point 1 is fixed. From 5 the reverse rule gives **5 → 3 → 13 → 17 → 11 → 7 → 9 → 37**. The thesis investigates escape from bounded sets by grouping odd integers as 6*r* − 5, 6*r* − 3, and 6*r* − 1. Their next values are respectively 8*r* − 7, 24*r* − 11, and 4*r* − 1. The last case can initially decrease. The proposed induction uses the absence of repetitions in the constructed levels. Applying that argument to an arbitrary odd starting point would also require establishing that it belongs to those levels.

For a proposed cycle of *q* odd terms, write 2<sup>nᵢ</sup>*kᵢ* = 3*k*<sub>i−1</sub> + 1, with *k*<sub>q</sub> = *k*<sub>0</sub>. A separate argument in §3.5 compares the sum of the halving counts with 2*q*. At one odd step an exponent of one gives an increase, while an exponent above two gives a decrease. Combining steps introduces an additive term at each multiplication. The thesis identifies an unresolved return case when the accumulated exponent equals twice the previous number of steps and the next exponent is one.

Section 3.6 gives a way to predict a run of reverse steps. Factor 6*n* as 2<sup>ℓ</sup>3<sup>m</sup>*q*, with *q* coprime to 6. Starting one above that product, each of the next *m* applications of *g* removes one factor of 3 and contributes two factors of 2 to the product. The result is 2<sup>ℓ+2m</sup>*q* + 1. Starting one below the product contributes one factor of 2 per step, giving 2<sup>ℓ+m</sup>*q* − 1. Forward odd steps retrace each of these runs.

{{< collatz-cases >}}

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

### Fourteen prime experiments

Figures 4.1–4.14 use every starting value from 1 through 999,999, the range in Appendix C. For each start the algorithm counts the initial term, then stops on reaching 1 or revisiting a value at which it previously applied *Pn* + 1. On entering another cycle, the count therefore includes the return to a previously recorded multiplication input. Each horizontal position groups nearby starts. Darker marks indicate more observations in that region. Read the vertical scale separately for each prime.

Choose a multiplier. [3](#trajectory-lengths) · [5](#plot-p5) · [7](#plot-p7) · [11](#plot-p11) · [13](#plot-p13) · [17](#plot-p17) · [19](#plot-p19) · [23](#plot-p23) · [29](#plot-p29) · [31](#plot-p31) · [37](#plot-p37) · [41](#plot-p41) · [43](#plot-p43) · [47](#plot-p47).

{{< collatz-prime-plots >}}

### The Pell-prime observation

The Pell numbers begin with 0 and 1. Every subsequent term is twice the previous term plus the one before it, giving **0, 1, 2, 5, 12, 29, 70, 169, 408, 985, 2378, 5741**. The companion sequence uses the same recurrence with initial values 1 and 1. Section 4.1.2 associates the single-loop pattern with the first four Pell primes and the companion primes 3, 7 and 41. The three companion cases can be compared directly in the plots. The stated division rule yields *2n* + 1 on every step for *P* = 2, since there is no smaller prime divisor to test. That case would need an additional convention to exhibit the reported loop. The finite experiments leave the general Pell-prime claim open.

## From an odd-number trajectory to a cipher

The thesis proposes a symmetric scheme with a shared pair (*k*, *l*). The sender starts a Collatz trajectory at the odd integer *k*. For each of the next *l* odd terms, the sender records how many even terms preceded it. The recipient can reproduce the same counts from the shared starting value.

The worked example in §4.2 uses **“mathematics”** and **(1111, 5)**. Its first segment is 1111 → 3334 → 1667. That gives the first count, 1. The segment from 2501 to 469 passes through 7504, 3752, 1876 and 938, giving the third count, 4.

| Next odd term | 1667 | 2501 | 469 | 11 | 17 |
|---|---:|---:|---:|---:|---:|
| Intervening even terms | 1 | 1 | 4 | 7 | 1 |

Each letter becomes a three-digit ASCII code. The eleven letters give 33 digits. Two leading zeros make 35 digits, which split into five equal blocks. The sender prefixes each block with the corresponding count, concatenates the results, and multiplies by the final odd term, 17. To recover the word, the recipient divides by 17, removes the count prefixes and padding, and decodes the ASCII triples. Appendices A and B give the implementations. This undergraduate project led to the joint paper introduced below.

The five seven-digit blocks are `0010909`, `7116104`, `1011090`, `9711610`, and `5099115`. Prefixing them gives `10010909`, `17116104`, `41011090`, `79711610`, and `15099115`. Multiplying their concatenation by 17 gives **17018545590973774971885435509737256684955**. This is the product of the printed factors. The ciphertext printed on thesis pages 43–44 differs from that product, and Appendix B supplies a third value as its example input.

Working backward from the calculated product recovers the character codes **109, 097, 116, 104, 101, 109, 097, 116, 105, 099, 115**, which spell *mathematics*. Appendix A keeps the final decimal digit of each even count so the recipient can remove exactly one prefix digit from each block.

## Conclusions

Chapter 5 brings the three investigations together. The row construction reduces the convergence question to covering all odd integers with families attached to 1. The prime experiments show how changing the permitted divisors changes both the lengths and the cycles encountered. The cipher uses information discarded by the odd-to-odd map, namely the count of halvings, as part of a reversible encoding. The thesis proposes studying repeated encryption and combinations with other schemes. The worked example demonstrates recovery of the message. Assessing cryptographic security requires a separate analysis.

## Python appendices

Appendices A and B are the thesis programs for encryption and decryption. Appendix C contains three listings that work together. Set *P* to the desired prime before running its plotting loop. The research plots above use exact integer division throughout.

{{< collatz-listings >}}

## Thesis bibliography

{{< collatz-references >}}

<span id="1-introduction"></span>

## Published paper · Introduction

*From “Collatz conjecture–driven cryptographic framework,” by Rajitha Ranasinghe and Vikum Bandara.*

The introduction below retains the paper’s wording and notation. Its first graph has been redrawn. Citation numbers follow the published paper and link to its reference pages.

{{< collatz-introduction >}}

## Full paper

{{< vikum-document path="papers/collatz-cryptography.pdf" label="Collatz conjecture–driven cryptographic framework" meta="Journal of Discrete Mathematical Sciences & Cryptography · 2026" >}}
