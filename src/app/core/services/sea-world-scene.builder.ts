import * as THREE from 'three';
import { PEACHWEB_CONFIG } from '../config/peachweb-site.config';
import {
  CAUSTICS_BG_FRAG,
  CAUSTICS_BG_VERT,
  JELLYFISH_FRAG,
  JELLYFISH_VERT,
  PLANKTON_FRAG,
  PLANKTON_VERT,
} from '../shaders/shaders';

export interface SeaWorld {
  group: THREE.Group;
  jellyfish: THREE.Group[];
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
    pixelRatio: { value: number };
  };
  update: (time: number, delta: number) => void;
}

function jellyfishMaterial(
  uniforms: SeaWorld['uniforms'],
  opacity: number,
): THREE.ShaderMaterial {
  const p = PEACHWEB_CONFIG.palette;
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
      uCoreColor: { value: new THREE.Vector3(...p.coreRgb) },
      uRimColor: { value: new THREE.Vector3(...p.rimRgb) },
      uCyanAccent: { value: new THREE.Vector3(...p.cyanRgb) },
      uOpacity: { value: opacity },
    },
  });
}

function buildJellyfish(
  uniforms: SeaWorld['uniforms'],
  scale: number,
  opacity: number,
): THREE.Group {
  const jelly = new THREE.Group();
  const material = jellyfishMaterial(uniforms, opacity);

  // Bell: hemisphere dome, slightly flattened.
  const bellGeo = new THREE.SphereGeometry(1, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.62);
  const bell = new THREE.Mesh(bellGeo, material);
  bell.scale.set(1, 0.82, 1);
  jelly.add(bell);

  // Inner glowing core.
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 24, 18),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.96, 0.45, 0.71),
      transparent: true,
      opacity: 0.32 * opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  core.position.y = 0.18;
  jelly.add(core);

  // Tentacles: wavy tubes hanging from the bell rim.
  const tentacleCount = 14;
  for (let i = 0; i < tentacleCount; i++) {
    const angle = (i / tentacleCount) * Math.PI * 2;
    const radius = 0.72 + (i % 3) * 0.1;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const length = 1.7 + ((i * 37) % 10) / 9;
    const points: THREE.Vector3[] = [];
    for (let s = 0; s <= 5; s++) {
      const t = s / 5;
      points.push(
        new THREE.Vector3(
          x + Math.sin(t * 5 + i) * 0.14 * t,
          0.05 - t * length,
          z + Math.cos(t * 4 + i * 1.3) * 0.14 * t,
        ),
      );
    }
    const curve = new THREE.CatmullRomCurve3(points);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 32, 0.022, 6, false),
      material,
    );
    jelly.add(tube);
  }

  // Oral arms: a few broader ribbons in the centre.
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + 0.4;
    const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 1.5, 1, 12), material);
    ribbon.position.set(Math.cos(angle) * 0.22, -0.75, Math.sin(angle) * 0.22);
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
    scales[i] = 0.6 + Math.random() * 1.8;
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
      uColor: { value: new THREE.Color(0.45, 0.85, 1.0) },
    },
  });
  return new THREE.Points(geo, mat);
}

function glassMaterial(color: number, emissive: number): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    emissive,
    emissiveIntensity: 0.35,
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
    bgTop: { value: new THREE.Color('#0a3a5c') },
    bgBottom: { value: new THREE.Color('#050816') },
    caustics: { value: 1 },
    pixelRatio: { value: 1 },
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
      },
    }),
  );
  bg.position.set(0, -3, -9);
  group.add(bg);

  // Jellyfish trio, hero right-of-centre, drifting down the spline.
  const jellyfish: THREE.Group[] = [];
  const hero = buildJellyfish(uniforms, 1.15, 0.9);
  hero.position.set(2.3, 1.15, -1.4);
  group.add(hero);
  jellyfish.push(hero);

  const companionA = buildJellyfish(uniforms, 0.65, 0.7);
  companionA.position.set(-3.6, -0.4, -3.4);
  group.add(companionA);
  jellyfish.push(companionA);

  const companionB = buildJellyfish(uniforms, 0.55, 0.65);
  companionB.position.set(3.3, -2.2, -3.2);
  group.add(companionB);
  jellyfish.push(companionB);

  const deep = buildJellyfish(uniforms, 1.0, 0.85);
  deep.position.set(-2.6, -6.6, -2.4);
  group.add(deep);
  jellyfish.push(deep);

  // Crystal cluster for the features bento.
  const crystalCluster = new THREE.Group();
  const crystalGeo = new THREE.IcosahedronGeometry(0.85, 0);
  const crystal = new THREE.Mesh(crystalGeo, glassMaterial(0x38bdf8, 0x155e75));
  crystalCluster.add(crystal);
  const wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.02, 1),
    new THREE.MeshBasicMaterial({
      color: 0xec4899,
      wireframe: true,
      transparent: true,
      opacity: 0.4,
    }),
  );
  crystalCluster.add(wire);
  for (let i = 0; i < 5; i++) {
    const shard = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22 + (i % 3) * 0.08, 0),
      glassMaterial(0xfeb47b, 0x7c2d12),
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
  const artifactColors = [0xff7e5f, 0x38bdf8, 0xec4899, 0xfeb47b];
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
  };

  return { group, jellyfish, crystalCluster, artifacts, uniforms, update };
}
