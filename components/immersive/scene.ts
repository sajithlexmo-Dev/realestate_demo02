import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";

/*
 * Stillwater House — scroll-driven cinematic camera journey.
 * All hero models, PBR textures and the HDRI are external CC0 assets from
 * Poly Haven (see ASSETS.md). The house architecture is constructed from
 * those PBR materials; a licensed hero-house GLB can be dropped into the
 * loadHouseModel() slot without changing the camera/text choreography.
 */

const SERIF = `"Fraunces", Georgia, serif`;
const SANS = `"Archivo", "Helvetica Neue", sans-serif`;

function mulberry(seed: number) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const rand = mulberry(20261229);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (t: number, a: number, b: number) => { const x = clamp01((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;

function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const ctx = cv.getContext("2d")!; draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 8; tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ---------- in-world typography textures (each reveal is different) ---------- */
function skyTexture() {
  return canvasTexture(2048, 360, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.save(); c.shadowColor = "rgba(52,64,74,0.55)"; c.shadowBlur = 22; c.shadowOffsetY = 6;
    c.fillStyle = "rgba(247,242,232,0.96)"; c.textAlign = "center"; c.textBaseline = "middle";
    c.font = `500 ${h * 0.62}px ${SERIF}`;
    // hand letterspaced + stretched: reads only from the opening camera axis (anamorphic)
    const word = "STILLWATER"; let total = 0;
    const widths = [...word].map((ch) => { const m = c.measureText(ch).width; total += m; return m; });
    const gap = (w * 0.92 - total) / (word.length - 1); let x = (w - (total + gap * (word.length - 1))) / 2;
    c.save(); c.translate(w / 2, h / 2); c.scale(1, 1.35); c.translate(-w / 2, -h / 2);
    [...word].forEach((ch, i) => { c.fillText(ch, x + widths[i] / 2, h / 2); x += widths[i] + gap; });
    c.restore(); c.restore();
  });
}
function engravedTexture(big: string, lines: string[]) {
  return canvasTexture(1600, 640, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.textAlign = "left";
    const engrave = (txt: string, x: number, y: number, font: string) => {
      c.font = font; c.fillStyle = "rgba(255,250,238,0.35)"; c.fillText(txt, x, y + 3);
      c.fillStyle = "rgba(38,30,22,0.88)"; c.fillText(txt, x, y);
    };
    engrave(big, 70, h * 0.34, `500 ${h * 0.34}px ${SERIF}`);
    c.fillStyle = "rgba(38,30,22,0.7)"; c.fillRect(74, h * 0.46, w * 0.3, 3);
    lines.forEach((l, i) => engrave(l, 74, h * 0.6 + i * 52, `400 ${h * 0.075}px ${SANS}`));
  });
}
function poolFloorTexture() {
  return canvasTexture(2048, 768, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#17494e"); g.addColorStop(1, "#0d2f38");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(240,236,220,0.5)"; c.lineWidth = 4; c.strokeRect(36, 36, w - 72, h - 72);
    c.textAlign = "center"; c.fillStyle = "#f2ecdc";
    c.font = `italic 500 ${h * 0.21}px ${SERIF}`;
    c.fillText("Acquisition · Architecture", w / 2, h * 0.42);
    c.fillText("Interiors · Stewardship", w / 2, h * 0.68);
    c.font = `400 ${h * 0.062}px ${SANS}`; c.fillStyle = "rgba(242,236,220,0.85)";
    c.fillText("AURELIA  ESTATES  —  SIXTEEN  PRIVATE  HOMES  A  YEAR", w / 2, h * 0.85);
  });
}
function glassEtchTexture() {
  return canvasTexture(1600, 900, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.textAlign = "left";
    c.fillStyle = "rgba(250,248,242,0.95)";
    c.font = `italic 500 ${h * 0.13}px ${SERIF}`; c.fillText("This season", w * 0.08, h * 0.3);
    c.font = `400 ${h * 0.058}px ${SANS}`;
    c.fillText("STILLWATER HOUSE — LAKE BLED — €4,850,000", w * 0.08, h * 0.44);
    c.fillText("ALLEGRA VILLA — TUSCANY — €3,900,000", w * 0.08, h * 0.54);
    c.fillText("THE BOATHOUSE — COMPORTA — €2,750,000", w * 0.08, h * 0.64);
    c.font = `italic 400 ${h * 0.05}px ${SERIF}`; c.fillStyle = "rgba(250,248,242,0.8)";
    c.fillText("By private appointment only.", w * 0.08, h * 0.78);
  });
}
function floorInlayTexture() {
  return canvasTexture(900, 3200, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    // canvas top maps to the far (north) end of the floor strip, so steps run 04 -> 01 top-to-bottom
    const steps: [string, string][] = [["04", "Receive the keys"], ["03", "Build, restore, refine"], ["02", "Shape the brief"], ["01", "Walk the land"]];
    c.textAlign = "center";
    steps.forEach(([n, s], i) => {
      const y = h * (0.16 + i * 0.24);
      c.fillStyle = "rgba(52,36,22,0.92)"; c.font = `500 ${w * 0.11}px ${SERIF}`; c.fillText(n, w / 2, y);
      c.font = `italic 500 ${w * 0.115}px ${SERIF}`; c.fillText(s, w / 2, y + w * 0.19);
      if (i < 3) { c.fillRect(w * 0.47, y + w * 0.3, 3, h * 0.055); }
    });
  });
}
function artworkTexture(quote: string, who: string) {
  return canvasTexture(1200, 900, (c, w, h) => {
    c.fillStyle = "#efe9dc"; c.fillRect(0, 0, w, h);
    c.strokeStyle = "#2b2118"; c.lineWidth = 6; c.strokeRect(28, 28, w - 56, h - 56);
    c.fillStyle = "#2b2118"; c.textAlign = "left";
    c.font = `italic 500 ${h * 0.105}px ${SERIF}`;
    quote.split("\n").forEach((l, i) => c.fillText(l, w * 0.12, h * 0.3 + i * h * 0.16));
    c.font = `400 ${h * 0.052}px ${SANS}`; c.fillText(who, w * 0.12, h * 0.82);
  });
}
function screenTexture() {
  return canvasTexture(1200, 750, (c, w, h) => {
    c.fillStyle = "#10171d"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#e8e2d2"; c.textAlign = "left";
    c.font = `italic 500 ${h * 0.11}px ${SERIF}`; c.fillText("Visit Stillwater", w * 0.09, h * 0.26);
    c.font = `400 ${h * 0.055}px ${SANS}`;
    c.fillText("PRIVATE VIEWINGS — THURSDAY TO SUNDAY", w * 0.09, h * 0.42);
    c.fillText("stay@aurelia.estate", w * 0.09, h * 0.56);
    c.fillText("+386 4 555 0140", w * 0.09, h * 0.68);
    // deterministic QR-like block
    c.fillStyle = "#e8e2d2"; const s = w * 0.012, ox = w * 0.72, oy = h * 0.38;
    for (let i = 0; i < 21; i++) for (let k = 0; k < 21; k++) if ((i * 7 + k * 13 + i * k) % 3 !== 0) c.fillRect(ox + i * s, oy + k * s, s * 0.9, s * 0.9);
  });
}
function projectionTexture() {
  return canvasTexture(1600, 600, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.textAlign = "center";
    c.font = `italic 500 ${h * 0.52}px ${SERIF}`;
    c.fillStyle = "rgba(255,224,168,0.9)"; c.fillText("stillwater", w / 2, h * 0.66);
  });
}
function footerStoneTexture() {
  return canvasTexture(2400, 420, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.textAlign = "center";
    const engrave = (txt: string, y: number, font: string) => {
      c.font = font; c.fillStyle = "rgba(255,250,238,0.4)"; c.fillText(txt, w / 2, y + 3);
      c.fillStyle = "rgba(30,24,18,0.9)"; c.fillText(txt, w / 2, y);
    };
    engrave("A U R E L I A", h * 0.42, `500 ${h * 0.34}px ${SERIF}`);
    engrave("© 2026 Aurelia Estates d.d.  ·  Lake Bled Office, Cesta svobode 12  ·  Privacy  ·  Terms", h * 0.74, `400 ${h * 0.09}px ${SANS}`);
  });
}
function bookTexture() {
  return canvasTexture(512, 512, (c, w, h) => {
    c.fillStyle = "#223528"; c.fillRect(0, 0, w, h); c.strokeStyle = "#c9a45c"; c.lineWidth = 5; c.strokeRect(24, 24, w - 48, h - 48);
    c.fillStyle = "#e8dfc8"; c.textAlign = "center"; c.font = `500 ${h * 0.13}px ${SERIF}`;
    c.fillText("AURELIA", w / 2, h * 0.42); c.font = `italic 400 ${h * 0.085}px ${SERIF}`;
    c.fillText("Selected Homes", w / 2, h * 0.58); c.fillText("MMXXVI", w / 2, h * 0.72);
  });
}
function waterNormalTexture() {
  const cv = document.createElement("canvas"); cv.width = cv.height = 256;
  const c = cv.getContext("2d")!; c.fillStyle = "#8080ff"; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const x = rand() * 256, y = rand() * 256, r = 4 + rand() * 22;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    const tint = rand() > 0.5 ? "rgba(170,170,255,0.10)" : "rgba(96,96,255,0.10)";
    g.addColorStop(0, tint); g.addColorStop(1, "rgba(128,128,255,0)");
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

/* ---------- PBR helpers (Poly Haven CC0, public/assets/textures) ---------- */
const texLoader = new THREE.TextureLoader();
texLoader.setPath("/assets/");
function pbrMat(id: string, rx: number, ry: number, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) {
  const load = (f: string, srgb = false) => {
    const t = texLoader.load(`textures/${id}/${f}.jpg`);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  return new THREE.MeshStandardMaterial({
    map: load("diff", true), normalMap: load("nor"), roughnessMap: load("rough"),
    roughness: 1, metalness: 0, ...opts,
  });
}

/* ---------- normalised GLB placement ---------- */
const gltf = new GLTFLoader();
gltf.setPath("/assets/models/");
function loadModel(id: string) {
  return new Promise<THREE.Group>((res, rej) => gltf.load(`${id}/${id}_1k.gltf`, (g) => res(g.scene), undefined, rej));
}
function place(obj: THREE.Object3D, targetH: number) {
  const box = new THREE.Box3().setFromObject(obj);
  const size = box.getSize(new THREE.Vector3());
  const s = targetH / Math.max(size.y, 0.0001);
  obj.scale.setScalar(s);
  const b2 = new THREE.Box3().setFromObject(obj);
  const c = b2.getCenter(new THREE.Vector3());
  obj.position.x -= c.x; obj.position.z -= c.z; obj.position.y -= b2.min.y;
  obj.traverse((m) => { if ((m as THREE.Mesh).isMesh) { const mm = m as THREE.Mesh; mm.castShadow = true; mm.receiveShadow = true; } });
  return obj;
}
async function clonePlaced(id: string, h: number, cache: Map<string, THREE.Object3D>) {
  if (!cache.has(id)) cache.set(id, place((await loadModel(id)).clone(true), h));
  return cache.get(id)!.clone(true);
}

export interface SceneHandle { update: (t: number, px: number, py: number, dt: number) => void; dispose: () => void; onProgress?: (p: number) => void; }

export async function createScene(canvas: HTMLCanvasElement, onProgress: (p: number) => void): Promise<SceneHandle> {
  await Promise.all([
    document.fonts.load(`500 100px Fraunces`), document.fonts.load(`italic 500 100px Fraunces`),
    document.fonts.load(`400 40px Archivo`), document.fonts.ready,
  ]).catch(() => undefined);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  const isMobile = Math.min(innerWidth, innerHeight) < 760 || /Mobi|Android/i.test(navigator.userAgent);
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.6 : 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(new THREE.Color(0xcfd8cf), 55, 230);
  const camera = new THREE.PerspectiveCamera(46, innerWidth / innerHeight, 0.1, 600);
  camera.position.set(0, 4.5, 86);

  const managerP = { v: 0 };
  const pm = (p: number) => { managerP.v = Math.max(managerP.v, p); onProgress(managerP.v); };

  // HDRI (Poly Haven CC0: lakeside_sunrise)
  const hdri = await new HDRLoader().loadAsync("/assets/hdri/lakeside_sunrise_2k.hdr").catch(() => null);
  if (hdri) { hdri.mapping = THREE.EquirectangularReflectionMapping; scene.background = hdri; scene.environment = hdri; scene.backgroundBlurriness = 0.04; pm(0.25); }

  /* lights */
  const sun = new THREE.DirectionalLight(0xffd9a8, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
  sun.shadow.camera.left = -34; sun.shadow.camera.right = 34; sun.shadow.camera.top = 34; sun.shadow.camera.bottom = -34;
  sun.shadow.camera.far = 260; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(0xbfd4e6, 0x5c6650, 0.55); scene.add(hemi);
  const fireLight = new THREE.PointLight(0xff9a44, 0, 14, 1.8); fireLight.position.set(1.5, 1.1, -4.2); scene.add(fireLight);
  const lampLight = new THREE.PointLight(0xffc98a, 0, 16, 1.8); lampLight.position.set(-7.2, 2.6, 0.5); scene.add(lampLight);
  const deskLight = new THREE.PointLight(0xffd9a8, 0, 8, 1.8); deskLight.position.set(9.3, 2.1, -2); scene.add(deskLight);
  const poolLight = new THREE.PointLight(0x7fd8cf, 0, 16, 1.6); poolLight.position.set(0, 1.2, 11); scene.add(poolLight);

  const world = new THREE.Group(); scene.add(world);
  const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, ry = 0, parent: THREE.Object3D = world) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
  };
  const plane = (w: number, d: number, mat: THREE.Material, x: number, y: number, z: number, ry = 0, rx = -Math.PI / 2, parent: THREE.Object3D = world) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; parent.add(m); return m;
  };

  /* materials */
  const sandstone = (rx: number, ry: number) => pbrMat("large_sandstone_blocks", rx, ry, { roughness: 0.95 });
  const concrete = (rx: number, ry: number) => pbrMat("brushed_concrete", rx, ry, { roughness: 0.9 });
  const oak = (rx: number, ry: number) => pbrMat("oak_veneer_01", rx, ry, { roughness: 0.62, color: 0xcbb59a });
  const darkWood = (rx: number, ry: number) => pbrMat("dark_wood", rx, ry, { roughness: 0.7 });
  const deckWood = pbrMat("stone_tiles_02", 10, 3.5, { roughness: 0.85, color: 0xb8ab94 });
  const timberMat = pbrMat("oak_veneer_01", 1, 2, { roughness: 0.72, color: 0x7d6f61 });
  const stoneTile = pbrMat("stone_tiles_02", 8, 5, { roughness: 0.85 });
  const marble = pbrMat("marble_01", 2, 1, { roughness: 0.28, metalness: 0.05, envMapIntensity: 1.1 });
  const bronze = new THREE.MeshStandardMaterial({ color: 0x6e5a40, metalness: 0.85, roughness: 0.38 });
  const blackMetal = new THREE.MeshStandardMaterial({ color: 0x1c1e20, metalness: 0.7, roughness: 0.45 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xcfe0e2, transparent: true, opacity: 0.16, roughness: 0.06, metalness: 0, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide });

  /* terrain */
  const terrainH = (x: number, z: number) => {
    let y = Math.sin(x * 0.045) * Math.cos(z * 0.05) * 1.4 + Math.sin(x * 0.13 + z * 0.09) * 0.35;
    const flat = Math.max(0, 1 - Math.max(Math.abs(x) - 19, Math.abs(z) - 17, 0) / 14);
    y *= 1 - flat;
    if (z > 19) y -= Math.min(3.2, (z - 19) * 0.09);
    if (z < -15) y += Math.min(17, (-z - 15) * 0.3) * (0.72 + 0.28 * Math.sin(x * 0.045 + 1.7)) + Math.max(0, -z - 15) * Math.max(0, Math.sin(x * 0.11)) * 0.06;
    const side = Math.max(0, Math.abs(x) - 34) * 0.05; y += Math.min(6, side);
    return y;
  };
  {
    const geo = new THREE.PlaneGeometry(280, 280, isMobile ? 72 : 110, isMobile ? 72 : 110);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, terrainH(pos.getX(i), pos.getZ(i)));
    geo.computeVertexNormals();
    const ground = new THREE.Mesh(geo, pbrMat("leafy_grass", 46, 46, { roughness: 1, color: 0xa9b294 }));
    ground.receiveShadow = true; world.add(ground);
  }
  /* The northern terrain itself rises into a forested hill backdrop
     (see terrainH) — softened by fog, planted with the fir GLBs below. */
  /* lake */
  const waterNor = waterNormalTexture(); waterNor.repeat.set(26, 10);
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(340, 170),
    new THREE.MeshPhysicalMaterial({ color: 0x2e5f63, roughness: 0.07, metalness: 0.05, normalMap: waterNor, normalScale: new THREE.Vector2(0.35, 0.35), envMapIntensity: 1.5, transparent: true, opacity: 0.97 }));
  lake.rotation.x = -Math.PI / 2; lake.position.set(0, -0.95, 105); lake.receiveShadow = true; world.add(lake);

  /* ================= HOUSE (Stillwater House) ================= */
  const house = new THREE.Group(); world.add(house);
  const H = 0.4; // plinth top
  // plinth + terrace deck
  box(27, H, 13.5, stoneTile, 0, H / 2, 0, 0, house);
  plane(27, 9.4, deckWood, 0, H + 0.02, 10.6, 0, -Math.PI / 2, house); // pool terrace deck (south)
  box(27.4, 0.5, 0.55, sandstone(8, 0.4), 0, 0.28, 15.35, 0, house); // terrace front fascia (footer stone, lake side)
  // ground floor shell: stone north/east/west, glass south
  box(24, 4.1, 0.5, sandstone(10, 1.6), 0, H + 2.05, -5.5, 0, house); // north
  box(0.5, 4.1, 11, sandstone(4, 1.6), -12, H + 2.05, 0, 0, house); // west
  box(0.5, 4.05, 5.2, sandstone(2, 1.6), 12, H + 2.05, -2.9, 0, house); // east north seg
  box(0.5, 4.05, 3.2, sandstone(1.4, 1.6), 12, H + 2.05, 3.9, 0, house); // east south seg (door between)
  // corner concrete columns + roof slab with dark-wood soffit
  for (const [cx, cz] of [[-11.8, 5.3], [11.8, 5.3], [-11.8, -5.3], [11.8, -5.3]] as const) box(0.55, 4.1, 0.55, concrete(1, 2), cx, H + 2.05, cz, 0, house);
  box(25.6, 0.38, 12.6, concrete(9, 4), 0, H + 4.32, 0, 0, house);
  plane(24, 11, darkWood(8, 4), 0, H + 4.12, 0, 0, Math.PI / 2, house); // interior ceiling liner (faces down)
  box(25.7, 0.16, 12.7, timberMat, 0, H + 4.08, 0, 0, house); // fascia band
  // upper volume (west wing, set back) + its roof
  box(13.5, 3.1, 0.5, sandstone(6, 1.2), -5.2, H + 4.5 + 1.55, -5.0, 0, house);
  box(0.5, 3.1, 6.2, sandstone(3, 1.2), -11.95, H + 4.5 + 1.55, -2.0, 0, house);
  box(0.5, 3.1, 6.2, sandstone(3, 1.2), 1.55, H + 4.5 + 1.55, -2.0, 0, house);
  box(14.6, 0.34, 7.4, concrete(6, 3), -5.2, H + 7.78, -2.0, 0, house);
  // upper south face: bedroom glass + timber slat screen (instanced)
  {
    const gl = plane(12.6, 2.5, new THREE.MeshStandardMaterial({ color: 0x24333a, roughness: 0.08, metalness: 0.4, envMapIntensity: 1.8 }), -5.2, H + 6.0, 1.05, 0, 0, house);
    gl.castShadow = false;
    const slatGeo = new THREE.BoxGeometry(0.09, 2.9, 0.05);
    const slats = new THREE.InstancedMesh(slatGeo, timberMat, 46);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < 46; i++) { m4.makeTranslation(-11.4 + i * 0.275, H + 6.05, 1.18); slats.setMatrixAt(i, m4); }
    slats.castShadow = true; house.add(slats);
    box(14.6, 0.14, 1.6, concrete(6, 1), -5.2, H + 4.62, 1.6, 0, house); // balcony slab
  }
  // chimney in sandstone above fireplace line
  box(1.1, 3.4, 1.1, sandstone(1, 1.4), 1.5, H + 5.4, -5.0, 0, house);
  // west slit windows (dark glass insets)
  for (const wz of [-3.4, 0.4, 3.8]) {
    const w = box(0.62, 2.6, 0.14, new THREE.MeshStandardMaterial({ color: 0x1e2b33, roughness: 0.08, metalness: 0.5, envMapIntensity: 2 }), -12.16, H + 2.1, wz, 0, house);
    w.rotation.y = Math.PI / 2;
  }
  // east entrance door (slides open for the exit) + canopy + sconces
  const eastDoorSlab = box(0.16, 2.7, 1.7, timberMat, 12.28, H + 1.35, 1.15, 0, house);
  box(1.8, 0.14, 3.2, concrete(2, 1), 12.9, H + 2.95, 1.15, 0, house);
  const sconceMat = new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffb45e, emissiveIntensity: 0.4 });
  box(0.12, 0.3, 0.34, sconceMat, 12.45, H + 2.1, 0.05, 0, house);
  box(0.12, 0.3, 0.34, sconceMat.clone(), 12.45, H + 2.1, 2.25, 0, house);

  /* south glass facade: slim bronze mullions, sliding centre panel */
  const glassGroup = new THREE.Group(); house.add(glassGroup);
  const facadeZ = 5.5, glassY = H + 2.0, glassH = 3.7;
  for (let i = 0; i <= 10; i++) box(0.09, glassH, 0.12, bronze, -12 + i * 2.4, glassY, facadeZ, 0, glassGroup);
  box(24.2, 0.12, 0.14, bronze, 0, H + 0.14, facadeZ, 0, glassGroup);
  box(24.2, 0.14, 0.14, bronze, 0, H + 3.95, facadeZ, 0, glassGroup);
  const glassPanels: THREE.Mesh[] = [];
  for (let i = 0; i < 10; i++) {
    if (i === 4 || i === 5) continue; // centre opening (door)
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2.3, glassH - 0.2), glassMat);
    p.position.set(-12 + i * 2.4 + 1.2, glassY, facadeZ); glassGroup.add(p); glassPanels.push(p);
  }
  const doorPanel = new THREE.Mesh(new THREE.PlaneGeometry(2.3, glassH - 0.2), glassMat);
  doorPanel.position.set(-1.2, glassY, facadeZ); glassGroup.add(doorPanel);
  const doorPanel2 = doorPanel.clone(); doorPanel2.position.x = 1.2; glassGroup.add(doorPanel2);
  // sheer curtains inside glass (waved planes)
  const curtainMat = new THREE.MeshStandardMaterial({ color: 0xf3ecdd, transparent: true, opacity: 0.34, roughness: 1, side: THREE.DoubleSide, depthWrite: false });
  for (const cx of [-9.5, 9.5]) {
    const g = new THREE.PlaneGeometry(4.2, 3.6, 24, 1); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 3.2) * 0.09);
    g.computeVertexNormals();
    const cm = new THREE.Mesh(g, curtainMat); cm.position.set(cx, glassY, facadeZ - 0.55); house.add(cm);
  }
  /* etched glass text (peak legibility at an oblique angle) */
  const etchMat = new THREE.MeshBasicMaterial({ map: glassEtchTexture(), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const etch = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 2.7), etchMat);
  etch.position.set(-1.1, glassY + 0.25, facadeZ + 0.06); house.add(etch);

  /* east exit is the sliding timber door slab above (eastDoorSlab) */

  /* interior floor, walls liners */
  plane(23.4, 10.6, oak(16, 7), 0, H + 0.03, 0, 0, -Math.PI / 2, house);
  plane(23.4, 4.1, concrete(8, 1.6), 0, H + 2.05, -5.22, 0, 0, house).rotation.y = 0; // north liner faces +z
  // timber slat interior feature wall (west)
  {
    const slats = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 4.0, 0.14), timberMat, 60);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < 60; i++) { m4.makeTranslation(-11.65, H + 2.0, -5 + i * 0.17); slats.setMatrixAt(i, m4); }
    house.add(slats);
  }
  // fireplace (north wall, x=1.5): sandstone surround, dark firebox, flame sprite
  box(3.2, 2.6, 0.5, sandstone(1.6, 1.2), 1.5, H + 1.3, -5.05, 0, house);
  box(1.7, 1.0, 0.56, new THREE.MeshStandardMaterial({ color: 0x14100c, roughness: 1 }), 1.5, H + 0.75, -5.02, 0, house);
  const flameTex = canvasTexture(256, 256, (c, w, h) => {
    c.save(); c.translate(w / 2, h * 0.78); c.scale(0.5, 1.45);
    const g = c.createRadialGradient(0, 0, 4, 0, 0, w * 0.4);
    g.addColorStop(0, "rgba(255,214,150,1)"); g.addColorStop(0.35, "rgba(255,145,60,0.7)"); g.addColorStop(1, "rgba(180,60,10,0)");
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, w * 0.4, 0, 7); c.fill(); c.restore();
  });
  const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  flame.scale.set(0.85, 1.15, 1); flame.position.set(1.5, H + 0.82, -4.72); house.add(flame);
  for (let i = 0; i < 3; i++) { const log = box(0.9, 0.13, 0.16, new THREE.MeshStandardMaterial({ color: 0x1d130b, roughness: 1 }), 1.5 + (i - 1) * 0.1, H + 0.28 + i * 0.07, -4.88, (i - 1) * 0.4, house); log.rotation.z = (i - 1) * 0.16; }

  /* kitchen island glimpse (marble) east of living */
  box(3.6, 0.95, 1.15, marble, 7.6, H + 0.48, 2.6, 0, house);
  box(3.8, 0.06, 1.35, marble, 7.6, H + 0.99, 2.6, 0, house);

  /* ================= IN-WORLD TEXT SURFACES ================= */
  const inWorld: THREE.Object3D[] = [];
  // 1 · anamorphic sky writing (opening axis only)
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTexture(), transparent: true, opacity: 0, depthWrite: false, fog: false });
  const skyText = new THREE.Mesh(new THREE.PlaneGeometry(120, 21), skyMat);
  skyText.position.set(0, 33, -72); world.add(skyText); inWorld.push(skyText);
  // 2 · engraved entrance stone wall (east approach)
  {
    // axis-aligned wall facing south (+Z, toward the approaching camera)
    box(9.5, 2.3, 0.65, sandstone(4, 1), 17.5, 1.55, 15.5, 0, world);
    const tex = engravedTexture("Aurelia", ["Private lakeside homes, quietly extraordinary.", "Est. 1998 — Lake Bled · Tuscany · Comporta"]);
    const eng = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 2.1),
      new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1 }));
    eng.position.set(17.5, 1.58, 15.5 + 0.34);
    world.add(eng);
    box(10.1, 0.5, 1.5, stoneTile, 17.5, 0.25, 15.5, 0, world);
  }
  // 3 · services reflected/written in the pool floor
  const poolFloorTex = poolFloorTexture();
  {
    const basin = new THREE.Mesh(new THREE.BoxGeometry(13.4, 0.7, 5.4),
      new THREE.MeshStandardMaterial({ color: 0xd8d2c2, roughness: 0.6 }));
    basin.position.set(0, 0.12, 11); basin.receiveShadow = true; world.add(basin);
    const pf = new THREE.Mesh(new THREE.PlaneGeometry(12.6, 4.7),
      new THREE.MeshStandardMaterial({ map: poolFloorTex, roughness: 0.35 }));
    pf.rotation.x = -Math.PI / 2; pf.position.set(0, 0.49, 11); world.add(pf);
    const coping = sandstone(6, 1);
    box(13.8, 0.22, 0.5, coping, 0, 0.56, 8.15, 0, world); box(13.8, 0.22, 0.5, coping, 0, 0.56, 13.85, 0, world);
    box(0.5, 0.22, 6.2, coping, -6.85, 0.56, 11, 0, world); box(0.5, 0.22, 6.2, coping, 6.85, 0.56, 11, 0, world);
  }
  const poolWaterNor = waterNormalTexture(); poolWaterNor.repeat.set(6, 3);
  const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(12.6, 4.7),
    new THREE.MeshPhysicalMaterial({ color: 0x3d8b8d, transparent: true, opacity: 0.45, roughness: 0.05, metalness: 0, normalMap: poolWaterNor, normalScale: new THREE.Vector2(0.22, 0.22), envMapIntensity: 1.7 }));
  poolWater.rotation.x = -Math.PI / 2; poolWater.position.set(0, 0.58, 11); world.add(poolWater);
  // 4 · floor inlay: the process, walked across
  {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 7.4),
      new THREE.MeshStandardMaterial({ map: floorInlayTexture(), transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -1 }));
    m.rotation.x = -Math.PI / 2; m.position.set(-0.6, H + 0.055, -0.9); m.receiveShadow = true; house.add(m);
    inWorld.push(m);
  }
  // 5 · testimonials as framed artwork (north wall)
  const artTexs = [
    artworkTexture("“They found us a house\nwe had not yet imagined\nliving in.”", "M. KOVAC — STILLWATER HOUSE, SOLD 2025"),
    artworkTexture("“Every number honest.\nEvery promise kept,\nto the week.”", "THE ALLEGRA FAMILY — SETTLED 2024"),
  ];
  artTexs.forEach((tex, i) => {
    const x = i === 0 ? -3.2 : 6.4;
    box(2.5, 1.95, 0.09, timberMat, x, H + 2.25, -5.14, 0, house);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.75), new THREE.MeshStandardMaterial({ map: tex, color: 0xcbbfa4, roughness: 0.4, envMapIntensity: 0.5 }));
    p.position.set(x, H + 2.25, -5.08); house.add(p);
  });
  // 6 · sunlight projection across floor & fireplace wall
  const projMat = new THREE.MeshBasicMaterial({ map: projectionTexture(), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const proj = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.7), projMat);
  proj.rotation.x = -Math.PI / 2; proj.rotation.z = 0.5; proj.position.set(-4.5, H + 0.07, -2.9); house.add(proj);
  // 7 · footer engraved in the terrace stone fascia (faces the lake)
  {
    const tex = footerStoneTexture();
    const f = new THREE.Mesh(new THREE.PlaneGeometry(24, 0.62),
      new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1 }));
    f.position.set(0, 0.31, 15.66); world.add(f); inWorld.push(f);
  }

  /* ================= LANDSCAPE: GLB VEGETATION & ROCKS ================= */
  const cache = new Map<string, THREE.Object3D>();
  const put = (obj: THREE.Object3D, x: number, y: number, z: number, ry: number, s = 1) => { obj.position.set(x, y, z); obj.rotation.y = ry; obj.scale.multiplyScalar(s); world.add(obj); return obj; };
  try {
    pm(0.35);
    const fir = await clonePlaced("fir_sapling", 7.5, cache);
    const treeSpots: [number, number, number][] = [];
    for (let i = 0; i < 26; i++) treeSpots.push([-58 + rand() * 116, -17 - rand() * 42, 1.0 + rand() * 1.1]);
    for (let i = 0; i < 8; i++) treeSpots.push([(-1) ** i * (21 + rand() * 16), -10 + rand() * 24, 0.9 + rand() * 0.8]);
    treeSpots.push([-16, 21.5, 0.85], [25, 27, 0.8], [-24, 8, 1.0]);
    for (const [x, z, s] of treeSpots) put(fir.clone(true), x, terrainH(x, z), z, rand() * 6.28, s);
    pm(0.55);
    const shrub2 = await clonePlaced("shrub_02", 1.1, cache);
    const shrub3 = await clonePlaced("shrub_03", 0.95, cache);
    const shrubSpots: [number, number][] = [[-13.5, -4], [-13.5, 3], [13.6, -3], [13.8, 5.2], [-8, -7.2], [0, -7.4], [8, -7.2], [-14.5, 9], [15, 10], [-6, 17.5], [7, 17.8], [15.8, 13.2]];
    shrubSpots.forEach(([x, z], i) => put((i % 2 ? shrub2 : shrub3).clone(true), x, (Math.abs(x) < 14 && z > -8 && z < 16) ? 0.4 : terrainH(x, z), z, rand() * 6.28, 0.8 + rand() * 0.5));
    const fern = await clonePlaced("fern_02", 0.55, cache);
    for (let i = 0; i < 12; i++) { const x = -14 + rand() * 30, z = 16 + rand() * 7; put(fern.clone(true), x, terrainH(x, z) + 0.05, z, rand() * 6.28, 0.8 + rand() * 0.6); }
    const grass = await clonePlaced("grass_medium_02", 0.5, cache);
    for (let i = 0; i < 46; i++) { const x = -22 + rand() * 44, z = 15 + rand() * 11; if (Math.abs(x) < 8 && z < 15.5) continue; put(grass.clone(true), x, terrainH(x, z), z, rand() * 6.28, 0.7 + rand() * 0.8); }
    const boulder = await clonePlaced("boulder_01", 2.2, cache);
    const boulder2 = await clonePlaced("namaqualand_boulder_02", 1.8, cache);
    [[-9, 24.5, 1.3], [-4, 26, 0.9], [6, 25, 1.5], [12, 24, 1], [23, 20, 0.9], [-17, 18, 1.2]].forEach(([x, z, s], i) =>
      put((i % 2 ? boulder : boulder2).clone(true), x, terrainH(x, z) - 0.25, z, rand() * 6.28, s));
    pm(0.72);
  } catch (e) { console.warn("vegetation load failed", e); }

  /* gravel path: gate -> east door -> terrace */
  {
    const pathMat = stoneTile;
    const pts: [number, number][] = [[24, 20], [21, 17.5], [18.5, 14.5], [15.5, 11], [13.8, 7.5], [13.4, 4], [13.4, 1.6]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, z1] = pts[i], [x2, z2] = pts[i + 1];
      const len = Math.hypot(x2 - x1, z2 - z1), ang = Math.atan2(x2 - x1, z2 - z1);
      const segMesh = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.09, len + 0.4), pathMat);
      segMesh.position.set((x1 + x2) / 2, 0.36, (z1 + z2) / 2); segMesh.rotation.y = ang; segMesh.receiveShadow = true; world.add(segMesh);
    }
    // timber gate slats at path head
    const gate = new THREE.Group(); gate.position.set(24.5, 0, 20.5); gate.rotation.y = -0.7; world.add(gate);
    for (let i = 0; i < 9; i++) box(0.1, 1.9, 0.06, timberMat, -1.2 + i * 0.3, 1.35, 0, 0, gate);
    box(2.9, 0.12, 0.1, blackMetal, 0, 2.15, -0.06, 0, gate);
  }

  /* ================= INTERIOR: GLB FURNITURE ================= */
  try {
    const sofa = await clonePlaced("Sofa_01", 1.05, cache);
    sofa.position.set(2.7, H + 0.02, 1.4); sofa.rotation.y = Math.PI; house.add(sofa);
    const arm = await clonePlaced("ArmChair_01", 1.0, cache);
    const armL = arm.clone(true); armL.position.set(0.5, H + 0.02, -1.1); armL.rotation.y = Math.PI / 2.4; house.add(armL);
    const armR = arm.clone(true); armR.position.set(4.9, H + 0.02, -1.1); armR.rotation.y = -Math.PI / 2.4; house.add(armR);
    const coffee = await clonePlaced("coffee_table_round_01", 0.42, cache);
    coffee.position.set(2.7, H + 0.02, -0.9); house.add(coffee);
    // book on coffee table (Aurelia annual, canvas cover)
    const book = box(0.52, 0.045, 0.38, new THREE.MeshStandardMaterial({ map: bookTexture(), roughness: 0.6 }), 2.45, H + 0.47, -0.75, 0.4, house);
    book.castShadow = true;
    // rug under living group (shifted east so the floor inlay stays clear)
    plane(4.6, 3.8, new THREE.MeshStandardMaterial({ color: 0x8a7a63, roughness: 1 }), 2.8, H + 0.045, -0.3, 0, -Math.PI / 2, house);
    // dining (west): table + 4 chairs + pendant
    const table = await clonePlaced("WoodenTable_01", 0.78, cache);
    table.position.set(-7.4, H + 0.02, 0.6); table.rotation.y = 0.12; house.add(table);
    const dchair = await clonePlaced("dining_chair_02", 0.92, cache);
    [[-7.4, -0.55, 0], [-7.4, 1.75, Math.PI], [-8.55, 0.6, Math.PI / 2], [-6.25, 0.6, -Math.PI / 2]].forEach(([x, z, r]) => {
      const ch = dchair.clone(true); ch.position.set(x, H + 0.02, z); ch.rotation.y = r; house.add(ch);
    });
    const pendant = await clonePlaced("modern_ceiling_lamp_01", 0.85, cache);
    pendant.position.set(-7.4, H + 2.7, 0.6); house.add(pendant);
    const anth = await clonePlaced("anthurium_botany_01", 0.5, cache);
    anth.position.set(-7.4, H + 0.8, 0.6); house.add(anth);
    // desk nook (east): table, screen with contact, desk lamp, chair, plant
    const desk = table.clone(true); desk.position.set(9.6, H + 0.02, -2.2); desk.rotation.y = -0.35; house.add(desk);
    box(1.15, 0.72, 0.05, blackMetal, 9.45, H + 1.2, -2.55, -0.5, house);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.64),
      new THREE.MeshStandardMaterial({ map: screenTexture(), emissive: 0xffffff, emissiveMap: screenTexture(), emissiveIntensity: 0.55, roughness: 0.4 }));
    scr.position.set(9.45 + Math.sin(-0.5) * 0.04, H + 1.2, -2.55 + Math.cos(-0.5) * 0.04); scr.rotation.y = -0.5; house.add(scr);
    const dlamp = await clonePlaced("desk_lamp_arm_01", 0.55, cache);
    dlamp.position.set(10.35, H + 0.8, -1.75); house.add(dlamp);
    const dskChair = arm.clone(true); dskChair.position.set(9.1, H + 0.02, -1.3); dskChair.rotation.y = 2.6; house.add(dskChair);
    const cal = await clonePlaced("calathea_orbifolia_01", 0.85, cache);
    cal.position.set(11.2, H + 0.02, -3.6); house.add(cal);
    // console on north wall + outdoor armchairs by the pool
    const console_ = await clonePlaced("ClassicConsole_01", 0.9, cache);
    console_.position.set(-8.6, H + 0.02, -4.75); console_.rotation.y = Math.PI; house.add(console_);
    const outL = arm.clone(true); outL.position.set(-9.5, H + 0.05, 9.2); outL.rotation.y = 2.7; house.add(outL);
    const outR = arm.clone(true); outR.position.set(-7.8, H + 0.05, 9.6); outR.rotation.y = 3.4; house.add(outR);
    pm(0.9);
  } catch (e) { console.warn("furniture load failed", e); }

  /* subtle drifting mist cards over the lake (canvas sprite, very low opacity) */
  const mistTex = canvasTexture(512, 128, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.5, "rgba(255,255,255,0.55)"); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  const mists: THREE.Sprite[] = [];
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mistTex, transparent: true, opacity: 0.05 + i * 0.008, depthWrite: false }));
    s.scale.set(46 + i * 9, 5.5, 1); s.position.set(-30 + i * 15, 1.2 + i * 0.35, 42 + i * 16); world.add(s); mists.push(s);
  }

  /* ================= CAMERA CHOREOGRAPHY ================= */
  // [t, pos, target] — duplicated near-identical keys create eased holds to read in-world text.
  const KEYS: [number, [number, number, number], [number, number, number]][] = [
    [0.00, [0, 5.4, 70], [0, 3.6, 0]],
    [0.10, [1.5, 2.4, 56], [0, 2.8, 6]],
    [0.17, [2.5, 2.7, 31], [0, 1.0, 11]],          // hold-ish: pool floor services read through water
    [0.25, [7.5, 2.3, 24], [2, 1.0, 11.5]],
    [0.31, [13.5, 1.9, 28], [17.4, 1.5, 15.4]],    // engraved stone wall (about), south face
    [0.38, [15, 1.85, 24.5], [17.4, 1.5, 15.4]],   // hold to read
    [0.45, [10, 1.8, 13.5], [6, 1.7, 7]],
    [0.51, [4.5, 1.7, 9.5], [0, 1.8, 5.4]],        // etched glass listings peak
    [0.565, [2.2, 1.68, 7], [0.5, 1.55, 2]],
    [0.60, [0.4, 1.66, 3.4], [0.2, 1.1, -2]],      // through the glass, floor inlay ahead
    [0.655, [0.3, 1.7, 2.3], [-0.5, 0.5, -2.8]],   // hold: process inlaid in oak floor, all four steps receding
    [0.71, [2.2, 1.62, -1.8], [1.2, 1.5, -5.1]],   // fireplace + sun projection
    [0.765, [3.4, 1.62, -2.6], [-3.2, 2.4, -5.1]], // testimonial artworks (turn west)
    [0.815, [4.5, 1.62, -2.2], [9.4, 1.7, -2.4]],  // turn east: desk screen (contact)
    [0.855, [8.6, 1.65, -0.9], [11.5, 1.7, 1.1]],  // toward east exit
    [0.885, [13.8, 2.0, 5.5], [10, 1.8, 5]],       // out onto the terrace
    [0.935, [10, 3.0, 26], [0, 2.2, 8]],           // pull back over the shore
    [1.00, [0, 4.4, 46], [0, 2.1, 9]],             // final dusk wide: terrace footer engraving
  ];
  const posPts = KEYS.map((k) => new THREE.Vector3(...k[1]));
  const tgtPts = KEYS.map((k) => new THREE.Vector3(...k[2]));
  // Time-aware Catmull-Rom sampling (Curve3.getPoint distributes by index, not by key time).
  const sampleKeys = (t: number, pts: THREE.Vector3[], out: THREE.Vector3) => {
    let i = 0;
    while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
    const [t0, t1] = [KEYS[i][0], KEYS[i + 1][0]];
    const local = Math.min(1, Math.max(0, (t - t0) / Math.max(0.0001, t1 - t0)));
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cr = (a: number, b: number, c: number, d: number, s: number) =>
      0.5 * (2 * b + (-a + c) * s + (2 * a - 5 * b + 4 * c - d) * s * s + (-a + 3 * b - 3 * c + d) * s * s * s);
    // Blend spline with a smoothstepped linear path: full Catmull-Rom overshoots
    // into furniture/walls at the sharp interior turns.
    const s = local * local * (3 - 2 * local);
    out.set(
      lerp(lerp(p1.x, p2.x, s), cr(p0.x, p1.x, p2.x, p3.x, local), 0.45),
      lerp(lerp(p1.y, p2.y, s), cr(p0.y, p1.y, p2.y, p3.y, local), 0.45),
      lerp(lerp(p1.z, p2.z, s), cr(p0.z, p1.z, p2.z, p3.z, local), 0.45),
    );
    return out;
  };
  // Map scroll t -> curve u with dwell zones (slow near every reading point).
  const dwell = (t: number) => {
    // Compress speed only inside the active dwell zone (past zones must not pull t back).
    const zones: [number, number][] = [[0.17, 0.25], [0.31, 0.38], [0.51, 0.565], [0.6, 0.655], [0.765, 0.815]];
    for (const [a, b] of zones) {
      if (t >= a - 0.02 && t <= b + 0.02) {
        const mid = (a + b) / 2;
        return clamp01(lerp(t, mid + (t - mid) * 0.35, 0.85));
      }
    }
    return clamp01(t);
  };

  const sunColA = new THREE.Color(0xffd9a8), sunColB = new THREE.Color(0xff9e5e), duskFog = new THREE.Color(0x33404f), dawnFog = new THREE.Color(0xcfd6c8);
  const hemiSkyA = new THREE.Color(0xbfd4e6), hemiSkyB = new THREE.Color(0x5d6f8e);
  const tmpP = new THREE.Vector3(), tmpT = new THREE.Vector3();
  let elapsed = 0;

  function update(t: number, px: number, py: number, dt: number) {
    elapsed += dt;
    const u = dwell(t);
    sampleKeys(clamp01(u), posPts, tmpP); sampleKeys(clamp01(u), tgtPts, tmpT);
    if (t > 0.54 && t < 0.88) { // hard interior safety box (no wall/furniture clipping)
      tmpP.x = Math.min(11.1, Math.max(-11.1, tmpP.x));
      tmpP.z = Math.min(5.1, Math.max(-4.3, tmpP.z));
      tmpP.y = Math.min(2.4, Math.max(1.15, tmpP.y));
    }
    const pointerAmt = (1 - seg(t, 0.12, 0.3)) * 0.55;
    camera.position.copy(tmpP);
    camera.position.x += px * pointerAmt; camera.position.y += py * pointerAmt * 0.4;
    tmpT.x += px * pointerAmt * 1.6; tmpT.y += -py * pointerAmt * 0.8;
    camera.lookAt(tmpT);

    // time of day: golden morning -> dusk
    const dusk = seg(t, 0.35, 1.0);
    const elev = lerp(0.5, 0.07, dusk) + Math.sin(elapsed * 0.01) * 0.002;
    const azim = lerp(0.9, 2.5, dusk);
    sun.position.set(Math.cos(azim) * Math.cos(elev) * 120, Math.sin(elev) * 120 + 6, Math.sin(azim) * Math.cos(elev) * 120);
    sun.color.copy(sunColA).lerp(sunColB, dusk); sun.intensity = lerp(3.1, 1.15, dusk);
    hemi.color.copy(hemiSkyA).lerp(hemiSkyB, dusk); hemi.intensity = lerp(0.55, 0.34, dusk);
    (scene as THREE.Scene).fog!.color.copy(dawnFog).lerp(duskFog, dusk);
    const env = scene as unknown as { environmentIntensity?: number; backgroundIntensity?: number };
    env.environmentIntensity = lerp(1.0, 0.42, dusk); env.backgroundIntensity = lerp(0.95, 0.5, dusk);
    renderer.toneMappingExposure = lerp(1.12, 0.98, dusk);
    fireLight.intensity = seg(t, 0.52, 0.72) * (2.1 + Math.sin(elapsed * 9) * 0.25 + Math.sin(elapsed * 23) * 0.15);
    lampLight.intensity = seg(t, 0.6, 0.85) * 14;
    deskLight.intensity = seg(t, 0.7, 0.85) * 5;
    poolLight.intensity = seg(t, 0.8, 1.0) * 20;
    flame.material.opacity = seg(t, 0.52, 0.66) * 0.55;
    flame.scale.set(0.85 + Math.sin(elapsed * 11) * 0.05, 1.15 + Math.sin(elapsed * 13.7) * 0.1, 1);
    sconceMat.emissiveIntensity = 0.4 + dusk * 2.2;

    // in-world text choreography (each reveal is a different mechanism)
    skyMat.opacity = seg(t, -0.05, 0.04) * (1 - seg(t, 0.09, 0.17)) * 0.92;
    skyText.position.x = lerp(-6, 10, seg(t, 0, 0.2)); // anamorph breaks as camera leaves axis
    etchMat.opacity = (() => {
      const camDir = new THREE.Vector3(); camera.getWorldDirection(camDir);
      const oblique = Math.min(1, Math.abs(camDir.x) * 1.6); // strengthens as the camera rakes along the glass
      const window_ = seg(t, 0.42, 0.5) * (1 - seg(t, 0.56, 0.62));
      return window_ * (0.45 + 0.55 * oblique) * 0.95;
    })();
    projMat.opacity = seg(t, 0.58, 0.68) * (1 - seg(t, 0.8, 0.9)) * (0.35 + 0.4 * Math.sin(elapsed * 0.4) ** 2) * (1 - dusk * 0.4);
    doorPanel.position.x = -1.2 - seg(t, 0.5, 0.575) * 2.1;
    doorPanel2.position.x = 1.2 + seg(t, 0.5, 0.575) * 2.1;
    eastDoorSlab.position.z = 1.15 - seg(t, 0.845, 0.875) * 2.0;
    waterNor.offset.x = elapsed * 0.006; waterNor.offset.y = Math.sin(elapsed * 0.05) * 0.02;
    poolWaterNor.offset.x = elapsed * 0.01;
    mists.forEach((m, i) => { m.position.x += Math.sin(elapsed * 0.05 + i * 2) * dt * 0.15; });
  }

  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.fov = camera.aspect < 1 ? 60 : 46;
    skyText.scale.x = Math.min(1, camera.aspect / 1.15); // keep the sky word inside portrait frames
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  }
  resize();
  addEventListener("resize", resize);
  pm(1);
  update(0, 0, 0, 0);
  renderer.render(scene, camera);

  return {
    update: (t, px, py, dt) => { update(t, px, py, dt); renderer.render(scene, camera); },
    dispose: () => {
      removeEventListener("resize", resize);
      scene.traverse((o) => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); });
      renderer.dispose();
    },
  };
}
