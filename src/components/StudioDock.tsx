import {
  ChevronDown,
  ChevronUp,
  Diamond,
  Grid,
  Pause,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  Tag,
  Trash2,
  Wand2,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { getPresetsByMode, STUDIO_PALETTES } from '../data/presets';
import type {
  CameraPreset3D,
  LightingPreset3D,
  SceneConfig,
  ScenePresetId,
} from '../types/studio';

interface StudioDockProps {
  scene: SceneConfig;
  currentTime: number;
  isPlaying: boolean;
  isLooping: boolean;
  playbackSpeed: number;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onTogglePlay: () => void;
  onRestart: () => void;
  onToggleLoop: () => void;
  onChangeSpeed: (speed: number) => void;
  onSeek: (time: number) => void;
  onSelectPreset: (presetId: ScenePresetId) => void;
  onUpdateScene: (patch: Partial<SceneConfig>) => void;
  onApplyPrompt: (prompt: string) => void;
  onAddKeyframe: () => void;
  onRemoveKeyframe: (id: string) => void;
}

const SPEED_OPTIONS = [0.5, 1, 1.5, 2];

const CAMERA_OPTIONS: { id: CameraPreset3D; label: string }[] = [
  { id: 'hero', label: 'Hero' },
  { id: 'top', label: 'Top' },
  { id: 'side', label: 'Side' },
  { id: 'closeup', label: 'Close' },
];

const LIGHTING_OPTIONS: { id: LightingPreset3D; label: string }[] = [
  { id: 'studio', label: 'Studio' },
  { id: 'sunset', label: 'Sunset' },
  { id: 'moonlight', label: 'Moon' },
];

export function StudioDock({
  scene,
  currentTime,
  isPlaying,
  isLooping,
  playbackSpeed,
  isCollapsed,
  onToggleCollapse,
  onTogglePlay,
  onRestart,
  onToggleLoop,
  onChangeSpeed,
  onSeek,
  onSelectPreset,
  onUpdateScene,
  onApplyPrompt,
  onAddKeyframe,
  onRemoveKeyframe,
}: StudioDockProps) {
  const [promptInput, setPromptInput] = useState('');
  const [selectedKeyframeId, setSelectedKeyframeId] = useState<string | null>(null);

  const modePresets = getPresetsByMode(scene.mode);

  const handlePromptSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim()) return;
    onApplyPrompt(promptInput);
  };

  const progressPct = Math.min(100, Math.max(0, (currentTime / scene.duration) * 100));

  return (
    <div className="pointer-events-none fixed right-0 bottom-4 left-0 z-20 flex flex-col items-center px-4">
      {/* Collapse / Expand tab */}
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-expanded={!isCollapsed}
        className="pointer-events-auto mb-1.5 flex items-center gap-1.5 rounded-t-lg rounded-b-md border border-white/10 bg-[#13161D] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-indigo-500"
      >
        {isCollapsed ? (
          <>
            <ChevronUp className="h-3.5 w-3.5" />
            <span className="whitespace-nowrap">Show Controls</span>
          </>
        ) : (
          <>
            <ChevronDown className="h-3.5 w-3.5" />
            <span className="whitespace-nowrap">Hide Controls</span>
          </>
        )}
      </button>

      {/* Main Unified Dock */}
      {!isCollapsed && (
        <section
          aria-label="Animation studio controls"
          className="pointer-events-auto w-full max-w-[960px] rounded-xl border border-white/10 bg-[#13161D] p-4 shadow-2xl"
        >
          {/* Row 1: Prompt bar + Mode Presets */}
          <div className="flex flex-wrap items-center gap-3 pb-3">
            <form onSubmit={handlePromptSubmit} className="flex min-w-[260px] flex-1 items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder="Describe a scene (e.g., 3D brass orrery at sunset, bouncy cartoon fox, sound waves)..."
                  className="w-full rounded-lg border border-white/10 bg-[#0B0D11] px-3 py-2 text-xs text-[#F3F5F8] placeholder-[#6B7280] focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-indigo-400"
              >
                <Wand2 className="h-3.5 w-3.5" />
                <span>Generate</span>
              </button>
            </form>

            {/* Scene Preset Selector */}
            <div className="flex items-center gap-1 rounded-lg bg-[#0B0D11] p-1">
              {modePresets.map((preset) => {
                const active = preset.id === scene.presetId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectPreset(preset.id)}
                    className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
                      active
                        ? 'bg-[#222736] text-[#F3F5F8]'
                        : 'text-[#9AA3B2] hover:text-[#F3F5F8]'
                    }`}
                  >
                    {preset.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 2: Transport + Keyframe Timeline */}
          <div className="flex flex-wrap items-center gap-3 border-y border-white/8 py-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white transition-colors hover:bg-indigo-500"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={onRestart}
                aria-label="Restart timeline"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#0B0D11] text-[#CBD5E1] transition-colors hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onToggleLoop}
                aria-label="Toggle loop"
                aria-pressed={isLooping}
                className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                  isLooping
                    ? 'border-indigo-500/50 bg-indigo-500/15 text-indigo-300'
                    : 'border-white/10 bg-[#0B0D11] text-[#9AA3B2] hover:text-white'
                }`}
              >
                <Repeat className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Timecode */}
            <div className="font-mono-tabular shrink-0 text-xs text-[#CBD5E1]">
              {currentTime.toFixed(2)}s{' '}
              <span className="text-[#64748B]">/ {scene.duration.toFixed(1)}s</span>
            </div>

            {/* Scrubber & Keyframe Track */}
            <div className="relative flex min-w-[200px] flex-1 flex-col justify-center py-1">
              <div className="relative h-5 w-full">
                {/* Base Track */}
                <div className="absolute top-1/2 right-0 left-0 h-1 -translate-y-1/2 rounded-full bg-white/12">
                  <div
                    className="h-full rounded-full bg-indigo-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                {/* Keyframe Diamonds */}
                {scene.keyframes.map((kf) => {
                  const pct = Math.min(100, Math.max(0, (kf.time / scene.duration) * 100));
                  const isSelected = selectedKeyframeId === kf.id;
                  return (
                    <button
                      key={kf.id}
                      type="button"
                      title={`${kf.label} (${kf.time.toFixed(2)}s)`}
                      onClick={() => {
                        setSelectedKeyframeId(kf.id);
                        onSeek(kf.time);
                      }}
                      style={{ left: `${pct}%` }}
                      className={`absolute top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 p-0.5 transition-transform hover:scale-125 ${
                        isSelected ? 'text-amber-400' : 'text-indigo-300'
                      }`}
                    >
                      <Diamond className="h-3 w-3 fill-current" />
                    </button>
                  );
                })}

                {/* Native Accessible Range Scrubber */}
                <input
                  type="range"
                  aria-label="Timeline scrubber"
                  min={0}
                  max={scene.duration}
                  step={0.02}
                  value={currentTime}
                  onChange={(e) => onSeek(Number(e.target.value))}
                  className="studio-slider absolute inset-0 z-20 h-full w-full opacity-0"
                />

                {/* Playhead Handle */}
                <div
                  aria-hidden="true"
                  style={{ left: `${progressPct}%` }}
                  className="pointer-events-none absolute top-1/2 z-10 h-3.5 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow"
                />
              </div>
            </div>

            {/* Keyframe Add / Remove + Speed */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onAddKeyframe}
                title="Add keyframe at playhead"
                className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-white/10 bg-[#0B0D11] px-2.5 py-1.5 text-xs font-medium text-[#CBD5E1] transition-colors hover:text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Keyframe</span>
              </button>
              {selectedKeyframeId && scene.keyframes.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    onRemoveKeyframe(selectedKeyframeId);
                    setSelectedKeyframeId(null);
                  }}
                  aria-label="Remove selected keyframe"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#0B0D11] text-[#F87171] transition-colors hover:bg-red-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}

              <div className="ml-1 flex items-center gap-0.5 rounded-lg bg-[#0B0D11] p-0.5">
                {SPEED_OPTIONS.map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => onChangeSpeed(spd)}
                    className={`font-mono-tabular shrink-0 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                      playbackSpeed === spd
                        ? 'bg-[#222736] text-white'
                        : 'text-[#9AA3B2] hover:text-white'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Row 3: Properties (Palette, Motion, Scale, Overlays, 3D Camera/Lighting) */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-3">
            {/* Palette Swatches */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#9AA3B2]">Palette</span>
              <div className="flex items-center gap-1.5">
                {STUDIO_PALETTES.map((pal) => {
                  const active = pal.id === scene.paletteId;
                  return (
                    <button
                      key={pal.id}
                      type="button"
                      title={pal.name}
                      aria-label={`Select ${pal.name} palette`}
                      onClick={() => onUpdateScene({ paletteId: pal.id })}
                      className={`h-6 w-6 rounded-md border transition-transform ${
                        active
                          ? 'scale-110 border-white ring-2 ring-indigo-500/60'
                          : 'border-white/20 hover:scale-105'
                      }`}
                      style={{
                        background: `linear-gradient(135deg, ${pal.primary} 50%, ${pal.secondary} 50%)`,
                      }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Sliders: Motion & Scale */}
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-xs text-[#9AA3B2]">
                <span className="whitespace-nowrap">Motion</span>
                <input
                  type="range"
                  min={0.3}
                  max={1.8}
                  step={0.05}
                  value={scene.intensity}
                  onChange={(e) => onUpdateScene({ intensity: Number(e.target.value) })}
                  className="studio-slider w-20"
                />
                <span className="font-mono-tabular w-8 text-right text-[11px] text-[#CBD5E1]">
                  {scene.intensity.toFixed(1)}
                </span>
              </label>

              <label className="flex items-center gap-2 text-xs text-[#9AA3B2]">
                <span className="whitespace-nowrap">Scale</span>
                <input
                  type="range"
                  min={0.7}
                  max={1.35}
                  step={0.05}
                  value={scene.scale}
                  onChange={(e) => onUpdateScene({ scale: Number(e.target.value) })}
                  className="studio-slider w-20"
                />
                <span className="font-mono-tabular w-9 text-right text-[11px] text-[#CBD5E1]">
                  {Math.round(scene.scale * 100)}%
                </span>
              </label>
            </div>

            {/* Mode-Specific Controls & Toggles */}
            <div className="flex flex-wrap items-center gap-2">
              {scene.mode === '3d' && (
                <>
                  <div className="flex items-center gap-0.5 rounded-lg bg-[#0B0D11] p-0.5">
                    {CAMERA_OPTIONS.map((cam) => (
                      <button
                        key={cam.id}
                        type="button"
                        onClick={() => onUpdateScene({ cameraPreset: cam.id })}
                        className={`shrink-0 whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                          scene.cameraPreset === cam.id
                            ? 'bg-[#222736] text-white'
                            : 'text-[#9AA3B2] hover:text-white'
                        }`}
                      >
                        {cam.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-0.5 rounded-lg bg-[#0B0D11] p-0.5">
                    {LIGHTING_OPTIONS.map((light) => (
                      <button
                        key={light.id}
                        type="button"
                        onClick={() => onUpdateScene({ lightingPreset: light.id })}
                        className={`shrink-0 whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                          scene.lightingPreset === light.id
                            ? 'bg-[#222736] text-white'
                            : 'text-[#9AA3B2] hover:text-white'
                        }`}
                      >
                        {light.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => onUpdateScene({ wireframe: !scene.wireframe })}
                    aria-pressed={scene.wireframe}
                    className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      scene.wireframe
                        ? 'border-indigo-500/60 bg-indigo-500/15 text-indigo-300'
                        : 'border-white/10 bg-[#0B0D11] text-[#9AA3B2] hover:text-white'
                    }`}
                  >
                    Wireframe
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => onUpdateScene({ showLabels: !scene.showLabels })}
                aria-pressed={scene.showLabels}
                title="Toggle captions and annotations"
                className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  scene.showLabels
                    ? 'border-indigo-500/60 bg-indigo-500/15 text-indigo-300'
                    : 'border-white/10 bg-[#0B0D11] text-[#9AA3B2] hover:text-white'
                }`}
              >
                <Tag className="h-3.5 w-3.5" />
                <span>Labels</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateScene({ showGrid: !scene.showGrid })}
                aria-pressed={scene.showGrid}
                title="Toggle stage grid"
                className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  scene.showGrid
                    ? 'border-indigo-500/60 bg-indigo-500/15 text-indigo-300'
                    : 'border-white/10 bg-[#0B0D11] text-[#9AA3B2] hover:text-white'
                }`}
              >
                <Grid className="h-3.5 w-3.5" />
                <span>Grid</span>
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
