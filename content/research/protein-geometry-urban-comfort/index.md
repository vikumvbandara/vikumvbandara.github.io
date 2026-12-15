---
title: "Protein Geometry and Urban Design"
description: "Explore architectural concepts for every protein example alongside structural evidence, contact networks and Voronoi tilings."
manuscript: true
---

## Research project

How can cities add housing while making the spaces between homes comfortable places to walk and meet? I developed this atlas to explore how the same arrangement shapes both **full zones**, the space occupied by a structure, and **void zones**, the space between its parts. In a protein, amino acids occupy space, and the way they fit together shapes the pockets and passages between them. In a neighborhood, the placement of homes likewise shapes the courtyards and routes that residents share.

Across 16 biological examples, the atlas explores how local arrangements give rise to larger forms. Residue contact networks describe how amino acids meet, while geometric models show where openings remain. Interactive 3D designs translate selected features into questions for urban design.

[Explore Protein City](/protein-city/), an interactive district with all 17 atlas designs on a crambin street network. Shuffle the architecture, trace a building to its source, or move parks and malls to compare walking distances. [Read the mathematical model](/protein-city/research.html).

## Rotate every design

Choose a protein to see its **experimental backbone** beside its **terraced building volumes**. Drag either view to rotate both together. The selector includes all 17 architectural entries and both measured states of spinach aquaporin. The two collagen entries share a molecular reference and have distinct tissue-inspired architectural concepts.

{{< protein-viewer >}}

## Protein structures, contacts and space

The inventory spans 16 protein examples. Every architectural example has a paired backbone and terrace model below. For 13 examples, experimental coordinates also support an atom-level analysis. The table includes two states of spinach aquaporin. Select a protein name to rotate its experimental structure.

<div class="protein-measurements" role="region" aria-label="Protein geometry measurements" tabindex="0"><table><thead><tr><th scope="col">Protein and 3D structure</th><th scope="col">Atom centers</th><th scope="col">Mean Neighborhood Watch</th><th scope="col">Packing radius (Å)</th><th scope="col">Covering radius (Å, approximate)</th></tr></thead><tbody>
<tr><th scope="row"><a href="https://www.rcsb.org/3d-view/1SHS">Hsp16.5</a></th><td>21,432</td><td>12.13</td><td>0.603</td><td>47.37</td></tr>
<tr><th scope="row"><a href="https://www.rcsb.org/3d-view/3J5P">TRPV1</a></th><td>18,636</td><td>12.50</td><td>0.578</td><td>62.13</td></tr>
<tr><th scope="row"><a href="https://www.rcsb.org/3d-view/1GOW">Beta-glycosidase</a></th><td>16,080</td><td>12.90</td><td>0.599</td><td>49.02</td></tr>
<tr><th scope="row"><a href="https://www.rcsb.org/3d-view/1EZG">Beetle antifreeze protein</a></th><td>1,106</td><td>11.55</td><td>0.601</td><td>22.69</td></tr>
<tr><th scope="row"><a href="https://www.rcsb.org/3d-view/1CRN">Crambin</a></th><td>327</td><td>12.87</td><td>0.596</td><td>17.86</td></tr>
<tr><th scope="row"><a href="https://www.rcsb.org/3d-view/1L2Y">Trp-cage</a></th><td>154</td><td>14.97</td><td>0.611</td><td>14.34</td></tr>
<tr><th scope="row"><a href="https://www.rcsb.org/3d-view/3PTB">Bovine trypsin</a></th><td>1,629</td><td>12.02</td><td>0.614</td><td>23.46</td></tr>
<tr><th scope="row"><a href="https://www.rcsb.org/3d-view/1FHA">Ferritin</a></th><td>32,112</td><td>11.91</td><td>0.600</td><td>48.61</td></tr>
<tr><th scope="row"><a href="https://www.rcsb.org/3d-view/6SCT">Clathrin (modeled portion)</a></th><td>40,680</td><td>13.18</td><td>0.610</td><td>110.04</td></tr>
<tr><th scope="row"><a href="https://www.rcsb.org/3d-view/2OMF">OmpF porin</a></th><td>7,881</td><td>12.30</td><td>0.605</td><td>29.60</td></tr>
<tr><th scope="row"><a href="https://www.rcsb.org/3d-view/3D9S">Human aquaporin-5</a></th><td>7,241</td><td>12.00</td><td>0.609</td><td>25.39</td></tr>
<tr><th scope="row"><a href="https://www.rcsb.org/3d-view/1Z98">Spinach aquaporin (closed)</a></th><td>7,512</td><td>11.66</td><td>0.601</td><td>20.42</td></tr>
<tr><th scope="row"><a href="https://www.rcsb.org/3d-view/2B5F">Spinach aquaporin (open)</a></th><td>6,854</td><td>11.55</td><td>0.585</td><td>27.09</td></tr>
<tr><th scope="row"><a href="https://www.rcsb.org/3d-view/3ZPM">Horse latherin</a></th><td>1,611</td><td>12.93</td><td>0.609</td><td>23.82</td></tr>
</tbody></table></div>

Three additional examples concern structure at a larger scale: collagen layers in fish scales and bone, air channels within comet moth silk, and the spacing of keratin hairs on elephant skin. The corresponding urban studies consider turned housing layers, reflective porous surfaces and spaced fins. Their entries include explicitly labeled molecular proxies: a collagen-like peptide (1CAG), a domestic silkworm fibroin domain (3UA0) and human epidermal keratin fragments (6EC0). Their atom-level values describe those fragments; the fiber-scale geometries require different data.

### Reading the measurements

For each residue, Neighborhood Watch divides the number of non-hydrogen atom pairs closer than 5 Å across residue boundaries by the number of distinct neighboring residues. The table averages these values across modeled residues. Similar averages can coexist with differently shaped openings. For example, comparing the two aquaporin states requires matching pore-lining residues and measuring clearance along the water path. [Download the residue-level measurements (compressed CSV)](/research/protein-atlas/residue-contact-results.csv.gz).

To construct a periodic Delone set, place the atom centers in a rectangular box with a 5 Å margin on each face and repeat the box in three dimensions. The packing radius is half the closest distance between distinct centers. The covering radius is the greatest distance anywhere in this repeated space to the nearest center. It depends on box dimensions and includes gaps between protein copies. Each reported estimate uses a calculated interval at most 0.05 Å wide. [Download box dimensions and radius bounds](/research/protein-atlas/radii.csv).

### From atom positions to a tiling

[Explore the visual atlas for every measured structure](/research/protein-atlas/visual-atlas.html). Choose a protein and compare the two panels. The dots on the left are centers within 1 Å of the middle plane. Each colored region on the right is a slice of a three-dimensional Voronoi cell: all its locations share the same nearest atom center. A center can lie outside the displayed slab.

![Atlas of 14 structures showing atom slabs alongside sections through their Voronoi cells](/research/protein-atlas/overview.png?v=shared-key3)

The repeated boxes provide a periodic comparison for studying quasicrystals. In a quasicrystal, local arrangements can recur in an ordered pattern without a unit cell repeating throughout space. One mathematical question common to both settings is how much of the larger network can be recovered from the local neighborhoods.

## Architectural concepts for all examples

[Open the interactive design atlas](/research/urban-design-atlas/). Each entry starts with a molecular reference, contact statistics and periodic radii. Rotate a computed Voronoi cell or explore sections through the entire tiling. Then rotate the architectural concept and download its STL for physical testing. Candidate tiling layouts and wind experiments are proposed research.

| Biological example | Interactive design | Architectural interpretation |
|---|---|---|
| Hsp16.5 | [Cage district](/research/urban-design-atlas/#case-1) | The hollow cage becomes one courtyard. Two window families supply the width ratio for eight entrances; equal, alternating, and grouped layouts share the same total opening width. |
| TRPV1 | [Four-wing atrium](/research/urban-design-atlas/#case-2) | Four subunits surround the protein pore. Four housing wings surround an atrium; moving the same wings outward widens the control atrium. |
| Beta-glycosidase | [Interlocking housing clusters](/research/urban-design-atlas/#case-3) | Four folded subunits inspire four pairs of housing blocks. Turning one block in each pair changes how the clusters meet. |
| Beetle antifreeze protein | [Helical terraces](/research/urban-design-atlas/#case-4) | The beta-helix inspires nine terrace levels that turn and shift as they rise. The control stacks the same floor plates directly above one another. |
| Ferritin | [Three-way courtyard entrances](/research/urban-design-atlas/#case-5) | Three subunits frame a ferritin pore. Three wings turn around each entry plaza; the control aligns each group in parallel. |
| Clathrin | [Cage courtyards and walking networks](/research/urban-design-atlas/#case-6) | **Cage-derived courtyards:** Two pentagons and one hexagon traced around a clathrin junction become three courts. A rectangular perimeter block encloses one control court at the same housing footprint and height. **Walking networks:** Three paths meet at each junction on a honeycomb or a Penrose patch, with equal total path length. |
| OmpF porin | [Constricted pedestrian lane](/research/urban-design-atlas/#case-7) | The narrowing pore becomes a pedestrian lane. A slider changes its throat width while its mouth stays fixed; the control has parallel walls. |
| Human aquaporin-5 | [Water-fed courtyard wall](/research/urban-design-atlas/#case-8) | Water pores inspire channels that feed an exposed wall face. Compare channel delivery with a dry wall or a uniformly wetted wall. |
| Spinach aquaporin | [Gated courtyard](/research/urban-design-atlas/#case-9) | A loop gates the water channel. Entrance screens translate that motion into two fixed poses: perpendicular to the adjacent wall or turned partway across the opening. |
| Collagen · arapaima scale | [Rotated residential floors](/research/urban-design-atlas/#case-10) | Changes in fiber direction between scale layers inspire a courtyard block whose upper floors turn successively. The control stacks the same floors in alignment. |
| Collagen · human bone | [Stepped and reversing court](/research/urban-design-atlas/#case-11) | Changing fibril directions inspire courtyard edges that shift with each floor and reverse their turn near the top. The control retains the shifts alone. |
| Comet moth silk fibroin | [Channelled facade](/research/urban-design-atlas/#case-12) | Air channels inside the silk fiber inspire raised ridges and grooves on a facade. A plain wall provides the surface comparison. |
| Elephant hair keratin | [Fin-lined courtyard](/research/urban-design-atlas/#case-13) | The spacing of hairs on elephant skin inspires six projecting fins. The control uses the same backing wall with a plain face. |
| Horse latherin | [Water-spreading court](/research/urban-design-atlas/#case-14) | Latherin’s wetting action inspires branching channels feeding shallow beds. Compare branched delivery with a control lacking lateral channels or with uniform wetting. |
| Crambin | [Linked neighborhood clusters](/research/urban-design-atlas/#case-15) | Contacts between nearby residues inspire four bridges linking five housing blocks. The control keeps the same blocks in place without bridges. |
| Trp-cage | [Recessed garden](/research/urban-design-atlas/#case-16) | The compact fold inspires five wings around a recessed garden. Their heights step upward in the design; the control sets all five to the same mean height. |
| Bovine trypsin | [Pocket plaza](/research/urban-design-atlas/#case-17) | The binding pocket becomes a plaza, and its access passage becomes an approach between two walls. Moving those walls farther apart widens the control entrance. |

The models are starting geometries, not finished buildings. They preserve a traceable relationship to the source structures while leaving the architectural decisions, thermal performance, feasibility, and originality open to independent testing.

## How to read and test the models

Each colored trace follows resolved alpha-carbon positions within a chain. The adjacent view places a horizontal building module at each position. Both panels share the same orientation and normalization. Floor widths and thicknesses are design choices. Model size is normalized separately for each molecular structure.

The [full architectural atlas](/research/urban-design-atlas/) provides each entry’s biological reference, contact statistics, periodic radii, Voronoi geometry, architectural interpretation and printable concept. These printable concepts translate the biological feature into an urban arrangement; they are distinct from the coordinate-based terrace visualizations above.

Compare each proposal with a conventional layout at equal housing capacity and site area. Measure shade and airflow at the same seats and walking routes under matched weather. The models are hypotheses for computation and physical testing.

## Compare the control and protein-inspired design

Choose a biological example to compare both buildings from the same angle. In the cage district, compare equal, alternating, and grouped entrances into the same courtyard. The last two use the same entrance widths in different orders. The widths use a ratio measured from the protein coordinates; Neighborhood Watch describes the contacts around residues. For OmpF, adjust the lane bottleneck. For aquaporin-5 and latherin, switch the control to uniform wetting to study the effect of distributing the same water differently.

<iframe title="Control and protein-inspired building comparison" src="/research/urban-design-atlas/?compare=1" style="width:100%;height:49rem;border:0"></iframe>

[Open the full-size comparison](/research/urban-design-atlas/?compare=1). The spacing experiment draws on measurements of flow between vegetation patches. The wet-surface comparisons draw on studies of water budgets and evapotranspiration. Both offer experiments for testing urban performance. [Vegetation flow study](https://doi.org/10.1029/2010JF001788) · [Tamarix water-use studies](https://academic.oup.com/book/26918).
