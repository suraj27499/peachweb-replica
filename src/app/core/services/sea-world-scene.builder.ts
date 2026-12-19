import * as THREE from 'three';
import { PEACHWEB_CONFIG } from '../config/peachweb-site.config';
import {
  BUBBLE_FRAG,
  BUBBLE_VERT,
  CAUSTICS_BG_FRAG,
  CAUSTICS_BG_VERT,
  JELLYFISH_FRAG,
  JELLYFISH_VERT,
  PLANKTON_FRAG,
  PLANKTON_VERT,
} from '../shaders/shaders';

/** Procedural orange-white fish mascot; the engine drives it along scroll. */
export interface FishMascot {
  group: THREE.Group;
  /** Tail pivot at the body's rear — wagged by the engine. */
  tail: THREE.Group;
  /** Pectoral fin pivots, flapped by the engine. */
  fins: THREE.Group[];
  /** Every fish material with its resting opacity (foreground fade). */
  materials: Array<{ material: THREE.Material; baseOpacity: number }>;
  /** Soft orange halo that fakes foreground blur on the close pass. */
  haloMaterial: THREE.SpriteMaterial;
}

export interface SeaWorld {
  group: THREE.Group;
  jellyfish: THREE.Group[];
  fish: FishMascot;
  crystalCluster: THREE.Group;
  artifacts: THREE.Object3D[];
  /** Shared uniforms updated by the engine each frame. */
  uniforms: {
    time: { value: number };
    scrollVelocity: { value: number };
    glow: { value: number };
    hoverPulse: { value: number };
    bgTop: { value: THREE.Color };
    bgBottom: { value: THREE.Color };
    caustics: { value: number };
    /** God-ray strength: 1 in the hero, fading as the camera descends. */
    godRays: { value: number };
    pixelRatio: { value: number };
    /** 1 when rendering direct (no composer): shaders sRGB-encode. */
    outputEncode: { value: number };
  };
  update: (time: number, delta: number) => void;
}

/**
 * Per-jellyfish palettes from the original scene: a large translucent
 * pink/peach hero (warm crown, orange-pink tentacles), a purple companion,
 * a dim cyan companion, and a pink-violet jelly down by the footer reef.
 * Config palette values are blended in only lightly so the identity holds
 * regardless of config hexes.
 */
interface JellyPalette {
  core: THREE.Vector3;
  rim: THREE.Vector3;
  accent: THREE.Vector3;
  warm: THREE.Vector3;
  tentacle: THREE.Vector3;
  accentStrength: number;
  warmth: number;
  coreMesh: THREE.Color;
  heart: THREE.Color;
}

const HERO_PALETTE: JellyPalette = {
  core: new THREE.Vector3(0.4, 0.09, 0.52),
  rim: new THREE.Vector3(1.0, 0.3, 0.6),
  accent: new THREE.Vector3(0.0, 0.8, 0.95),
  warm: new THREE.Vector3(1.0, 0.56, 0.38), // peach crown
  tentacle: new THREE.Vector3(1.0, 0.4, 0.26), // orange-pink tips
  accentStrength: 0.32, // only a whisper of cyan in the skirt
  warmth: 1,
  coreMesh: new THREE.Color(0.92, 0.34, 0.52),
  heart: new THREE.Color(1.0, 0.62, 0.4),
};

const PURPLE_PALETTE: JellyPalette = {
  core: new THREE.Vector3(0.2, 0.06, 0.58),
  rim: new THREE.Vector3(0.62, 0.24, 1.0),
  accent: new THREE.Vector3(0.35, 0.5, 1.0),
  warm: new THREE.Vector3(0.62, 0.24, 1.0),
  tentacle: new THREE.Vector3(0.85, 0.25, 0.95),
  accentStrength: 0.55,
  warmth: 0,
  coreMesh: new THREE.Color(0.45, 0.2, 0.9),
  heart: new THREE.Color(0.7, 0.4, 1.0),
};

const CYAN_PALETTE: JellyPalette = {
  core: new THREE.Vector3(0.02, 0.28, 0.55),
  rim: new THREE.Vector3(0.1, 0.75, 0.95),
  accent: new THREE.Vector3(0.0, 0.94, 1.0), // #00f0ff
  warm: new THREE.Vector3(0.1, 0.75, 0.95),
  tentacle: new THREE.Vector3(0.05, 0.85, 0.8),
  accentStrength: 1,
  warmth: 0,
  coreMesh: new THREE.Color(0.1, 0.6, 0.85),
  heart: new THREE.Color(0.4, 0.95, 1.0),
};

const DEEP_PALETTE: JellyPalette = {
  core: new THREE.Vector3(0.3, 0.08, 0.6),
  rim: new THREE.Vector3(1.0, 0.28, 0.78),
  accent: new THREE.Vector3(0.0, 0.94, 1.0),
  warm: new THREE.Vector3(1.0, 0.45, 0.65),
  tentacle: new THREE.Vector3(0.95, 0.35, 0.75),
  accentStrength: 0.6,
  warmth: 0.45,
  coreMesh: new THREE.Color(0.85, 0.22, 0.72),
  heart: new THREE.Color(0.25, 0.75, 0.85),
};

function jellyfishMaterial(
  uniforms: SeaWorld['uniforms'],
  opacity: number,
  palette: JellyPalette,
  edgeFade = 0,
): THREE.ShaderMaterial {
  const p = PEACHWEB_CONFIG.palette;
  const blend = (target: THREE.Vector3, rgb: [number, number, number]): THREE.Vector3 =>
    target.clone().lerp(new THREE.Vector3(...rgb), 0.12);
  return new THREE.ShaderMaterial({
    vertexShader: JELLYFISH_VERT,
    fragmentShader: JELLYFISH_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: uniforms.time,
      uScrollVelocity: uniforms.scrollVelocity,
      uHoverPulse: uniforms.hoverPulse,
      uGlowIntensity: uniforms.glow,
      uCoreColor: { value: blend(palette.core, p.coreRgb) },
      uRimColor: { value: blend(palette.rim, p.rimRgb) },
      uCyanAccent: { value: blend(palette.accent, p.cyanRgb) },
      uWarmColor: { value: palette.warm.clone() },
      uTentacleColor: { value: palette.tentacle.clone() },
      uAccentStrength: { value: palette.accentStrength },
      uWarmth: { value: palette.warmth },
      uOpacity: { value: opacity },
      uEdgeFade: { value: edgeFade },
      uOutputEncode: uniforms.outputEncode,
    },
  });
}

function buildJellyfish(
  uniforms: SeaWorld['uniforms'],
  scale: number,
  opacity: number,
  palette: JellyPalette,
  isMobile: boolean,
): THREE.Group {
  const jelly = new THREE.Group();
  const material = jellyfishMaterial(uniforms, opacity, palette);

  // Bell: hemisphere dome, slightly flattened.
  const bellGeo = new THREE.SphereGeometry(
    1, isMobile ? 32 : 48, isMobile ? 22 : 32, 0, Math.PI * 2, 0, Math.PI * 0.62,
  );
  const bell = new THREE.Mesh(bellGeo, material);
  bell.scale.set(1, 0.82, 1);
  jelly.add(bell);

  // Inner glowing core in the palette's hue with a small bright heart.
  // Colours stay below 1.0 — additive stacking with the double-sided bell
  // already sums past the bloom threshold at the highlights, and hotter
  // values clip the whole bell to white.
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 24, 18),
    new THREE.MeshBasicMaterial({
      color: palette.coreMesh,
      transparent: true,
      opacity: 0.28 * opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  core.position.y = 0.18;
  jelly.add(core);
  const heart = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 18, 14),
    new THREE.MeshBasicMaterial({
      color: palette.heart,
      transparent: true,
      opacity: 0.09 * opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  heart.position.y = 0.26;
  jelly.add(heart);

  // Tentacles: many thin wavy tubes hanging from the bell rim (halved on
  // mobile — the shader gradient carries the colour either way).
  const tentacleCount = isMobile ? 14 : 24;
  for (let i = 0; i < tentacleCount; i++) {
    const angle = (i / tentacleCount) * Math.PI * 2;
    const radius = 0.5 + (i % 4) * 0.13;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const length = 1.6 + ((i * 37) % 10) / 7.5;
    const points: THREE.Vector3[] = [];
    for (let s = 0; s <= 5; s++) {
      const t = s / 5;
      points.push(
        new THREE.Vector3(
          x + Math.sin(t * 5 + i) * 0.16 * t,
          0.05 - t * length,
          z + Math.cos(t * 4 + i * 1.3) * 0.16 * t,
        ),
      );
    }
    const curve = new THREE.CatmullRomCurve3(points);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 28, 0.012, 5, false),
      material,
    );
    jelly.add(tube);
  }

  // Oral arms: narrow, tapered, shader-edge-faded ribbons in the centre —
  // no visible rectangles.
  const ribbonMaterial = jellyfishMaterial(uniforms, opacity * 0.55, palette, 1);
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2 + 0.4;
    const geo = new THREE.PlaneGeometry(0.2, 1.65, 1, 16);
    const pos = geo.attributes['position'] as THREE.BufferAttribute;
    for (let v = 0; v < pos.count; v++) {
      const t = pos.getY(v) / 1.65 + 0.5; // 1 at crown, 0 at tip
      pos.setX(v, pos.getX(v) * (0.1 + 0.9 * t * t)); // taper to a point
      pos.setZ(v, Math.sin(t * Math.PI) * 0.09); // gentle belly curve
    }
    geo.computeVertexNormals();
    const ribbon = new THREE.Mesh(geo, ribbonMaterial);
    ribbon.position.set(Math.cos(angle) * 0.2, -0.78, Math.sin(angle) * 0.2);
    ribbon.rotation.y = -angle;
    jelly.add(ribbon);
  }

  jelly.scale.setScalar(scale);
  return jelly;
}

function buildPlankton(
  uniforms: SeaWorld['uniforms'],
  count: number,
): THREE.Points {
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const phases = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 18;
    positions[i * 3 + 1] = 3 - Math.random() * 13;
    positions[i * 3 + 2] = -4 + Math.random() * 6;
    scales[i] = 0.35 + Math.random() * 0.95;
    phases[i] = Math.random() * Math.PI * 2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  const mat = new THREE.ShaderMaterial({
    vertexShader: PLANKTON_VERT,
    fragmentShader: PLANKTON_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: uniforms.time,
      uPixelRatio: uniforms.pixelRatio,
      uColor: { value: new THREE.Color(0.93, 0.97, 1.0) }, // white plankton specks
      uOutputEncode: uniforms.outputEncode,
    },
  });
  return new THREE.Points(geo, mat);
}

function buildBubbles(
  uniforms: SeaWorld['uniforms'],
  count: number,
): THREE.Points {
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const phases = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 13;
    positions[i * 3 + 1] = 3.5 - Math.random() * 14; // shader wraps the rise
    positions[i * 3 + 2] = -3.5 + Math.random() * 5;
    scales[i] = 0.35 + Math.random() * 0.9;
    phases[i] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  const mat = new THREE.ShaderMaterial({
    vertexShader: BUBBLE_VERT,
    fragmentShader: BUBBLE_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: uniforms.time,
      uPixelRatio: uniforms.pixelRatio,
      uOutputEncode: uniforms.outputEncode,
    },
  });
  return new THREE.Points(geo, mat);
}

/**
 * Low-poly orange-white fish mascot, built facing +X: lathe body flattened
 * side-to-side, white belly + stripes, forked tail on a wag pivot, dorsal
 * and pectoral fins, bead eyes. All materials are transparent so the engine
 * can fade the fish on its large blurred foreground pass.
 */
function buildFish(): FishMascot {
  const group = new THREE.Group();
  const materials: FishMascot['materials'] = [];
  const track = <T extends THREE.Material>(material: T, baseOpacity: number): T => {
    material.transparent = true;
    material.opacity = baseOpacity;
    materials.push({ material, baseOpacity });
    return material;
  };
  const orange = track(
    new THREE.MeshStandardMaterial({
      color: 0xff7a2f, emissive: 0x8a3405, emissiveIntensity: 0.45, roughness: 0.5,
    }),
    1,
  );
  const finOrange = track(
    new THREE.MeshStandardMaterial({
      color: 0xff8c42, emissive: 0x8a3405, emissiveIntensity: 0.4, roughness: 0.6,
      side: THREE.DoubleSide,
    }),
    0.88,
  );
  const white = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff6ec, emissive: 0x665544, emissiveIntensity: 0.22, roughness: 0.55,
    }),
    1,
  );
  const eyeBlack = track(
    new THREE.MeshStandardMaterial({ color: 0x14101e, roughness: 0.3 }),
    1,
  );

  // Body: lathe profile (tail tip -> nose), rotated so +Y becomes +X.
  const profile: Array<[number, number]> = [
    [0.02, -0.55], [0.1, -0.42], [0.2, -0.22], [0.27, 0],
    [0.28, 0.18], [0.22, 0.38], [0.12, 0.52], [0.001, 0.58],
  ];
  const bodyGeo = new THREE.LatheGeometry(
    profile.map(([r, y]) => new THREE.Vector2(r, y)), 20,
  );
  bodyGeo.rotateZ(-Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, orange);
  body.scale.set(1, 1, 0.55); // flatten side-to-side
  group.add(body);

  // White belly peeking below the orange body.
  const belly = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), white);
  belly.scale.set(0.42, 0.2, 0.16);
  belly.position.set(0.02, -0.13, 0);
  group.add(belly);

  // White clownfish stripes wrapping the body.
  const stripe = (x: number, radius: number, tube: number): void => {
    const geo = new THREE.TorusGeometry(radius, tube, 10, 24);
    geo.rotateY(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, white);
    mesh.scale.set(1, 1, 0.58);
    mesh.position.x = x;
    group.add(mesh);
  };
  stripe(0.16, 0.265, 0.055);
  stripe(-0.28, 0.195, 0.035);

  // Forked tail on a pivot at the body's rear (engine wags rotation.y).
  const tail = new THREE.Group();
  tail.position.set(-0.52, 0, 0);
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0.06);
  tailShape.quadraticCurveTo(-0.2, 0.2, -0.37, 0.33);
  tailShape.quadraticCurveTo(-0.29, 0.1, -0.3, 0);
  tailShape.quadraticCurveTo(-0.29, -0.1, -0.37, -0.33);
  tailShape.quadraticCurveTo(-0.2, -0.2, 0, -0.06);
  tailShape.closePath();
  tail.add(new THREE.Mesh(new THREE.ShapeGeometry(tailShape), finOrange));
  group.add(tail);

  // Dorsal fin.
  const dorsalShape = new THREE.Shape();
  dorsalShape.moveTo(-0.26, 0.2);
  dorsalShape.quadraticCurveTo(-0.02, 0.44, 0.2, 0.26);
  dorsalShape.quadraticCurveTo(-0.02, 0.2, -0.26, 0.2);
  group.add(new THREE.Mesh(new THREE.ShapeGeometry(dorsalShape), finOrange));

  // Pectoral fins on pivots (engine flaps rotation.x).
  const fins: THREE.Group[] = [];
  for (const side of [1, -1]) {
    const pivot = new THREE.Group();
    pivot.position.set(0.18, -0.08, side * 0.13);
    const fin = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), finOrange);
    fin.scale.set(0.16, 0.07, 0.025);
    fin.position.set(-0.08, -0.03, side * 0.09);
    fin.rotation.y = side * 0.5;
    pivot.add(fin);
    group.add(pivot);
    fins.push(pivot);
  }

  // Bead eyes with a white glint, both sides.
  for (const side of [1, -1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), eyeBlack);
    eye.position.set(0.38, 0.09, side * 0.125);
    group.add(eye);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), white);
    glint.position.set(0.405, 0.12, side * 0.16);
    group.add(glint);
  }

  // Soft halo sprite — opacity raised only on the foreground pass to fake
  // out-of-focus blur. Procedural radial-gradient canvas, no assets.
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(255,160,95,0.85)');
    gradient.addColorStop(0.45, 'rgba(255,120,70,0.35)');
    gradient.addColorStop(1, 'rgba(255,110,60,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
  }
  const haloMaterial = new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(canvas),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const halo = new THREE.Sprite(haloMaterial);
  halo.scale.setScalar(2.6);
  group.add(halo);

  return { group, tail, fins, materials, haloMaterial };
}

interface SwayBlade {
  mesh: THREE.Mesh;
  phase: number;
  amp: number;
}

/** Deterministic pseudo-random so the reef composition is stable. */
function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/**
 * Dark seaweed/reef silhouettes along a floor line: tapered ribbon blades
 * (shorter near the centre so hero text and the fish stay clear) over
 * flattened rock shapes. Blades sway gently in the scene update.
 */
function buildSeaweedRow(
  count: number,
  baseY: number,
  spread: number,
  z: number,
  seed: number,
): { group: THREE.Group; blades: SwayBlade[] } {
  const group = new THREE.Group();
  const blades: SwayBlade[] = [];
  const rnd = seededRandom(seed);
  const bladeMaterials = [
    new THREE.MeshBasicMaterial({ color: 0x06231f, transparent: true, opacity: 0.94, side: THREE.DoubleSide }),
    new THREE.MeshBasicMaterial({ color: 0x0a1c3a, transparent: true, opacity: 0.94, side: THREE.DoubleSide }),
  ];
  // Three shared blade geometries (origin at the base for sway rotation).
  const bladeGeos = [1.5, 2.0, 2.5].map((height) => {
    const geo = new THREE.PlaneGeometry(0.22, height, 1, 10);
    const pos = geo.attributes['position'] as THREE.BufferAttribute;
    for (let v = 0; v < pos.count; v++) {
      const t = pos.getY(v) / height + 0.5; // 0 base, 1 tip
      pos.setX(v, pos.getX(v) * (1 - t * 0.85) + Math.sin(t * 2.4) * 0.14 * t);
      pos.setY(v, pos.getY(v) + height / 2);
    }
    geo.computeVertexNormals();
    return geo;
  });
  for (let i = 0; i < count; i++) {
    const x = count === 1 ? 0 : -spread + (i / (count - 1)) * spread * 2 + (rnd() - 0.5) * 0.7;
    const blade = new THREE.Mesh(
      bladeGeos[i % bladeGeos.length],
      bladeMaterials[i % bladeMaterials.length],
    );
    const centreDip = 0.5 + 0.5 * Math.min(1, Math.abs(x) / 3.5);
    blade.scale.set(0.8 + rnd() * 0.7, (0.65 + rnd() * 0.6) * centreDip, 1);
    blade.position.set(x, baseY, z + (rnd() - 0.5) * 0.9);
    blade.rotation.y = (rnd() - 0.5) * 0.9;
    group.add(blade);
    blades.push({ mesh: blade, phase: rnd() * Math.PI * 2, amp: 0.04 + rnd() * 0.05 });
  }
  // Reef rocks: dark flattened spheres along the floor.
  const rockMaterial = new THREE.MeshBasicMaterial({ color: 0x0a1430 });
  const rockGeo = new THREE.SphereGeometry(1, 14, 10);
  const rockCount = Math.max(3, Math.round(count / 3));
  for (let i = 0; i < rockCount; i++) {
    const rock = new THREE.Mesh(rockGeo, rockMaterial);
    const x = -spread + (i / Math.max(rockCount - 1, 1)) * spread * 2 + (rnd() - 0.5) * 1.2;
    rock.scale.set(0.9 + rnd() * 1.1, 0.32 + rnd() * 0.3, 0.6);
    rock.position.set(x, baseY - 0.12, z + 0.3 + (rnd() - 0.5) * 0.6);
    group.add(rock);
  }
  return { group, blades };
}

/**
 * Pink/purple coral cluster: fanned cones (branching coral), flattened
 * spheres (brain coral) and a torus arc, sharing geometries/materials.
 */
const CORAL_GEOS = {
  cone: new THREE.ConeGeometry(0.1, 0.6, 7),
  knob: new THREE.SphereGeometry(0.17, 12, 9),
  arc: new THREE.TorusGeometry(0.2, 0.055, 8, 14, Math.PI),
};
const CORAL_MATERIALS = [
  new THREE.MeshStandardMaterial({ color: 0xff5fa2, emissive: 0x7a1440, emissiveIntensity: 0.55, roughness: 0.6 }),
  new THREE.MeshStandardMaterial({ color: 0x8b5bff, emissive: 0x2e0a7a, emissiveIntensity: 0.55, roughness: 0.6 }),
  new THREE.MeshStandardMaterial({ color: 0xff7a59, emissive: 0x7a2a10, emissiveIntensity: 0.5, roughness: 0.6 }),
];

function buildCoralCluster(seed: number): THREE.Group {
  const cluster = new THREE.Group();
  const rnd = seededRandom(seed);
  for (let i = 0; i < 5; i++) {
    const branch = new THREE.Mesh(CORAL_GEOS.cone, CORAL_MATERIALS[i % CORAL_MATERIALS.length]);
    const angle = (i / 4 - 0.5) * 1.5;
    branch.position.set(Math.sin(angle) * 0.32, 0.24, (rnd() - 0.5) * 0.25);
    branch.rotation.z = -angle * 0.75;
    branch.scale.setScalar(0.8 + rnd() * 0.9);
    cluster.add(branch);
  }
  for (let i = 0; i < 3; i++) {
    const knob = new THREE.Mesh(CORAL_GEOS.knob, CORAL_MATERIALS[(i + 1) % CORAL_MATERIALS.length]);
    knob.scale.set(1 + rnd() * 0.6, 0.62, 0.9);
    knob.position.set((rnd() - 0.5) * 0.85, 0.05, 0.12 + (rnd() - 0.5) * 0.3);
    cluster.add(knob);
  }
  const arc = new THREE.Mesh(CORAL_GEOS.arc, CORAL_MATERIALS[seed % CORAL_MATERIALS.length]);
  arc.position.set(0.28, 0.02, -0.1);
  arc.rotation.y = 0.5;
  cluster.add(arc);
  return cluster;
}

function glassMaterial(color: number, emissive: number): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    emissive,
    emissiveIntensity: 0.5,
    metalness: 0.1,
    roughness: 0.15,
    transparent: true,
    opacity: 0.82,
    clearcoat: 0.8,
  });
}

export function buildSeaWorld(isMobile: boolean): SeaWorld {
  const uniforms: SeaWorld['uniforms'] = {
    time: { value: 0 },
    scrollVelocity: { value: 0 },
    glow: { value: 0.65 },
    hoverPulse: { value: 0 },
    bgTop: { value: new THREE.Color('#20174e') },
    bgBottom: { value: new THREE.Color('#120644') },
    caustics: { value: 1 },
    godRays: { value: 1 },
    pixelRatio: { value: 1 },
    outputEncode: { value: 0 },
  };

  const group = new THREE.Group();

  // Volumetric caustics backdrop.
  const bg = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 30),
    new THREE.ShaderMaterial({
      vertexShader: CAUSTICS_BG_VERT,
      fragmentShader: CAUSTICS_BG_FRAG,
      depthWrite: false,
      uniforms: {
        uTime: uniforms.time,
        uTopColor: uniforms.bgTop,
        uBottomColor: uniforms.bgBottom,
        uCaustics: uniforms.caustics,
        uGodRays: uniforms.godRays,
        uOutputEncode: uniforms.outputEncode,
      },
    }),
  );
  bg.position.set(0, -3, -9);
  group.add(bg);

  // Hero text sits centre-frame now, so the large pink/peach hero jellyfish
  // dominates the right while the companions hug the far edges, dimmer and
  // further back: purple at the left edge, cyan centre-left and distant.
  // A fourth pink-violet jelly drifts down by the footer reef.
  const jellyfish: THREE.Group[] = [];
  const hero = buildJellyfish(uniforms, 1.12, 0.92, HERO_PALETTE, isMobile);
  hero.position.set(2.75, 1.1, -1.5);
  group.add(hero);
  jellyfish.push(hero);

  const purple = buildJellyfish(uniforms, 0.52, 0.5, PURPLE_PALETTE, isMobile);
  purple.position.set(-4.7, 2.0, -3.6);
  group.add(purple);
  jellyfish.push(purple);

  const cyan = buildJellyfish(uniforms, 0.48, 0.34, CYAN_PALETTE, isMobile);
  cyan.position.set(-3.5, -0.9, -5.0);
  group.add(cyan);
  jellyfish.push(cyan);

  const deep = buildJellyfish(uniforms, 0.95, 0.8, DEEP_PALETTE, isMobile);
  deep.position.set(-2.9, -6.7, -2.6);
  group.add(deep);
  jellyfish.push(deep);

  // Seaweed/reef silhouettes: a row along the bottom of the hero view
  // (floor ~y -3.2, tips reaching into frame at the edges) and a second
  // row under the footer reef. Counts halved on mobile.
  const heroSeaweed = buildSeaweedRow(isMobile ? 12 : 24, -3.2, 6.2, -1.7, 12345);
  group.add(heroSeaweed.group);
  const footerSeaweed = buildSeaweedRow(isMobile ? 8 : 16, -10.1, 6.2, -1.8, 67890);
  group.add(footerSeaweed.group);
  const swayBlades = [...heroSeaweed.blades, ...footerSeaweed.blades];

  // Footer reef: pink/purple coral clusters along the bottom waypoint,
  // plus two small clusters tucked into the hero's bottom corners.
  const footerCoralX = isMobile ? [-3.6, 0.4, 3.8] : [-4.8, -2.5, 0.2, 2.6, 4.9];
  footerCoralX.forEach((x, i) => {
    const cluster = buildCoralCluster(1000 + i * 137);
    cluster.position.set(x, -9.85, -1.5 - (i % 2) * 0.5);
    cluster.scale.setScalar(1.05 + (i % 3) * 0.28);
    group.add(cluster);
  });
  if (!isMobile) {
    for (const side of [1, -1]) {
      const cluster = buildCoralCluster(side > 0 ? 4242 : 5151);
      cluster.position.set(side * 5.1, -3.25, -1.9);
      cluster.scale.setScalar(0.8);
      group.add(cluster);
    }
  }

  // Fish mascot — placed/animated by the engine from scroll progress.
  const fish = buildFish();
  fish.group.position.set(0.1, -1.85, 0.6);
  group.add(fish.group);

  // Crystal cluster for the features bento.
  const crystalCluster = new THREE.Group();
  const crystalGeo = new THREE.IcosahedronGeometry(0.85, 0);
  const crystal = new THREE.Mesh(crystalGeo, glassMaterial(0x00e2ff, 0x5328ff));
  crystalCluster.add(crystal);
  const wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.02, 1),
    new THREE.MeshBasicMaterial({
      color: 0xc3b3ff,
      wireframe: true,
      transparent: true,
      opacity: 0.4,
    }),
  );
  crystalCluster.add(wire);
  const shardColors: Array<[number, number]> = [
    [0xc3b3ff, 0x5328ff],
    [0x00f0ff, 0x005f73],
    [0x8b6bff, 0x2a0a8a],
  ];
  for (let i = 0; i < 5; i++) {
    const [shardColor, shardEmissive] = shardColors[i % shardColors.length];
    const shard = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22 + (i % 3) * 0.08, 0),
      glassMaterial(shardColor, shardEmissive),
    );
    const a = (i / 5) * Math.PI * 2;
    shard.position.set(Math.cos(a) * 1.5, Math.sin(a * 2) * 0.5, Math.sin(a) * 0.8);
    crystalCluster.add(shard);
  }
  crystalCluster.position.set(0, -3.4, 0);
  group.add(crystalCluster);

  // Orbital artifacts for use cases.
  const artifacts: THREE.Object3D[] = [];
  const artifactGeos: THREE.BufferGeometry[] = [
    new THREE.TorusKnotGeometry(0.42, 0.15, 90, 12),
    new THREE.IcosahedronGeometry(0.55, 0),
    new THREE.TorusGeometry(0.5, 0.2, 16, 40),
    new THREE.SphereGeometry(0.52, 20, 14),
  ];
  const artifactColors = [0x5328ff, 0x00f0ff, 0xff4fd8, 0xc3b3ff];
  artifactGeos.forEach((geo, i) => {
    const mat =
      i === 3
        ? new THREE.MeshBasicMaterial({ color: artifactColors[i], wireframe: true, transparent: true, opacity: 0.7 })
        : glassMaterial(artifactColors[i], artifactColors[i]);
    const mesh = new THREE.Mesh(geo, mat);
    const a = (i / artifactGeos.length) * Math.PI * 2;
    mesh.position.set(Math.cos(a) * 2.3, -5.0 + Math.sin(a) * 0.55, Math.sin(a) * 0.9 - 0.4);
    mesh.userData['baseY'] = mesh.position.y;
    mesh.userData['phase'] = a;
    group.add(mesh);
    artifacts.push(mesh);
  });

  group.add(buildPlankton(uniforms, isMobile ? 900 : 1800));
  group.add(buildBubbles(uniforms, isMobile ? 70 : 150));

  const basePositions = jellyfish.map((j) => j.position.clone());

  const update = (time: number, _delta: number): void => {
    jellyfish.forEach((jelly, i) => {
      const base = basePositions[i];
      jelly.position.y = base.y + Math.sin(time * 0.55 + i * 1.7) * 0.22;
      jelly.position.x = base.x + Math.cos(time * 0.32 + i * 2.1) * 0.14;
      jelly.rotation.y = Math.sin(time * 0.22 + i) * 0.35;
      jelly.rotation.z = Math.sin(time * 0.4 + i * 1.3) * 0.06;
    });
    crystalCluster.rotation.y = time * 0.35;
    crystalCluster.rotation.x = Math.sin(time * 0.4) * 0.25;
    crystalCluster.position.y = -3.4 + Math.sin(time * 0.7) * 0.14;
    artifacts.forEach((artifact, i) => {
      artifact.rotation.x = time * (0.3 + i * 0.07);
      artifact.rotation.y = time * (0.42 + i * 0.05);
      artifact.position.y =
        (artifact.userData['baseY'] as number) +
        Math.sin(time * 0.8 + (artifact.userData['phase'] as number)) * 0.16;
    });
    // Seaweed blades sway around their bases in the current.
    for (const blade of swayBlades) {
      blade.mesh.rotation.z = Math.sin(time * 0.7 + blade.phase) * blade.amp;
    }
  };

  return { group, jellyfish, fish, crystalCluster, artifacts, uniforms, update };
}
