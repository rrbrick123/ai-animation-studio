import * as THREE from 'three';
import type { LightingPreset3D, Palette, ScenePresetId } from '../types/studio';

export interface ProceduralModelRig {
  root: THREE.Group;
  update: (time: number, intensity: number, scale: number, rotOffset: number) => void;
  setWireframe: (wireframe: boolean) => void;
  dispose: () => void;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.62)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.24)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRoundedBoxGeometry(w: number, h: number, d: number, radius = 0.08): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  const r = Math.min(radius, w / 4, h / 4);
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.05, d - r * 2),
    bevelEnabled: true,
    bevelThickness: r,
    bevelSize: r,
    bevelSegments: 3,
  });
  geo.center();
  return geo;
}

function collectMaterials(group: THREE.Object3D): THREE.MeshStandardMaterial[] {
  const mats = new Set<THREE.MeshStandardMaterial>();
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      const m = obj.material;
      if (Array.isArray(m)) {
        m.forEach((item) => {
          if (item instanceof THREE.MeshStandardMaterial) mats.add(item);
        });
      } else if (m instanceof THREE.MeshStandardMaterial) {
        mats.add(m);
      }
    }
  });
  return Array.from(mats);
}

function disposeGroup(group: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      geometries.add(obj.geometry);
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => materials.add(m));
      } else {
        materials.add(obj.material);
      }
    }
  });
  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => m.dispose());
}

/* ============================================================================
   1. EXPLORER AUTOMATON (11-PART ARTICULATED COMPOSITE MODEL)
   ============================================================================ */

function buildExplorerRobot(palette: Palette): ProceduralModelRig {
  const root = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#E2E8F0'),
    roughness: 0.32,
    metalness: 0.25,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#252B37'),
    roughness: 0.62,
    metalness: 0.72,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#D4A456'),
    roughness: 0.22,
    metalness: 0.92,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(palette.primary),
    roughness: 0.28,
    metalness: 0.35,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(palette.secondary),
    emissive: new THREE.Color(palette.secondary),
    emissiveIntensity: 0.85,
    roughness: 0.14,
    metalness: 0.1,
  });

  // Grounded platform ring so robot sits flush at y = 0
  const stageBase = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.55, 0.12, 48), darkMetalMat);
  stageBase.position.y = 0.06;
  stageBase.receiveShadow = true;
  root.add(stageBase);

  const stageTrim = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.025, 16, 64), brassMat);
  stageTrim.rotation.x = Math.PI / 2;
  stageTrim.position.y = 0.12;
  root.add(stageTrim);

  // Pelvis / Hip assembly
  const pelvis = new THREE.Group();
  pelvis.position.y = 1.15;
  root.add(pelvis);

  const hipBlock = new THREE.Mesh(makeRoundedBoxGeometry(0.86, 0.26, 0.56, 0.06), darkMetalMat);
  hipBlock.castShadow = true;
  hipBlock.receiveShadow = true;
  pelvis.add(hipBlock);

  // Left & Right articulated legs
  const buildLeg = (side: -1 | 1) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.3, -0.1, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.48, 20), darkMetalMat);
    thigh.position.y = -0.24;
    thigh.castShadow = true;
    legPivot.add(thigh);

    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 16), brassMat);
    knee.position.y = -0.48;
    knee.castShadow = true;
    legPivot.add(knee);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.12, 0.42, 20), bodyMat);
    shin.position.y = -0.69;
    shin.castShadow = true;
    legPivot.add(shin);

    const foot = new THREE.Mesh(makeRoundedBoxGeometry(0.28, 0.14, 0.44, 0.04), darkMetalMat);
    foot.position.set(0, -0.92, 0.07);
    foot.castShadow = true;
    foot.receiveShadow = true;
    legPivot.add(foot);

    return legPivot;
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);
  pelvis.add(leftLeg, rightLeg);

  // Upper torso assembly
  const torso = new THREE.Group();
  torso.position.y = 0.62;
  pelvis.add(torso);

  const chest = new THREE.Mesh(makeRoundedBoxGeometry(1.12, 0.92, 0.72, 0.1), bodyMat);
  chest.castShadow = true;
  chest.receiveShadow = true;
  torso.add(chest);

  // Front chest accent plate & power core
  const chestPlate = new THREE.Mesh(makeRoundedBoxGeometry(0.76, 0.52, 0.1, 0.04), accentMat);
  chestPlate.position.set(0, 0.05, 0.36);
  chestPlate.castShadow = true;
  torso.add(chestPlate);

  const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 16, 32), brassMat);
  coreRing.position.set(0, 0.05, 0.42);
  torso.add(coreRing);

  const coreGem = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 16), visorMat);
  coreGem.position.set(0, 0.05, 0.41);
  torso.add(coreGem);

  // Backpack thruster unit
  const pack = new THREE.Mesh(makeRoundedBoxGeometry(0.74, 0.66, 0.34, 0.06), darkMetalMat);
  pack.position.set(0, 0.04, -0.48);
  pack.castShadow = true;
  torso.add(pack);

  // Articulated arms
  const buildArm = (side: -1 | 1) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.72, 0.28, 0);

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 16), brassMat);
    shoulder.castShadow = true;
    armPivot.add(shoulder);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.48, 20), darkMetalMat);
    upperArm.position.y = -0.28;
    upperArm.castShadow = true;
    armPivot.add(upperArm);

    const forearm = new THREE.Mesh(makeRoundedBoxGeometry(0.22, 0.44, 0.22, 0.05), bodyMat);
    forearm.position.set(0, -0.66, 0.06);
    forearm.rotation.x = -0.22;
    forearm.castShadow = true;
    armPivot.add(forearm);

    const hand = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.03, 12, 24, Math.PI * 1.4), brassMat);
    hand.position.set(0, -0.94, 0.12);
    hand.rotation.y = Math.PI / 2;
    armPivot.add(hand);

    return armPivot;
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  torso.add(leftArm, rightArm);

  // Articulated Head + Optical Visor + Antennae
  const head = new THREE.Group();
  head.position.y = 0.74;
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.2, 20), darkMetalMat);
  neck.position.y = -0.18;
  head.add(neck);

  const skull = new THREE.Mesh(makeRoundedBoxGeometry(0.84, 0.56, 0.64, 0.12), bodyMat);
  skull.castShadow = true;
  skull.receiveShadow = true;
  head.add(skull);

  const visorFrame = new THREE.Mesh(makeRoundedBoxGeometry(0.68, 0.28, 0.12, 0.05), darkMetalMat);
  visorFrame.position.set(0, 0.02, 0.3);
  head.add(visorFrame);

  const visorGlass = new THREE.Mesh(makeRoundedBoxGeometry(0.58, 0.19, 0.08, 0.04), visorMat);
  visorGlass.position.set(0, 0.02, 0.34);
  head.add(visorGlass);

  // Antenna mast
  const antennaStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.36, 12), brassMat);
  antennaStem.position.set(0.28, 0.42, 0);
  head.add(antennaStem);

  const antennaTip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), accentMat);
  antennaTip.position.set(0.28, 0.62, 0);
  head.add(antennaTip);

  const allMaterials = collectMaterials(root);

  return {
    root,
    update: (time, intensity, scale, rotOffset) => {
      const stride = time * 2.6 * intensity;
      root.scale.setScalar(scale);
      root.rotation.y = Math.sin(time * 0.45 * intensity) * 0.45 + rotOffset;

      // Grounded rhythmic stride
      pelvis.position.y = 1.15 + Math.abs(Math.sin(stride)) * 0.08;
      leftLeg.rotation.x = Math.sin(stride) * 0.42;
      rightLeg.rotation.x = -Math.sin(stride) * 0.42;

      leftArm.rotation.x = -Math.sin(stride) * 0.48;
      rightArm.rotation.x = Math.sin(stride) * 0.48;
      leftArm.rotation.z = 0.1 + Math.sin(stride * 0.5) * 0.06;
      rightArm.rotation.z = -0.1 - Math.sin(stride * 0.5) * 0.06;

      torso.rotation.y = Math.sin(stride) * 0.12;
      head.rotation.y = Math.sin(time * 1.1 * intensity) * 0.35;
      head.rotation.z = Math.cos(time * 0.9 * intensity) * 0.06;
    },
    setWireframe: (wireframe) => {
      allMaterials.forEach((m) => {
        m.wireframe = wireframe;
      });
    },
    dispose: () => disposeGroup(root),
  };
}

/* ============================================================================
   2. CELESTIAL ORRERY (MECHANICAL BRASS & PLANETARY COMPOSITE MODEL)
   ============================================================================ */

function buildCelestialOrrery(palette: Palette): ProceduralModelRig {
  const root = new THREE.Group();

  const brassMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#D8A855'),
    roughness: 0.22,
    metalness: 0.92,
  });
  const slateMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1E2430'),
    roughness: 0.58,
    metalness: 0.45,
  });
  const sunMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#FBBF24'),
    emissive: new THREE.Color('#F59E0B'),
    emissiveIntensity: 1.1,
    roughness: 0.2,
    metalness: 0.1,
  });
  const planet1Mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(palette.secondary),
    roughness: 0.48,
    metalness: 0.15,
  });
  const planet2Mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(palette.primary),
    roughness: 0.38,
    metalness: 0.2,
  });
  const planet3Mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#E07A5F'),
    roughness: 0.65,
    metalness: 0.08,
  });

  // Lathe-turned clockwork pedestal sitting flush at y = 0
  const lathePoints = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(1.15, 0),
    new THREE.Vector2(1.15, 0.12),
    new THREE.Vector2(0.88, 0.22),
    new THREE.Vector2(0.54, 0.34),
    new THREE.Vector2(0.32, 0.52),
    new THREE.Vector2(0.22, 0.95),
    new THREE.Vector2(0.34, 1.05),
    new THREE.Vector2(0.01, 1.08),
  ];
  const pedestal = new THREE.Mesh(new THREE.LatheGeometry(lathePoints, 48), slateMat);
  pedestal.castShadow = true;
  pedestal.receiveShadow = true;
  root.add(pedestal);

  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.035, 16, 64), brassMat);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.12;
  root.add(baseRing);

  // Orrery Center Hub
  const centerY = 1.95;
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.09, 1.0, 24), brassMat);
  spindle.position.y = 1.45;
  spindle.castShadow = true;
  root.add(spindle);

  // Outer brass horizon ring
  const horizonRing = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.032, 16, 96), brassMat);
  horizonRing.rotation.x = Math.PI / 2;
  horizonRing.position.y = centerY;
  root.add(horizonRing);

  // Central Sun
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 24), sunMat);
  sun.position.y = centerY;
  root.add(sun);

  const makeArmAndPlanet = (
    radius: number,
    planetSize: number,
    mat: THREE.MeshStandardMaterial,
    armYOffset: number,
    hasRings: boolean,
    hasMoon: boolean
  ) => {
    const orbitGroup = new THREE.Group();
    orbitGroup.position.y = centerY;

    // Horizontal brass arm + upright stalk
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, radius, 12), brassMat);
    arm.rotation.z = Math.PI / 2;
    arm.position.set(radius / 2, armYOffset, 0);
    orbitGroup.add(arm);

    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, Math.abs(armYOffset), 12), brassMat);
    stalk.position.set(radius, armYOffset / 2, 0);
    orbitGroup.add(stalk);

    const planetHolder = new THREE.Group();
    planetHolder.position.set(radius, 0, 0);
    orbitGroup.add(planetHolder);

    const planet = new THREE.Mesh(new THREE.SphereGeometry(planetSize, 28, 20), mat);
    planet.castShadow = true;
    planet.receiveShadow = true;
    planetHolder.add(planet);

    if (hasRings) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(planetSize * 1.65, 0.035, 12, 48), brassMat);
      ring.rotation.x = Math.PI * 0.42;
      ring.rotation.y = 0.25;
      planetHolder.add(ring);
    }

    let moonPivot: THREE.Group | null = null;
    if (hasMoon) {
      moonPivot = new THREE.Group();
      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(planetSize * 0.34, 16, 12),
        new THREE.MeshStandardMaterial({ color: '#CBD5E1', roughness: 0.72, metalness: 0.1 })
      );
      moon.position.set(planetSize * 1.9, 0.05, 0);
      moonPivot.add(moon);
      planetHolder.add(moonPivot);
    }

    // Orbit guide wire
    const guide = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.009, 8, 72),
      new THREE.MeshStandardMaterial({ color: '#94A3B8', roughness: 0.4, metalness: 0.6 })
    );
    guide.rotation.x = Math.PI / 2;
    orbitGroup.add(guide);

    return { orbitGroup, planetHolder, moonPivot };
  };

  const inner = makeArmAndPlanet(0.95, 0.14, planet3Mat, -0.32, false, false);
  const middle = makeArmAndPlanet(1.52, 0.21, planet1Mat, -0.46, false, true);
  const outer = makeArmAndPlanet(2.15, 0.26, planet2Mat, -0.6, true, false);
  root.add(inner.orbitGroup, middle.orbitGroup, outer.orbitGroup);

  // Tilted sculptural meridian ring
  const meridianRing = new THREE.Mesh(new THREE.TorusGeometry(2.48, 0.022, 16, 96), brassMat);
  meridianRing.position.y = centerY;
  meridianRing.rotation.z = 0.4;
  root.add(meridianRing);

  const allMaterials = collectMaterials(root);

  return {
    root,
    update: (time, intensity, scale, rotOffset) => {
      root.scale.setScalar(scale);
      root.rotation.y = rotOffset * 0.5;
      sun.rotation.y = time * 0.4 * intensity;
      inner.orbitGroup.rotation.y = time * 1.45 * intensity;
      middle.orbitGroup.rotation.y = time * 0.85 * intensity + 1.2;
      outer.orbitGroup.rotation.y = time * 0.48 * intensity + 2.4;

      if (middle.moonPivot) {
        middle.moonPivot.rotation.y = time * 3.1 * intensity;
      }
      outer.planetHolder.rotation.y = time * 0.9 * intensity;
      meridianRing.rotation.y = -time * 0.18 * intensity;
    },
    setWireframe: (wireframe) => {
      allMaterials.forEach((m) => {
        m.wireframe = wireframe;
      });
    },
    dispose: () => disposeGroup(root),
  };
}

/* ============================================================================
   3. KINETIC ARCHITECTURAL SCULPTURE (CONCENTRIC GIMBALS + MONOLITH)
   ============================================================================ */

function buildKineticPavilion(palette: Palette): ProceduralModelRig {
  const root = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#272D38'),
    roughness: 0.78,
    metalness: 0.08,
  });
  const satinMetalMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#CBD5E1'),
    roughness: 0.24,
    metalness: 0.88,
  });
  const primaryMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(palette.primary),
    roughness: 0.22,
    metalness: 0.45,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(palette.secondary),
    roughness: 0.18,
    metalness: 0.75,
  });

  // Stepped architectural plinth grounded at y = 0
  const plinth1 = new THREE.Mesh(makeRoundedBoxGeometry(2.8, 0.22, 2.8, 0.04), stoneMat);
  plinth1.position.y = 0.11;
  plinth1.receiveShadow = true;
  plinth1.castShadow = true;
  root.add(plinth1);

  const plinth2 = new THREE.Mesh(makeRoundedBoxGeometry(2.1, 0.18, 2.1, 0.04), stoneMat);
  plinth2.position.y = 0.31;
  plinth2.receiveShadow = true;
  plinth2.castShadow = true;
  root.add(plinth2);

  // Twin side support pylons
  const pylonGeo = makeRoundedBoxGeometry(0.16, 2.2, 0.24, 0.03);
  const leftPylon = new THREE.Mesh(pylonGeo, satinMetalMat);
  leftPylon.position.set(-1.65, 1.48, 0);
  leftPylon.castShadow = true;
  const rightPylon = new THREE.Mesh(pylonGeo, satinMetalMat);
  rightPylon.position.set(1.65, 1.48, 0);
  rightPylon.castShadow = true;
  root.add(leftPylon, rightPylon);

  // Concentric Gimbal Rings
  const centerY = 2.0;
  const outerRing = new THREE.Group();
  outerRing.position.y = centerY;
  root.add(outerRing);

  const ringMesh1 = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.055, 20, 72), satinMetalMat);
  ringMesh1.castShadow = true;
  outerRing.add(ringMesh1);

  const midRing = new THREE.Group();
  outerRing.add(midRing);
  const ringMesh2 = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.048, 20, 64), accentMat);
  ringMesh2.castShadow = true;
  midRing.add(ringMesh2);

  const innerRing = new THREE.Group();
  midRing.add(innerRing);
  const ringMesh3 = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.04, 16, 48), satinMetalMat);
  ringMesh3.castShadow = true;
  innerRing.add(ringMesh3);

  // Central faceted crystal monolith
  const coreGroup = new THREE.Group();
  coreGroup.position.y = centerY;
  root.add(coreGroup);

  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), primaryMat);
  crystal.scale.set(0.85, 1.35, 0.85);
  crystal.castShadow = true;
  coreGroup.add(crystal);

  // Orbiting counterweight spheres on outer ring
  const weight1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 16), primaryMat);
  weight1.position.set(1.42, 0, 0);
  const weight2 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 16), primaryMat);
  weight2.position.set(-1.42, 0, 0);
  outerRing.add(weight1, weight2);

  const allMaterials = collectMaterials(root);

  return {
    root,
    update: (time, intensity, scale, rotOffset) => {
      root.scale.setScalar(scale);
      outerRing.rotation.y = time * 0.52 * intensity + rotOffset;
      outerRing.rotation.x = Math.sin(time * 0.4 * intensity) * 0.35;

      midRing.rotation.x = time * 0.82 * intensity;
      midRing.rotation.z = Math.cos(time * 0.6 * intensity) * 0.25;

      innerRing.rotation.y = -time * 1.15 * intensity;
      innerRing.rotation.z = time * 0.55 * intensity;

      coreGroup.position.y = centerY + Math.sin(time * 1.8 * intensity) * 0.12;
      crystal.rotation.y = -time * 0.9 * intensity;
    },
    setWireframe: (wireframe) => {
      allMaterials.forEach((m) => {
        m.wireframe = wireframe;
      });
    },
    dispose: () => disposeGroup(root),
  };
}

export function buildProcedural3DModel(
  presetId: ScenePresetId,
  palette: Palette
): ProceduralModelRig {
  switch (presetId) {
    case 'explorer-robot':
      return buildExplorerRobot(palette);
    case 'celestial-orrery':
      return buildCelestialOrrery(palette);
    case 'kinetic-pavilion':
      return buildKineticPavilion(palette);
    default:
      return buildExplorerRobot(palette);
  }
}

export function apply3DLightingPreset(
  preset: LightingPreset3D,
  scene: THREE.Scene,
  keyLight: THREE.DirectionalLight,
  rimLight: THREE.DirectionalLight,
  hemiLight: THREE.HemisphereLight
) {
  if (preset === 'sunset') {
    const bg = new THREE.Color('#19121B');
    scene.background = bg;
    scene.fog = new THREE.FogExp2(bg.getHex(), 0.048);
    keyLight.color.set('#FFB067');
    keyLight.intensity = 2.6;
    rimLight.color.set('#FB7185');
    rimLight.intensity = 1.4;
    hemiLight.color.set('#FDBA74');
    hemiLight.groundColor.set('#2A1B2E');
    hemiLight.intensity = 0.75;
  } else if (preset === 'moonlight') {
    const bg = new THREE.Color('#090D16');
    scene.background = bg;
    scene.fog = new THREE.FogExp2(bg.getHex(), 0.052);
    keyLight.color.set('#A5C8FF');
    keyLight.intensity = 2.1;
    rimLight.color.set('#818CF8');
    rimLight.intensity = 1.5;
    hemiLight.color.set('#60A5FA');
    hemiLight.groundColor.set('#0F172A');
    hemiLight.intensity = 0.65;
  } else {
    // Studio crisp warm key + cool fill
    const bg = new THREE.Color('#0D1017');
    scene.background = bg;
    scene.fog = new THREE.FogExp2(bg.getHex(), 0.045);
    keyLight.color.set('#FFF5E4');
    keyLight.intensity = 2.4;
    rimLight.color.set('#7DD3FC');
    rimLight.intensity = 1.25;
    hemiLight.color.set('#C7D2FE');
    hemiLight.groundColor.set('#1E222D');
    hemiLight.intensity = 0.8;
  }
}
