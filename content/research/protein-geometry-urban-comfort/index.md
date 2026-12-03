---
title: "Protein Geometry and Urban Comfort"
description: "Explore architectural concepts for every protein example alongside structural evidence, contact networks and Voronoi tilings."
manuscript: true
---

## Research project

How can cities add housing while making the spaces between homes comfortable places to walk and meet? I developed this atlas to explore how the same arrangement shapes both **full zones**, the space occupied by a structure, and **void zones**, the space between its parts. In a protein, amino acids occupy space, and the way they fit together shapes the pockets and passages between them. In a neighborhood, the placement of homes likewise shapes the courtyards and routes that residents share.

Across 16 biological examples, the atlas explores how local arrangements give rise to larger forms. Residue contact networks describe how amino acids meet, while geometric models show where openings remain. Interactive 3D designs translate selected features into questions for urban design. Can a passage channel a breeze, shade a daily walking route, and widen into a place where neighbors can stop and talk?

## How a protein becomes an architectural design

Take the Hsp16.5 cage. Pairs of protein subunits meet around a hollow interior. In the [cage district model](/research/urban-design-atlas/#case-1), a pair becomes two joined housing wings, an interface becomes a junction between wings, and the space they enclose becomes a courtyard. The model preserves a relationship that can be traced across scales: which pieces meet and which space they surround. The number of homes, the widths of the passages, and the height of each wing are architectural choices.

**Which pieces meet?** At the residue scale, I draw an edge between two residues when their atoms make a close contact. The edge weight counts those atom pairs. Neighborhood Watch averages the weights around one residue. This describes its local packing. To find a window in the cage, I also need the coordinates: three connected pieces can enclose a clear opening or fill almost all the space between them. That distinction matters when deciding where a passage could enter a court.

**How is space divided?** Repeating a box of atom centers gives a periodic Delone set. Its packing and covering radii summarize the closest spacing and the largest empty reach in that model. A Voronoi tiling assigns every location to its nearest center; cells sharing a face identify spatial neighbors. One possible urban translation is to use selected building locations as centers, divide the site into nearest-building regions, and use shared boundaries as candidate walking links. This is a layout rule to test. The atlas's cage district was drawn from the subunit connections.

**What determines the 3D form?** In the paired terrace viewer, each resolved backbone position places one building module in three dimensions. In the printable concepts, the mapping depends on the biological feature selected. For example, the cage suggests enclosure, while successive turns of the beetle antifreeze protein's helix suggest successive terrace levels. The resulting designs can be compared at equal housing capacity by measuring shade along a route, the narrowest clear walking width, and airflow where people sit.

## Architectural concepts for all examples

[Open the interactive design atlas](/research/urban-design-atlas/). Each entry starts with a molecular reference, contact statistics and periodic radii. Rotate a computed Voronoi cell or explore sections through the entire tiling. Then rotate the architectural concept and download its STL for physical testing. Candidate tiling layouts and wind experiments are proposed research.

| Biological example | Interactive design | Architectural interpretation |
|---|---|---|
| Hsp16.5 | [Cage district](/research/urban-design-atlas/#case-1) | Paired wings meet around open courts, echoing the interfaces between protein dimers. |
| TRPV1 | [Four-wing atrium](/research/urban-design-atlas/#case-2) | Four residential wings enclose a central opening, echoing the channel’s four subunits. |
| Beta-glycosidase | [Interlocking housing clusters](/research/urban-design-atlas/#case-3) | Four folded subunits suggest four offset clusters joined at shared entrances. |
| Beetle antifreeze protein | [Helical terraces](/research/urban-design-atlas/#case-4) | Repeating turns of the beta-helix suggest a sequence of occupied terraces. |
| Ferritin | [Three-way courtyard entrances](/research/urban-design-atlas/#case-5) | A pore framed by three subunits suggests groups of three housing wings around each entry plaza. |
| Clathrin | [Three-way lane network](/research/urban-design-atlas/#case-6) | Cage edges and three-way junctions inspire linked polygonal courts. |
| OmpF porin | [Constricted pedestrian lane](/research/urban-design-atlas/#case-7) | The pore’s changing width suggests a lane that narrows before opening into public space. |
| Human aquaporin-5 | [Water-fed courtyard wall](/research/urban-design-atlas/#case-8) | Transmembrane water passages inspire vertical channels that supply an evaporating surface. |
| Spinach aquaporin | [Gated courtyard](/research/urban-design-atlas/#case-9) | A movable protein loop suggests pivoting screens at the entrances to a court. |
| Collagen · arapaima scale | [Rotated residential floors](/research/urban-design-atlas/#case-10) | Turning fiber layers inspire angled floor plates around a courtyard. |
| Collagen · human bone | [Stepped and reversing court](/research/urban-design-atlas/#case-11) | Oscillating fibril orientations inspire a reversal in the turn of the inner courtyard edges. |
| Comet moth silk fibroin | [Channelled facade](/research/urban-design-atlas/#case-12) | Air channels in silk inspire a porous cladding layer. The model enlarges the channel pattern so it is visible. |
| Elephant hair keratin | [Fin-lined courtyard](/research/urban-design-atlas/#case-13) | Sparse hairs suggest separated projecting fins on a sun-exposed wall. |
| Horse latherin | [Water-spreading court](/research/urban-design-atlas/#case-14) | Latherin’s wetting action inspires shallow branching runnels feeding broad evaporation beds. |
| Crambin | [Linked neighborhood clusters](/research/urban-design-atlas/#case-15) | Residue contacts suggest short bridges between housing clusters that are close in space. |
| Trp-cage | [Recessed garden](/research/urban-design-atlas/#case-16) | A compact fold with a recess suggests an intimate garden wrapped by stepped wings. |
| Bovine trypsin | [Pocket plaza](/research/urban-design-atlas/#case-17) | A defined binding pocket and access route suggest a sheltered plaza reached through a narrow entrance. |

The models are starting geometries, not finished buildings. They preserve a traceable relationship to the source structures while leaving the architectural decisions, thermal performance, feasibility, and originality open to independent testing.

## Protein structures, contacts and space

The inventory spans 16 protein examples. Every architectural example has a paired backbone and terrace model below. For 13 examples, experimental coordinates also support an atom-level analysis. The table includes two states of spinach aquaporin. Select a protein name to rotate its experimental structure.

| Protein and 3D structure | Atom centers | Mean Neighborhood Watch | Packing radius (Å) | Covering radius (Å, approximate) |
|---|---:|---:|---:|---:|
| [Hsp16.5](https://www.rcsb.org/3d-view/1SHS) | 21,432 | 12.13 | 0.603 | 47.37 |
| [TRPV1](https://www.rcsb.org/3d-view/3J5P) | 18,636 | 12.50 | 0.578 | 62.13 |
| [Beta-glycosidase](https://www.rcsb.org/3d-view/1GOW) | 16,080 | 12.90 | 0.599 | 49.02 |
| [Beetle antifreeze protein](https://www.rcsb.org/3d-view/1EZG) | 1,106 | 11.55 | 0.601 | 22.69 |
| [Crambin](https://www.rcsb.org/3d-view/1CRN) | 327 | 12.87 | 0.596 | 17.86 |
| [Trp-cage](https://www.rcsb.org/3d-view/1L2Y) | 154 | 14.97 | 0.611 | 14.34 |
| [Bovine trypsin](https://www.rcsb.org/3d-view/3PTB) | 1,629 | 12.02 | 0.614 | 23.46 |
| [Ferritin](https://www.rcsb.org/3d-view/1FHA) | 32,112 | 11.91 | 0.600 | 48.61 |
| [Clathrin (modeled portion)](https://www.rcsb.org/3d-view/6SCT) | 40,680 | 13.18 | 0.610 | 110.04 |
| [OmpF porin](https://www.rcsb.org/3d-view/2OMF) | 7,881 | 12.30 | 0.605 | 29.60 |
| [Human aquaporin-5](https://www.rcsb.org/3d-view/3D9S) | 7,241 | 12.00 | 0.609 | 25.39 |
| [Spinach aquaporin (closed)](https://www.rcsb.org/3d-view/1Z98) | 7,512 | 11.66 | 0.601 | 20.42 |
| [Spinach aquaporin (open)](https://www.rcsb.org/3d-view/2B5F) | 6,854 | 11.55 | 0.585 | 27.09 |
| [Horse latherin](https://www.rcsb.org/3d-view/3ZPM) | 1,611 | 12.93 | 0.609 | 23.82 |

Three additional examples concern structure at a larger scale: collagen layers in fish scales and bone, air channels within comet moth silk, and the spacing of keratin hairs on elephant skin. The corresponding urban studies consider turned housing layers, reflective porous surfaces and spaced fins. Their entries include explicitly labeled molecular proxies: a collagen-like peptide (1CAG), a domestic silkworm fibroin domain (3UA0) and human epidermal keratin fragments (6EC0). Their atom-level values describe those fragments; the fiber-scale geometries require different data.

### Reading the measurements

For each residue, Neighborhood Watch divides the number of non-hydrogen atom pairs closer than 5 Å across residue boundaries by the number of distinct neighboring residues. The table averages these values across modeled residues. Similar averages can coexist with differently shaped openings. For example, comparing the two aquaporin states requires matching pore-lining residues and measuring clearance along the water path. [Download the residue-level measurements (compressed CSV)](/research/protein-atlas/residue-contact-results.csv.gz).

To construct a periodic Delone set, place the atom centers in a rectangular box with a 5 Å margin on each face and repeat the box in three dimensions. The packing radius is half the closest distance between distinct centers. The covering radius is the greatest distance anywhere in this repeated space to the nearest center. It depends on box dimensions and includes gaps between protein copies. Each reported estimate uses a calculated interval at most 0.05 Å wide. [Download box dimensions and radius bounds](/research/protein-atlas/radii.csv).

### From atom positions to a tiling

[Explore the visual atlas for every measured structure](/research/protein-atlas/visual-atlas.html). Choose a protein and compare the two panels. The dots on the left are centers within 1 Å of the middle plane. Each colored region on the right is a slice of a three-dimensional Voronoi cell: all its locations share the same nearest atom center. A center can lie outside the displayed slab.

![Atlas of 14 structures showing atom slabs alongside sections through their Voronoi cells](/research/protein-atlas/overview.png)

The repeated boxes provide a periodic comparison for studying quasicrystals. In a quasicrystal, local arrangements can recur in an ordered pattern without a unit cell repeating throughout space. One mathematical question common to both settings is how much of the larger network can be recovered from the local neighborhoods.

## Rotate every design

Choose a protein to see its **experimental backbone** beside its **terraced building volumes**. Drag either view to rotate both together. The selector includes all 17 architectural entries and both measured states of spinach aquaporin. The two collagen entries share a molecular reference and have distinct tissue-inspired architectural concepts.

{{< protein-viewer >}}

## How to read and test the models

Each colored trace follows resolved alpha-carbon positions within a chain. The adjacent view places a horizontal building module at each position. Both panels share the same orientation and normalization. Floor widths and thicknesses are design choices. Model size is normalized separately for each molecular structure.

The [full architectural atlas](/research/urban-design-atlas/) provides each entry’s biological reference, contact statistics, periodic radii, Voronoi geometry, architectural interpretation and printable concept. These printable concepts translate the biological feature into an urban arrangement; they are distinct from the coordinate-based terrace visualizations above.

Compare each proposal with a conventional layout at equal housing capacity and site area. Measure shade and airflow at the same seats and walking routes under matched weather. The models are hypotheses for computation and physical testing.
