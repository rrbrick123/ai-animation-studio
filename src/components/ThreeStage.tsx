import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { evaluateKeyframes, getPaletteById } from '../data/presets';
import {
  apply3DLightingPreset,
  buildProcedural3DModel,
  createContactShadowTexture,
  type ProceduralModelRig,
} from '../engine/threeSceneBuilder';
import type { CameraPreset3D, SceneConfig } from '../types/studio';

interface ThreeStageProps {
  sceneConfig: SceneConfig;
  currentTimeRef: React.MutableRefObject<number>;
  isPlaying: boolean;
  onCanvasReady: (canvas: HTMLCanvasElement | null) => void;
}

const CAMERA_PRESETS: Record<CameraPreset3D, { pos: [number, number, number]; target: [number, number, number] }> = {
  hero: { pos: [4.6, 3.1, 5.4], target: [0, 1.55, 0] },
  top: { pos: [0.1, 7.6, 2.2], target: [0, 1.35, 0] },
  side: { pos: [6.4, 2.0, 0.2], target: [0, 1.55, 0] },
  closeup: { pos: [2.4, 2.35, 2.7], target: [0, 1.75, 0] },
};

const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function ThreeStage({
  sceneConfig,
  currentTimeRef,
  isPlaying,
  onCanvasReady,
}: ThreeStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const configRef = useRef(sceneConfig);
  const playingRef = useRef(isPlaying);
  const activeCameraPresetRef = useRef<CameraPreset3D | null>(sceneConfig.cameraPreset);

  // Refs to live Three.js handles so React updates never tear down the WebGLRenderer
  const threeHandlesRef = useRef<{
    scene: THREE.Scene;
    keyLight: THREE.DirectionalLight;
    rimLight: THREE.DirectionalLight;
    hemiLight: THREE.HemisphereLight;
    gridHelper: THREE.GridHelper;
    rig: ProceduralModelRig | null;
    currentPresetKey: string;
  } | null>(null);

  useEffect(() => {
    configRef.current = sceneConfig;
    const handles = threeHandlesRef.current;
    if (!handles) return;

    apply3DLightingPreset(
      sceneConfig.lightingPreset,
      handles.scene,
      handles.keyLight,
      handles.rimLight,
      handles.hemiLight
    );
    handles.gridHelper.visible = sceneConfig.showGrid;

    const nextKey = `${sceneConfig.presetId}:${sceneConfig.paletteId}`;
    if (handles.currentPresetKey !== nextKey) {
      if (handles.rig) {
        handles.scene.remove(handles.rig.root);
        handles.rig.dispose();
      }
      const nextRig = buildProcedural3DModel(
        sceneConfig.presetId,
        getPaletteById(sceneConfig.paletteId)
      );
      nextRig.setWireframe(sceneConfig.wireframe);
      handles.scene.add(nextRig.root);
      handles.rig = nextRig;
      handles.currentPresetKey = nextKey;
    } else if (handles.rig) {
      handles.rig.setWireframe(sceneConfig.wireframe);
    }
  }, [sceneConfig]);

  useEffect(() => {
    activeCameraPresetRef.current = sceneConfig.cameraPreset;
  }, [sceneConfig.cameraPreset]);

  useEffect(() => {
    playingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);
    onCanvasReady(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();

    // Mandatory studio reflection environment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    const initialCam = CAMERA_PRESETS[configRef.current.cameraPreset];
    camera.position.set(...initialCam.pos);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...initialCam.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.2;
    controls.maxDistance = 14;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    const cancelCameraPreset = () => {
      activeCameraPresetRef.current = null;
    };
    controls.addEventListener('start', cancelCameraPreset);

    // 3-Point studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0xc7d2fe, 0x1e222d, 0.8);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.4);
    keyLight.position.set(5.5, 8.5, 5.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 24;
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 1.25);
    rimLight.position.set(-5.5, 4.5, -5.5);
    scene.add(rimLight);

    apply3DLightingPreset(
      configRef.current.lightingPreset,
      scene,
      keyLight,
      rimLight,
      hemiLight
    );

    // Studio floor + soft contact shadow grounding
    const floorGeo = new THREE.PlaneGeometry(40, 40);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x10131a,
      roughness: 0.88,
      metalness: 0.12,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.005;
    floor.receiveShadow = true;
    scene.add(floor);

    const shadowTex = createContactShadowTexture();
    const contactShadowGeo = new THREE.PlaneGeometry(4.4, 4.4);
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    });
    const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.004;
    scene.add(contactShadow);

    const gridHelper = new THREE.GridHelper(18, 24, 0x334155, 0x1e2533);
    gridHelper.position.y = 0.012;
    gridHelper.visible = configRef.current.showGrid;
    scene.add(gridHelper);

    const initialRig = buildProcedural3DModel(
      configRef.current.presetId,
      getPaletteById(configRef.current.paletteId)
    );
    initialRig.setWireframe(configRef.current.wireframe);
    scene.add(initialRig.root);

    threeHandlesRef.current = {
      scene,
      keyLight,
      rimLight,
      hemiLight,
      gridHelper,
      rig: initialRig,
      currentPresetKey: `${configRef.current.presetId}:${configRef.current.paletteId}`,
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nextW = Math.max(1, Math.floor(entry.contentRect.width));
      const nextH = Math.max(1, Math.floor(entry.contentRect.height));
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    });
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;
    let lastPerf = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min(0.1, (now - lastPerf) / 1000);
      lastPerf = now;

      const cfg = configRef.current;
      const handles = threeHandlesRef.current;

      // Smooth damped camera preset transitions
      const presetKey = activeCameraPresetRef.current;
      if (presetKey) {
        const preset = CAMERA_PRESETS[presetKey];
        _targetCamPos.set(...preset.pos);
        _targetLookAt.set(...preset.target);
        const lambda = 5.5;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, lambda, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, lambda, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, lambda, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLookAt.x, lambda, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLookAt.y, lambda, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLookAt.z, lambda, dt);

        if (
          camera.position.distanceToSquared(_targetCamPos) < 0.0005 &&
          controls.target.distanceToSquared(_targetLookAt) < 0.0005
        ) {
          activeCameraPresetRef.current = null;
        }
      }

      controls.update();

      if (handles?.rig) {
        const t = currentTimeRef.current;
        const track = evaluateKeyframes(cfg.keyframes, t, cfg.intensity, cfg.scale);
        handles.rig.update(t, track.intensity, track.scale, track.rotationOffset);
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', cancelCameraPreset);
      controls.dispose();
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      if (threeHandlesRef.current?.rig) {
        threeHandlesRef.current.rig.dispose();
      }
      threeHandlesRef.current = null;
      floorGeo.dispose();
      floorMat.dispose();
      contactShadowGeo.dispose();
      contactShadowMat.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
      onCanvasReady(null);
    };
  }, [currentTimeRef, onCanvasReady]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0D1017]">
      <div ref={containerRef} className="h-full w-full" />

      {sceneConfig.showLabels && (
        <div className="pointer-events-none absolute top-5 left-6 z-10 max-w-md select-none">
          <p className="text-sm font-semibold tracking-tight text-[#F3F5F8]">{sceneConfig.caption}</p>
          <p className="font-mono-tabular mt-0.5 text-xs text-[#9AA3B2]">
            Drag to orbit · Scroll to zoom · Right-drag to pan
          </p>
        </div>
      )}

      {contextLost && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#0D1017]/95 p-6 text-center">
          <div className="max-w-sm">
            <h2 className="text-base font-semibold text-[#F3F5F8]">WebGL context paused</h2>
            <p className="mt-1 text-sm text-[#9AA3B2]">
              The browser paused 3D rendering. Refresh or switch to a 2D mode to continue animating.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
