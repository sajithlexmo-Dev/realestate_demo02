// Downloads CC0 assets from Poly Haven (https://polyhaven.com) — see ASSETS.md for licences.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve("public/assets");
const j = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(u + " " + r.status); return r.json(); };
const buf = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(u + " " + r.status); return Buffer.from(await r.arrayBuffer()); };
const save = async (rel, data) => { const p = path.join(ROOT, rel); await mkdir(path.dirname(p), { recursive: true }); await writeFile(p, data); console.log("  ", rel, Math.round(data.length / 1024) + "KB"); };

const MODELS = ["fir_sapling","shrub_02","shrub_03","boulder_01","namaqualand_boulder_02","fern_02","grass_medium_01","grass_medium_02","Sofa_01","ArmChair_01","coffee_table_round_01","modern_ceiling_lamp_01","WoodenTable_01","dining_chair_02","desk_lamp_arm_01","anthurium_botany_01","calathea_orbifolia_01","ClassicConsole_01"];
const TEXTURES = ["large_sandstone_blocks","oak_veneer_01","wood_planks","brushed_concrete","marble_01","leafy_grass","stone_tiles_02","dark_wood"];
const MAPKEYS = { Diffuse: "diff", nor_gl: "nor", Rough: "rough", arm: "arm", Displacement: "disp" };

for (const id of MODELS) {
  console.log("MODEL", id);
  try {
    const files = await j(`https://api.polyhaven.com/files/${id}`);
    const entry = files?.gltf?.["1k"]?.gltf;
    if (!entry) { console.log("  no 1k gltf"); continue; }
    await save(`models/${id}/${id}_1k.gltf`, await buf(entry.url));
    for (const [rel, meta] of Object.entries(entry.include ?? {})) {
      try { await save(`models/${id}/${rel}`, await buf(meta.url)); } catch (e) { console.log("   skip", rel, e.message); }
    }
  } catch (e) { console.log("  ERR", e.message); }
}

for (const id of TEXTURES) {
  console.log("TEXTURE", id);
  try {
    const files = await j(`https://api.polyhaven.com/files/${id}`);
    for (const [key, short] of Object.entries(MAPKEYS)) {
      const f = files?.[key]?.["1k"]?.jpg;
      if (f) { try { await save(`textures/${id}/${short}.jpg`, await buf(f.url)); } catch (e) { console.log("   skip", short, e.message); } }
    }
  } catch (e) { console.log("  ERR", e.message); }
}
console.log("done");
