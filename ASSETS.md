# Asset manifest — Stillwater House (Aurelia Estates)

Every downloaded model, texture and environment below is **CC0 1.0 (public domain)**
from **Poly Haven** (https://polyhaven.com — “All assets are CC0”). They were
downloaded on 29 Dec 2026 by `scripts/download-assets.mjs` into `public/assets/`.
Re-run that script to reproduce the exact files.

## Models (GLB/GLTF, 1k, Poly Haven CC0)
| Asset | Used for | Source |
|---|---|---|
| `fir_sapling` | conifers around the shore/forest (21 MB bin — the only large tree; cloned, geometry shared) | polyhaven.com/model/fir_sapling |
| `shrub_02`, `shrub_03` | foundation & garden shrubs | polyhaven.com/model/shrub_02 |
| `fern_02`, `grass_medium_01/02` | ferns & grass tufts | polyhaven.com/model/fern_02 |
| `boulder_01`, `namaqualand_boulder_02` | shoreline & garden boulders | polyhaven.com/model/boulder_01 |
| `Sofa_01`, `ArmChair_01` | living room + pool armchairs | polyhaven.com/model/Sofa_01 |
| `coffee_table_round_01` | living room table | polyhaven.com/model/coffee_table_round_01 |
| `modern_ceiling_lamp_01` | dining pendant | polyhaven.com/model/modern_ceiling_lamp_01 |
| `WoodenTable_01`, `dining_chair_02` | dining table & chairs, desk | polyhaven.com/model/WoodenTable_01 |
| `desk_lamp_arm_01` | desk lamp | polyhaven.com/model/desk_lamp_arm_01 |
| `anthurium_botany_01`, `calathea_orbifolia_01` | interior plants | polyhaven.com/model/anthurium_botany_01 |
| `ClassicConsole_01` | hall console | polyhaven.com/model/ClassicConsole_01 |

Models are normalised at load (bbox → target height, ground-aligned) in
`components/immersive/scene.ts: place()`, so scans at real-world scale sit
correctly regardless of their authored units.

## PBR textures (1k JPG: diffuse/normal/roughness/AO/displacement, Poly Haven CC0)
`large_sandstone_blocks` (walls, fireplace, entrance stone), `oak_veneer_01`
(interior floor), `wood_planks` (pool deck), `brushed_concrete` (roof slabs,
columns, ceiling), `dark_wood` (slats, doors, fascia), `marble_01` (kitchen
island), `leafy_grass` (terrain), `stone_tiles_02` (plinth, path, coping).

## Environment
`lakeside_sunrise_2k.hdr` (Poly Haven CC0 HDRI) — sky, IBL reflections and the
golden-hour grade. Sun position/colour, fog and exposure are animated over the
scroll to reach dusk.

## Generated in code (not external assets)
- Water normal detail (canvas-generated, for lake/pool ripple only).
- All in-world typography (canvas textures: sky anamorph, engraving, pool
  floor, glass etching, floor inlay, artwork, screen, terrace footer, book).
- The northern terrain displacement rising into a fogged, fir-planted hill
  backdrop (not hero geometry; early cone "ridge" meshes were removed after
  visual QA showed they read as pyramids).
- Architecture shell (walls, glass, slabs, mullions, slats) built from the
  PBR materials above.

## Honest limitation & drop-in plan for a hero house model
We searched the legally-usable libraries that can be redistributed on the web:
Poly Haven (522 models — **no house/building model exists**), the Khronos glTF
Sample Models (no residential architecture; Sponza is a courtyard, not a house),
and Sketchfab-tier marketplaces (photoreal luxury houses exist there only under
paid, non-redistributable licences). There is therefore **no CC0 photoreal
luxury-house GLB to download**. Rather than dressing a box up as “the model”,
the house shell above is deliberately built as architecture (layered stone,
concrete, timber slats, bronze-mullioned glass) with real PBR and the CC0
furniture/vegetation inside it.

**To swap in a licensed hero house:** commission/licence any single GLB of a
modern lakeside house, save it to `public/assets/models/hero_house/hero_house.glb`
(ground-origin, facade facing +Z, ~24 m wide), and call the existing
`loadModel()` + `place()` path in `scene.ts` — the camera keys, glass-door
choreography and all in-world text planes are positioned off the same 24 m /
11 m footprint, so the film survives the swap unchanged.

## Fonts
Fraunces and Archivo via `next/font/google` (OFL-licensed).
