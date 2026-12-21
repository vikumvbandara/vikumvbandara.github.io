---
title: "Necklace Lab"
description: "Follow five cards in Bulgarian solitaire, turn the stack heights into beads, and explore why different necklaces can have the same cycles."
url: "/research/bulgarian-solitaire/necklace-lab/"
necklace: true
---

<nav class="nl-jump" aria-label="Necklace Lab sections">
<a href="../">Bulgarian solitaire article</a>
<a href="#experiment">Try the lab</a>
<a href="#proof">Mathematics</a>
<a href="#resources">PDF and code</a>
</nav>

<div class="nl-intro">When the piles look the same again, is every card back where it started?</div>

<figure class="nl-cover">
<img src="tabletop.webp" width="2000" height="800" alt="Eighteen cards in five stacks beside a ten-point circle. The highlighted bottom card corresponds to a gold chord.">
<figcaption>The 18-card puzzle in two views. The gold line on the right represents the highlighted card on the left. <a href="#model">Explore the 3D model</a>.</figcaption>
</figure>

## Start with five cards

Write **A, B, C, D, E** on five slips of paper. Stack A, B and C with A on the bottom. Put D and E next to the stack. The heights are **3, 1, 1**. Follow the orange A through the pictures.

{{< necklace-start >}}

For one move, take the **bottom** card of each stack from left to right. You pick up A, D, E. Reverse that order to build a new stack with E on the bottom, D in the middle and A on top. B and C stay together. Arrange the stacks tallest first, putting the new one first in a tie and keeping the others in their original order. This rule is called **T₂**.

After three moves, the heights are 3, 1, 1 again. But A is now alone on the right. It takes **15 moves** to bring all five letters home. The number of moves until a pattern first returns is its *period*. Here the shape has period 3 and the labeled arrangement has period 15.

## How a staircase becomes a necklace

Try eight cards. Make a staircase of three stacks with heights 3, 2, 1. That uses six cards. Put the two remaining cards in any two of the four positions along the sloping edge. A position at the far right starts a new stack.

{{< necklace-eight >}}

Read those four positions from the top left to the bottom right. Draw a filled bead for each extra card and a hollow bead for each gap. Join the ends in a circle. This is the *necklace*. Each move turns it one place. The last bead comes around to the front.

The adjacent pair needs four moves to reproduce its pattern. The alternating pair needs only two. **Can moving a bead change how long the cards take to come home?**

## Try the experiment {#experiment}

Start with **8 cards** and press **+4 moves**. Each click takes the necklace through one full turn, which we'll call a *sweep*. Watch the orange card on the board and the line that represents it on the circle. Change to the alternating pattern, then try **Shuffle labels**.

<iframe id="nl-frame" title="Interactive Bulgarian solitaire board and polygon" src="Necklace-Lab.html" height="1060" loading="lazy"></iframe>
<p class="nl-out"><a href="Necklace-Lab.html">Open the lab on its own ↗</a></p>
<noscript>The moving board needs JavaScript. The diagrams, explanation and research note work without it.</noscript>

**What to look for.** The eight-card patterns need 28 and 14 moves respectively. Yet if you check only once every four moves, both patterns send seven cards around a single cycle and leave one card in its original position. A *cycle* is a group of positions that pass their cards to the next position in a loop.

Now choose **18 cards**. Compare three neighboring filled beads with three alternating ones. The shape periods are 6 and 2, but all 18 labels return together after 60 moves in both cases. Shuffling the numbers cannot change that time. The rule looks only at positions.

## Why the order of the beads disappears

Imagine a clock with **ten** marks. Draw a line between two marks. Mathematicians call this line a *chord*. For the eighteen-card example, each colored card has its own chord on the same clock. The clock is separate from the six-bead necklace.

{{< necklace-clock >}}

Look at the last bead before each move. A filled bead advances every chord **one** mark clockwise. A gap advances every chord **two**. With three of each, both arrangements travel nine marks in six moves.

<p class="nl-sum"><span>Grouped</span> 2 + 2 + 2 + 1 + 1 + 1 = 9<br><span>Alternating</span> 2 + 1 + 2 + 1 + 2 + 1 = 9</p>

On a ten-mark clock, nine steps clockwise land one mark counterclockwise from the start. A chord away from the center needs ten sweeps to get home. A diameter needs only five because a half-turn exchanges its endpoints and leaves the same line. The other three cards each represent a pair of gaps. They return after each sweep.

That accounts for every card. **10 + 5 + 3 = 18.** All cards are home after ten sweeps of six moves each. The order of the steps changes what you see along the way, but the total stays the same.

## Follow one card in 3D {#model}

For the 18-card example, the first card sits at the bottom left. Its line joins marks 0 and 4, counting clockwise from the top. Step forward once. The last bead is a gap, so the line moves two marks and now joins 2 and 6.

{{< necklace-model >}}

## Why two opposite gaps are special

With eight cards, the two gaps form just one pair. If the gaps are opposite each other, a half-turn exchanges them. Their pair still looks exactly the same. With three or more gaps, keeping every pair in place forces each individual gap to stay put. This explains why only the opposite pair can halve the usual labeled period.

There is a familiar six-site example in chemistry. On a benzene ring, two identical substitutions can be adjacent, one site apart or opposite. Chemists call these patterns *ortho*, *meta* and *para*. Choose **19 cards** in the lab and treat the two gaps as the substituted sites. The three patterns have labeled periods 54, 54 and 27. The comparison concerns the symmetry of the ring. Those numbers measure solitaire moves.

## The mathematics behind the pictures {#proof}

A fixed number of extra cards determines how many color cycles appear. To determine their lengths, we also need the size of the staircase. The deeper result is that the **whole list of cycle lengths after a sweep** is independent of the bead arrangement for those fixed counts. In group theory, two permutations with the same cycle lengths are *conjugate*. Renaming the positions turns one into the other.

<details class="nl-math">
<summary>How many marks and cycles are there?</summary>
<p>Let <i>m</i> be the largest staircase height that fits the cards. Its size is <i>m</i>(<i>m</i> + 1)/2. Write <i>k</i> for the number of extra cards, called <i>m′</i> in the paper. There are <i>N</i> = <i>m</i> + 1 slots and <i>g</i> = <i>N</i> − <i>k</i> gaps.</p>
<p>The polygon has <strong>H = k + 2g + 1</strong> vertices. Each sweep rotates the chords by <i>k</i> + 2<i>g</i> = <i>H</i> − 1 vertices. That is one step backward on this polygon, whatever order the beads occur in.</p>
<ul>
<li>There are ⌊<i>k</i>/2⌋ cycles of length <i>H</i>. Divide by two and round down.</li>
<li>If <i>k</i> is odd, the diameters give one more cycle of length <i>H</i>/2.</li>
<li>The <i>g</i>(<i>g</i> − 1)/2 gap pairs give the fixed positions.</li>
</ul>
<p>For 31 cards, a staircase of height 7 uses 28. There are three extras and five gaps. The polygon has 14 vertices. Its cycles have lengths 14 and 7, and the remaining ten positions are fixed after eight moves.</p>
</details>
<details class="nl-math">
<summary>Which chord belongs to a particular card?</summary>
<p>Number the columns from the left and rows from the bottom, starting at one. For a card in column <i>a</i> and row <i>q</i>, put <i>b</i> = <i>N</i> + 1 − <i>q</i>. Let <i>R</i>(<i>x</i>) count the filled slots up to and including slot <i>x</i>, with <i>R</i>(0) = 0.</p>
<p>If both slots <i>a</i> and <i>b</i> are gaps, this card represents that gap pair. Otherwise its two endpoints are</p>
<p class="nl-equation">u = a + b − R(b)<br>v = a + b + g − R(a − 1).</p>
<p>Number the vertices from 0 to <i>H</i> − 1. Wrap around whenever a number reaches <i>H</i>. With 18 cards and the first three slots filled, the bottom-left card has <i>a</i> = 1 and <i>b</i> = 6. Its endpoints are 4 and 10, so draw the line from 4 to 0. The last slot is empty. After one move the endpoints are 6 and 2.</p>
<p>On any move the two endpoints advance by the same amount, even if they exchange roles. Page 2 of the research note gives the calculation.</p>
</details>
<details class="nl-math">
<summary>What else stays the same?</summary>
<p>Choose two colored cards and imagine drawing both chords. If they cross, they keep crossing. Rotating all endpoints together preserves their circular order. This links the game to the <a href="https://arxiv.org/abs/1108.1776">type A multi-cluster complex</a>, where groups of polygon diagonals are classified by which ones cross.</p>
<p>The same crossing rule for ordinary polygon triangulations also appears in <a href="https://arxiv.org/abs/1711.09102">the geometry of particle scattering</a>. It is the combinatorics of the diagrams that carries over. The game supplies no physical scattering measurements.</p>
</details>

## Research note and downloads {#resources}

The [original article](../) by Vikum Bandara and Svetlana Poznanović proves the orbit formulas for four rules. The accompanying note develops the polygon interpretation for T₂ and explores what changes when the collected row is shifted before stacking.

- [Why necklace spacing disappears](Necklace-Rigidity.pdf) · Eight-page PDF with the proof, examples and references
- [LaTeX source and Python checks](Necklace-Source.zip) · ZIP including the standalone interactive lab
- [Unreal Engine 5 project](NecklaceLab-UE5.zip) · C++ source for the 18-card scene
- [Bulgarian solitaire with distinguishable cells](https://arxiv.org/abs/2611.10437) · Original preprint

The cover illustration was rendered in Blender. The interactive 3D view runs in WebGL with card positions exported from the C++ project. The Unreal Engine 5.5 scene is available as source and still needs a native build and visual check.

[Home](/) · [Bulgarian solitaire](../) · [Return to the experiment](#experiment)
