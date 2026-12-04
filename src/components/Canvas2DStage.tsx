import { useEffect, useRef } from 'react';
import { render2DSceneFrame } from '../engine/canvas2dRenderer';
import type { SceneConfig } from '../types/studio';

interface Canvas2DStageProps {
  sceneConfig: SceneConfig;
  currentTimeRef: React.MutableRefObject<number>;
  onCanvasReady: (canvas: HTMLCanvasElement | null) => void;
}

export function Canvas2DStage({
  sceneConfig,
  currentTimeRef,
  onCanvasReady,
}: Canvas2DStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const configRef = useRef(sceneConfig);

  useEffect(() => {
    configRef.current = sceneConfig;
  }, [sceneConfig]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    onCanvasReady(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const syncSize = () => {
      width = Math.max(1, Math.floor(container.clientWidth));
      height = Math.max(1, Math.floor(container.clientHeight));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    syncSize();

    const resizeObserver = new ResizeObserver(() => {
      syncSize();
    });
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;

    const renderLoop = () => {
      if (disposed) return;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      render2DSceneFrame(ctx, width, height, currentTimeRef.current, configRef.current);
      ctx.restore();
      frameId = requestAnimationFrame(renderLoop);
    };

    frameId = requestAnimationFrame(renderLoop);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      onCanvasReady(null);
    };
  }, [currentTimeRef, onCanvasReady]);

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-[#0B0D11]">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
