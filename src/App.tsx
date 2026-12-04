import { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas2DStage } from './components/Canvas2DStage';
import { ExportModal } from './components/ExportModal';
import { StudioDock } from './components/StudioDock';
import { ThreeStage } from './components/ThreeStage';
import { TopBar } from './components/TopBar';
import {
  buildSceneFromPrompt,
  createSceneFromPreset,
  getPresetsByMode,
} from './data/presets';
import type { SceneConfig, ScenePresetId, StudioMode } from './types/studio';

export function App() {
  const [scene, setScene] = useState<SceneConfig>(() => createSceneFromPreset('celestial-orrery'));
  const [isPlaying, setIsPlaying] = useState(true);
  const [isLooping, setIsLooping] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [displayTime, setDisplayTime] = useState(0);
  const [isDockCollapsed, setIsDockCollapsed] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);

  // High-frequency ref clock read directly by both Canvas2D and Three.js renderers
  const currentTimeRef = useRef(0);
  const activeCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleCanvasReady = useCallback((canvas: HTMLCanvasElement | null) => {
    activeCanvasRef.current = canvas;
  }, []);

  // Shared animation master clock
  useEffect(() => {
    if (!isPlaying) return;

    let rafId = 0;
    let lastNow = performance.now();
    let lastUiSync = lastNow;

    const step = (now: number) => {
      const dt = Math.min(0.1, (now - lastNow) / 1000);
      lastNow = now;

      let nextTime = currentTimeRef.current + dt * playbackSpeed;
      if (nextTime >= scene.duration) {
        if (isLooping) {
          nextTime = nextTime % scene.duration;
        } else {
          nextTime = scene.duration;
          currentTimeRef.current = nextTime;
          setDisplayTime(nextTime);
          setIsPlaying(false);
          return;
        }
      }

      currentTimeRef.current = nextTime;

      // Sync React scrubber UI at ~24fps to avoid excessive React re-renders while canvas runs at 60fps
      if (now - lastUiSync >= 40) {
        lastUiSync = now;
        setDisplayTime(nextTime);
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, isLooping, playbackSpeed, scene.duration]);

  // Keyboard shortcuts: Space = Play/Pause, H = Hide/Show dock, R = Restart
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      } else if (e.key === 'h' || e.key === 'H') {
        setIsDockCollapsed((prev) => !prev);
      } else if (e.key === 'r' || e.key === 'R') {
        currentTimeRef.current = 0;
        setDisplayTime(0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSelectMode = useCallback((mode: StudioMode) => {
    const firstPreset = getPresetsByMode(mode)[0];
    if (!firstPreset) return;
    currentTimeRef.current = 0;
    setDisplayTime(0);
    setScene(createSceneFromPreset(firstPreset.id));
    setIsPlaying(true);
  }, []);

  const handleSelectPreset = useCallback((presetId: ScenePresetId) => {
    currentTimeRef.current = 0;
    setDisplayTime(0);
    setScene(createSceneFromPreset(presetId));
    setIsPlaying(true);
  }, []);

  const handleUpdateScene = useCallback((patch: Partial<SceneConfig>) => {
    setScene((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleApplyPrompt = useCallback((prompt: string) => {
    currentTimeRef.current = 0;
    setDisplayTime(0);
    setScene((prev) => buildSceneFromPrompt(prompt, prev));
    setIsPlaying(true);
  }, []);

  const handleSeek = useCallback((time: number) => {
    currentTimeRef.current = time;
    setDisplayTime(time);
  }, []);

  const handleRestart = useCallback(() => {
    currentTimeRef.current = 0;
    setDisplayTime(0);
    setIsPlaying(true);
  }, []);

  const handleAddKeyframe = useCallback(() => {
    const t = Number(currentTimeRef.current.toFixed(2));
    setScene((prev) => {
      const nextIndex = prev.keyframes.length + 1;
      const filtered = prev.keyframes.filter((k) => Math.abs(k.time - t) > 0.08);
      return {
        ...prev,
        keyframes: [
          ...filtered,
          {
            id: `kf-${Date.now()}`,
            time: t,
            intensity: Number(prev.intensity.toFixed(2)),
            scale: Number(prev.scale.toFixed(2)),
            rotationOffset: Number(((t / prev.duration) * Math.PI * 0.5).toFixed(2)),
            label: `Key ${nextIndex}`,
          },
        ].sort((a, b) => a.time - b.time),
      };
    });
  }, []);

  const handleRemoveKeyframe = useCallback((id: string) => {
    setScene((prev) => ({
      ...prev,
      keyframes: prev.keyframes.filter((k) => k.id !== id),
    }));
  }, []);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#0B0D11] text-[#F3F5F8]">
      <TopBar
        activeMode={scene.mode}
        onSelectMode={handleSelectMode}
        onOpenExport={() => setIsExportOpen(true)}
      />

      <main className="relative flex-1 overflow-hidden">
        {scene.mode === '3d' ? (
          <ThreeStage
            sceneConfig={scene}
            currentTimeRef={currentTimeRef}
            isPlaying={isPlaying}
            onCanvasReady={handleCanvasReady}
          />
        ) : (
          <Canvas2DStage
            sceneConfig={scene}
            currentTimeRef={currentTimeRef}
            onCanvasReady={handleCanvasReady}
          />
        )}

        <StudioDock
          scene={scene}
          currentTime={displayTime}
          isPlaying={isPlaying}
          isLooping={isLooping}
          playbackSpeed={playbackSpeed}
          isCollapsed={isDockCollapsed}
          onToggleCollapse={() => setIsDockCollapsed((prev) => !prev)}
          onTogglePlay={() => setIsPlaying((prev) => !prev)}
          onRestart={handleRestart}
          onToggleLoop={() => setIsLooping((prev) => !prev)}
          onChangeSpeed={setPlaybackSpeed}
          onSeek={handleSeek}
          onSelectPreset={handleSelectPreset}
          onUpdateScene={handleUpdateScene}
          onApplyPrompt={handleApplyPrompt}
          onAddKeyframe={handleAddKeyframe}
          onRemoveKeyframe={handleRemoveKeyframe}
        />
      </main>

      <ExportModal
        isOpen={isExportOpen}
        sceneTitle={scene.title}
        duration={scene.duration}
        getCanvas={() => activeCanvasRef.current}
        onStartRecordingPlayback={handleRestart}
        onClose={() => setIsExportOpen(false)}
      />
    </div>
  );
}

export default App;
