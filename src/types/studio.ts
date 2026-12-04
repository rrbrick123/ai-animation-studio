export type StudioMode = '2d' | '3d' | 'cartoon' | 'educational';

export type ScenePresetId =
  // 2D Motion
  | 'kinetic-waves'
  | 'bauhaus-pendulum'
  | 'aurora-ribbons'
  // 3D Stage
  | 'explorer-robot'
  | 'celestial-orrery'
  | 'kinetic-pavilion'
  // Cartoon
  | 'rocket-pup'
  | 'bouncy-fox'
  | 'cloud-balloon'
  // Educational
  | 'kepler-orbits'
  | 'photosynthesis'
  | 'harmonic-waves'
  | 'double-pendulum';

export type CameraPreset3D = 'hero' | 'top' | 'side' | 'closeup';

export type LightingPreset3D = 'studio' | 'sunset' | 'moonlight';

export interface Palette {
  id: string;
  name: string;
  background: string;
  backgroundAlt: string;
  primary: string;
  secondary: string;
  accent: string;
  ink: string;
}

export interface Keyframe {
  id: string;
  time: number; // 0 to duration
  intensity: number; // 0.2 to 2.0
  scale: number; // 0.65 to 1.45
  rotationOffset: number; // radians
  label: string;
}

export interface SceneConfig {
  mode: StudioMode;
  presetId: ScenePresetId;
  title: string;
  caption: string;
  paletteId: string;
  duration: number; // seconds
  intensity: number; // 0.2 to 2.0
  scale: number; // 0.65 to 1.45
  showLabels: boolean;
  showGrid: boolean;
  cameraPreset: CameraPreset3D;
  lightingPreset: LightingPreset3D;
  wireframe: boolean;
  keyframes: Keyframe[];
}

export interface ScenePresetDefinition {
  id: ScenePresetId;
  mode: StudioMode;
  name: string;
  shortDesc: string;
  defaultPaletteId: string;
  defaultCaption: string;
  defaultDuration: number;
  keywords: string[];
}
