'use client';

/**
 * Hero 3D centrepiece: a miniature Craftora store (GLB) with cinematic lighting,
 * a scroll-driven camera, pointer parallax and drifting particles.
 *
 * Tweak the look here:
 *   - SHOT: camera angle / distance / height at the top of the page and fully scrolled
 *   - colours come from the --scene-rim / --scene-body CSS variables (globals.css)
 *   - what the store itself does on scroll lives in StoreModel.tsx
 */

import { Suspense, useMemo, useRef, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, PerformanceMonitor, Sparkles } from '@react-three/drei';
import { Bloom, EffectComposer, SMAA, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { StoreModel, type Motion } from '@/components/store/three/StoreModel';

export interface Scene3DProps {
  /** pointer position in -1..1 (window space) */
  pointer: MutableRefObject<{ x: number; y: number }>;
  /** render loop on/off (off-screen or hidden tab) */
  active: boolean;
  /** phones / low-power: fewer particles, lower resolution, no bloom */
  lite?: boolean;
  /** called once, after the model has actually been drawn */
  onReady?: () => void;
}

/** Orbit shots around the store; angle in radians, 0 = straight in front. */
const SHOT = {
  top: { angle: 0.62, distance: 13.6, height: 3.6, lookY: 0.25 },
  scrolled: { angle: -0.34, distance: 12.4, height: 2.0, lookY: 0.0 },
};
const FOV = 32;
/** Share of the viewport height to scroll for the full move (the store is still in view then). */
const SCROLL_RANGE = 0.42;
const INTRO_SECONDS = 2.4;

const { damp, lerp, clamp } = THREE.MathUtils;

function cssColor(name: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

/** Damps scroll + pointer into `motion`, then places the camera from it. */
function CameraRig({
  pointer,
  motion,
  onReady,
}: {
  pointer: Scene3DProps['pointer'];
  motion: MutableRefObject<Motion>;
  onReady?: () => void;
}) {
  const time = useRef(0);
  const frames = useRef(0);

  useFrame(({ camera, viewport, clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05); // no jump after the loop was paused
    const m = motion.current;

    const scroll = clamp(window.scrollY / (window.innerHeight * SCROLL_RANGE), 0, 1);
    m.scroll = damp(m.scroll, scroll, 5, delta);
    m.x = damp(m.x, pointer.current.x, 3, delta);
    m.y = damp(m.y, pointer.current.y, 3, delta);

    time.current = Math.min(time.current + delta, INTRO_SECONDS);
    m.intro = 1 - Math.pow(1 - time.current / INTRO_SECONDS, 4);

    const s = m.scroll * m.scroll * (3 - 2 * m.scroll);
    const drift = Math.sin(clock.elapsedTime * 0.22) * 0.07;
    const angle = lerp(SHOT.top.angle, SHOT.scrolled.angle, s) + (1 - m.intro) * 0.9 + drift + m.x * 0.2;
    // step back on narrow canvases so the store never gets cropped
    const fit = Math.max(1, 0.93 / viewport.aspect);
    const distance = (lerp(SHOT.top.distance, SHOT.scrolled.distance, s) + (1 - m.intro) * 5) * fit;

    camera.position.set(
      Math.sin(angle) * distance,
      lerp(SHOT.top.height, SHOT.scrolled.height, s) - m.y * 0.7,
      Math.cos(angle) * distance
    );
    camera.lookAt(m.x * 0.12, lerp(SHOT.top.lookY, SHOT.scrolled.lookY, s), 0);

    // a few frames in, shaders are compiled and the canvas can fade in
    if (++frames.current === 4) onReady?.();
  });

  return null;
}

export default function Scene3D({ pointer, active, lite = false, onReady }: Scene3DProps) {
  const { rim, body } = useMemo(
    () => ({ rim: cssColor('--scene-rim', '#c6ff00'), body: cssColor('--scene-body', '#0b0b0b') }),
    []
  );
  const motion = useRef<Motion>({ scroll: 0, x: 0, y: 0, intro: 0 });
  const maxDpr = lite ? 1.5 : 1.75;
  const [dpr, setDpr] = useState(maxDpr);

  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, dpr]}
      camera={{ position: [8, 4, 12], fov: FOV, near: 1, far: 40 }}
      // with bloom on, the composer renders offscreen and canvas antialiasing is wasted
      gl={{ antialias: lite, alpha: true, stencil: false, powerPreference: 'high-performance' }}
      style={{ pointerEvents: 'none' }}
      aria-hidden
    >
      {/* drop resolution on devices that cannot hold the frame rate */}
      <PerformanceMonitor
        flipflops={2}
        onChange={({ factor }) => setDpr(Math.round(lerp(1, maxDpr, factor) * 4) / 4)}
        onFallback={() => setDpr(1)}
        factor={1}
      />

      {/* cinematic setup: soft white key, two lime rims from behind, warm shop interior */}
      <ambientLight intensity={0.2} />
      <directionalLight position={[5, 7, 6]} intensity={2.2} color="#fff6e8" />
      <pointLight position={[-4.5, 2.5, -4]} intensity={70} color={rim} distance={14} />
      <pointLight position={[4.5, 0.5, -4]} intensity={35} color={rim} distance={12} />
      <pointLight position={[0, 0.5, 0.3]} intensity={9} color="#fff1cf" distance={4.5} />

      {/* studio reflections, baked once from shapes (no HDR download) */}
      <Environment resolution={lite ? 64 : 128} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 5, -2]} scale={[10, 2, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={3} position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[6, 1.2, 1]} color={rim} />
        <Lightformer form="rect" intensity={1.4} position={[5, 3, 3]} rotation-y={-Math.PI / 2} scale={[4, 3, 1]} color="#ffffff" />
      </Environment>

      <Suspense fallback={null}>
        <CameraRig pointer={pointer} motion={motion} onReady={onReady} />
        <StoreModel motion={motion} rim={rim} body={body} glow={lite ? 0.75 : 1.7} />
      </Suspense>

      <Sparkles
        count={lite ? 28 : 70}
        scale={[8, 5.5, 6]}
        size={lite ? 1.8 : 2.4}
        speed={0.25}
        opacity={0.5}
        color={rim}
      />

      {!lite && (
        <EffectComposer multisampling={4}>
          <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.2} intensity={0.55} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          {/* after tone mapping: smooths the very bright strips MSAA cannot */}
          <SMAA />
        </EffectComposer>
      )}
    </Canvas>
  );
}
