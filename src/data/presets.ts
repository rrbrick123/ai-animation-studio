import type {
  Keyframe,
  LightingPreset3D,
  Palette,
  SceneConfig,
  ScenePresetDefinition,
  ScenePresetId,
  StudioMode,
} from '../types/studio';

export const STUDIO_PALETTES: Palette[] = [
  {
    id: 'obsidian-indigo',
    name: 'Obsidian Cobalt',
    background: '#0C0F16',
    backgroundAlt: '#151B28',
    primary: '#6366F1',
    secondary: '#38BDF8',
    accent: '#F59E0B',
    ink: '#F3F5F8',
  },
  {
    id: 'sunset-amber',
    name: 'Warm Sunset',
    background: '#17111A',
    backgroundAlt: '#2C1B2E',
    primary: '#F97316',
    secondary: '#FB7185',
    accent: '#FACC15',
    ink: '#FFF7ED',
  },
  {
    id: 'botanical-mint',
    name: 'Botanical Lab',
    background: '#0B1512',
    backgroundAlt: '#122620',
    primary: '#34D399',
    secondary: '#2DD4BF',
    accent: '#FDE047',
    ink: '#ECFDF5',
  },
  {
    id: 'cartoon-daylight',
    name: 'Daylight Cel',
    background: '#DCEEFF',
    backgroundAlt: '#8EC5FC',
    primary: '#FF6B4A',
    secondary: '#FFB830',
    accent: '#2563EB',
    ink: '#161B26',
  },
  {
    id: 'bauhaus-paper',
    name: 'Editorial Paper',
    background: '#F4F1EA',
    backgroundAlt: '#E6E0D4',
    primary: '#D93829',
    secondary: '#1D4ED8',
    accent: '#EAB308',
    ink: '#171717',
  },
];

export const SCENE_PRESETS: ScenePresetDefinition[] = [
  // 2D Motion
  {
    id: 'kinetic-waves',
    mode: '2d',
    name: 'Kinetic Ripples',
    shortDesc: 'Layered harmonic ribbons & geometric motion',
    defaultPaletteId: 'obsidian-indigo',
    defaultCaption: 'Harmonic Phase Motion',
    defaultDuration: 8,
    keywords: ['wave', 'ripple', '2d', 'motion', 'abstract', 'geometric', 'minimal', 'fluid'],
  },
  {
    id: 'bauhaus-pendulum',
    mode: '2d',
    name: 'Bauhaus Kinetic',
    shortDesc: 'Editorial geometric balance & rotating arcs',
    defaultPaletteId: 'bauhaus-paper',
    defaultCaption: 'Form & Counterbalance',
    defaultDuration: 8,
    keywords: ['bauhaus', 'poster', 'editorial', 'swiss', 'shapes', 'arc', 'minimalist'],
  },
  {
    id: 'aurora-ribbons',
    mode: '2d',
    name: 'Orbital Ribbons',
    shortDesc: 'Synchronized Lissajous paths & light trails',
    defaultPaletteId: 'sunset-amber',
    defaultCaption: 'Parametric Light Trails',
    defaultDuration: 8,
    keywords: ['ribbon', 'aurora', 'trail', 'orbit', 'neon', 'glow', 'curve', 'lissajous'],
  },

  // 3D Stage
  {
    id: 'explorer-robot',
    mode: '3d',
    name: 'Explorer Automaton',
    shortDesc: 'Articulated 3D brass & titanium rover bot',
    defaultPaletteId: 'obsidian-indigo',
    defaultCaption: 'Articulated 3D Character Rig',
    defaultDuration: 8,
    keywords: ['robot', '3d', 'mech', 'character', 'automaton', 'rover', 'bot', 'walk'],
  },
  {
    id: 'celestial-orrery',
    mode: '3d',
    name: 'Celestial Orrery',
    shortDesc: 'Clockwork 3D solar system with brass gimbals',
    defaultPaletteId: 'sunset-amber',
    defaultCaption: 'Mechanical Planetary Orrery',
    defaultDuration: 10,
    keywords: ['orrery', 'planet', 'space', 'solar', '3d', 'brass', 'rings', 'galaxy', 'saturn'],
  },
  {
    id: 'kinetic-pavilion',
    mode: '3d',
    name: 'Kinetic Sculpture',
    shortDesc: 'Architectural 3D concentric rings & floating monolith',
    defaultPaletteId: 'botanical-mint',
    defaultCaption: 'Architectural Kinetic Study',
    defaultDuration: 8,
    keywords: ['sculpture', 'architecture', 'pavilion', 'ring', 'monolith', '3d', 'design', 'modern'],
  },

  // Cartoon
  {
    id: 'rocket-pup',
    mode: 'cartoon',
    name: 'Rocket Adventure',
    shortDesc: 'Cel-shaded retro rocket soaring through clouds',
    defaultPaletteId: 'sunset-amber',
    defaultCaption: 'Blast Off Beyond the Clouds',
    defaultDuration: 8,
    keywords: ['rocket', 'cartoon', 'space', 'fly', 'adventure', 'blast', 'ship', 'comic'],
  },
  {
    id: 'bouncy-fox',
    mode: 'cartoon',
    name: 'Bouncy Fox Run',
    shortDesc: 'Squash-and-stretch fox hopping over rolling hills',
    defaultPaletteId: 'cartoon-daylight',
    defaultCaption: 'Morning Meadow Sprint',
    defaultDuration: 8,
    keywords: ['fox', 'animal', 'run', 'bounce', 'hop', 'cartoon', 'cute', 'meadow', 'character'],
  },
  {
    id: 'cloud-balloon',
    mode: 'cartoon',
    name: 'Skyline Balloon',
    shortDesc: 'Drifting hot-air balloon with animated birds & clouds',
    defaultPaletteId: 'cartoon-daylight',
    defaultCaption: 'Drifting Over Paper Peaks',
    defaultDuration: 8,
    keywords: ['balloon', 'cloud', 'sky', 'bird', 'mountain', 'cartoon', 'float', 'travel'],
  },

  // Educational
  {
    id: 'kepler-orbits',
    mode: 'educational',
    name: 'Kepler Orbital Law',
    shortDesc: 'Elliptical orbit showing equal areas in equal times',
    defaultPaletteId: 'obsidian-indigo',
    defaultCaption: "Kepler's Second Law — Equal Areas in Equal Times",
    defaultDuration: 10,
    keywords: ['kepler', 'orbit', 'gravity', 'astronomy', 'physics', 'planet', 'science', 'ellipse'],
  },
  {
    id: 'photosynthesis',
    mode: 'educational',
    name: 'Photosynthesis Flow',
    shortDesc: 'Animated sunlight, water uptake, CO₂ & O₂ release',
    defaultPaletteId: 'botanical-mint',
    defaultCaption: 'Photosynthesis — Light Energy to Glucose & Oxygen',
    defaultDuration: 10,
    keywords: ['plant', 'leaf', 'photosynthesis', 'biology', 'sun', 'oxygen', 'water', 'nature', 'edu'],
  },
  {
    id: 'harmonic-waves',
    mode: 'educational',
    name: 'Wave Interference',
    shortDesc: 'Superposition of two sinusoidal sound waves',
    defaultPaletteId: 'obsidian-indigo',
    defaultCaption: 'Wave Superposition — Constructive & Destructive Interference',
    defaultDuration: 8,
    keywords: ['sound', 'wave', 'frequency', 'physics', 'sine', 'interference', 'audio', 'math'],
  },
  {
    id: 'double-pendulum',
    mode: 'educational',
    name: 'Harmonic Pendulum',
    shortDesc: 'Energy transfer between kinetic & potential states',
    defaultPaletteId: 'bauhaus-paper',
    defaultCaption: 'Conservation of Mechanical Energy',
    defaultDuration: 8,
    keywords: ['pendulum', 'energy', 'kinetic', 'potential', 'mechanics', 'swing', 'physics'],
  },
];

export function getPaletteById(id: string): Palette {
  return STUDIO_PALETTES.find((p) => p.id === id) ?? STUDIO_PALETTES[0];
}

export function getPresetById(id: ScenePresetId): ScenePresetDefinition {
  return SCENE_PRESETS.find((p) => p.id === id) ?? SCENE_PRESETS[0];
}

export function getPresetsByMode(mode: StudioMode): ScenePresetDefinition[] {
  return SCENE_PRESETS.filter((p) => p.mode === mode);
}

export function createDefaultKeyframes(duration: number): Keyframe[] {
  return [
    {
      id: 'kf-start',
      time: 0,
      intensity: 0.9,
      scale: 0.95,
      rotationOffset: 0,
      label: 'Intro',
    },
    {
      id: 'kf-mid',
      time: Number((duration * 0.5).toFixed(2)),
      intensity: 1.25,
      scale: 1.06,
      rotationOffset: 0.45,
      label: 'Peak',
    },
    {
      id: 'kf-end',
      time: duration,
      intensity: 0.9,
      scale: 0.95,
      rotationOffset: 0,
      label: 'Loop',
    },
  ];
}

export function createSceneFromPreset(presetId: ScenePresetId): SceneConfig {
  const preset = getPresetById(presetId);
  return {
    mode: preset.mode,
    presetId: preset.id,
    title: preset.name,
    caption: preset.defaultCaption,
    paletteId: preset.defaultPaletteId,
    duration: preset.defaultDuration,
    intensity: 1.0,
    scale: 1.0,
    showLabels: true,
    showGrid: preset.mode === 'educational' || preset.mode === '3d',
    cameraPreset: 'hero',
    lightingPreset: preset.defaultPaletteId === 'sunset-amber' ? 'sunset' : 'studio',
    wireframe: false,
    keyframes: createDefaultKeyframes(preset.defaultDuration),
  };
}

export interface EvaluatedTrackState {
  intensity: number;
  scale: number;
  rotationOffset: number;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function evaluateKeyframes(
  keyframes: Keyframe[],
  time: number,
  baseIntensity: number,
  baseScale: number
): EvaluatedTrackState {
  if (keyframes.length === 0) {
    return { intensity: baseIntensity, scale: baseScale, rotationOffset: 0 };
  }

  const sorted = [...keyframes].sort((a, b) => a.time - b.time);

  if (time <= sorted[0].time) {
    return {
      intensity: sorted[0].intensity * baseIntensity,
      scale: sorted[0].scale * baseScale,
      rotationOffset: sorted[0].rotationOffset,
    };
  }

  const last = sorted[sorted.length - 1];
  if (time >= last.time) {
    return {
      intensity: last.intensity * baseIntensity,
      scale: last.scale * baseScale,
      rotationOffset: last.rotationOffset,
    };
  }

  for (let i = 0; i < sorted.length - 1; i++) {
    const k0 = sorted[i];
    const k1 = sorted[i + 1];
    if (time >= k0.time && time <= k1.time) {
      const span = Math.max(0.0001, k1.time - k0.time);
      const u = easeInOutCubic((time - k0.time) / span);
      return {
        intensity: (k0.intensity + (k1.intensity - k0.intensity) * u) * baseIntensity,
        scale: (k0.scale + (k1.scale - k0.scale) * u) * baseScale,
        rotationOffset: k0.rotationOffset + (k1.rotationOffset - k0.rotationOffset) * u,
      };
    }
  }

  return { intensity: baseIntensity, scale: baseScale, rotationOffset: 0 };
}

/**
 * Interprets a natural-language animation prompt and returns a tailored SceneConfig.
 */
export function buildSceneFromPrompt(prompt: string, current: SceneConfig): SceneConfig {
  const clean = prompt.trim();
  const lower = clean.toLowerCase();
  if (!lower) return current;

  // Score every preset against prompt keywords
  let bestPreset = getPresetById(current.presetId);
  let bestScore = -1;

  for (const preset of SCENE_PRESETS) {
    let score = 0;
    if (lower.includes(preset.mode)) score += 2;
    if (lower.includes(preset.name.toLowerCase())) score += 6;
    for (const kw of preset.keywords) {
      if (lower.includes(kw)) score += 3;
    }
    if (score > bestScore) {
      bestScore = score;
      bestPreset = preset;
    }
  }

  // Fallback mode matching if keywords didn't match strongly
  if (bestScore <= 0) {
    if (lower.includes('3d') || lower.includes('three') || lower.includes('sculpt')) {
      bestPreset = getPresetById('celestial-orrery');
    } else if (lower.includes('cartoon') || lower.includes('comic') || lower.includes('cute')) {
      bestPreset = getPresetById('bouncy-fox');
    } else if (
      lower.includes('explain') ||
      lower.includes('learn') ||
      lower.includes('science') ||
      lower.includes('school') ||
      lower.includes('math')
    ) {
      bestPreset = getPresetById('kepler-orbits');
    } else {
      bestPreset = getPresetById('kinetic-waves');
    }
  }

  const next = createSceneFromPreset(bestPreset.id);

  // Palette inference
  if (lower.includes('sunset') || lower.includes('warm') || lower.includes('orange') || lower.includes('gold')) {
    next.paletteId = 'sunset-amber';
    next.lightingPreset = 'sunset';
  } else if (lower.includes('green') || lower.includes('forest') || lower.includes('plant') || lower.includes('mint')) {
    next.paletteId = 'botanical-mint';
  } else if (lower.includes('day') || lower.includes('bright') || lower.includes('sky') || lower.includes('sunny')) {
    next.paletteId = 'cartoon-daylight';
  } else if (lower.includes('paper') || lower.includes('bauhaus') || lower.includes('light') || lower.includes('editorial')) {
    next.paletteId = 'bauhaus-paper';
  } else if (lower.includes('night') || lower.includes('moon') || lower.includes('dark') || lower.includes('space')) {
    next.paletteId = 'obsidian-indigo';
    next.lightingPreset = 'moonlight';
  }

  // Lighting preset override
  let lighting: LightingPreset3D = next.lightingPreset;
  if (lower.includes('moon') || lower.includes('night')) lighting = 'moonlight';
  else if (lower.includes('sunset') || lower.includes('golden')) lighting = 'sunset';
  else if (lower.includes('studio')) lighting = 'studio';
  next.lightingPreset = lighting;

  // Motion intensity inference
  if (lower.includes('fast') || lower.includes('energetic') || lower.includes('rapid') || lower.includes('intense')) {
    next.intensity = 1.55;
  } else if (lower.includes('calm') || lower.includes('slow') || lower.includes('gentle') || lower.includes('zen')) {
    next.intensity = 0.65;
  }

  if (lower.includes('wireframe')) {
    next.wireframe = true;
  }

  // Use concise version of user prompt as custom scene caption
  const formattedCaption =
    clean.length > 56 ? `${clean.slice(0, 53).trim()}...` : clean.charAt(0).toUpperCase() + clean.slice(1);
  next.caption = formattedCaption;

  return next;
}
