'use client';

import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { useDeviceTier } from '@/lib/use-device-tier';

const Scene3D = dynamic(() => import('@/components/store/three/Scene3D'), {
  ssr: false,
  loading: () => null,
});

class WebGLBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: Error) {
    console.warn('Scene3D fell back to static visual:', err.message);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** Static stacked-layers mark — used while 3D loads, and for reduced motion / data-saver / no WebGL. */
export function StaticLayers({ animate = true }: { animate?: boolean }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="absolute h-[70%] w-[70%] rounded-full bg-lime/10 blur-[90px]" />
      <svg
        viewBox="0 0 300 300"
        className={`relative h-[78%] w-[78%] max-w-[420px] ${animate ? 'motion-safe:animate-[float_7s_ease-in-out_infinite]' : ''}`}
        aria-hidden
      >
        <defs>
          <linearGradient id="plate" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1c1c1c" />
            <stop offset="1" stopColor="#060606" />
          </linearGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>
        {[
          { y: 205, w: 125, o: 0.55 },
          { y: 160, w: 105, o: 0.75 },
          { y: 115, w: 85, o: 1 },
        ].map((p, i) => {
          const d = `M150 ${p.y - p.w * 0.45} L${150 + p.w} ${p.y} L150 ${p.y + p.w * 0.45} L${150 - p.w} ${p.y} Z`;
          return (
            <g key={i}>
              <path d={d} fill="url(#plate)" />
              <path d={d} fill="none" style={{ stroke: 'rgb(var(--lime))' }} strokeOpacity={p.o * 0.5} strokeWidth="3" filter="url(#glow)" />
              <path d={d} fill="none" style={{ stroke: 'rgb(var(--lime))' }} strokeOpacity={p.o} strokeWidth="1.2" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/**
 * Lazy-loads the WebGL scene after first paint (lite version on phones),
 * pauses it when off-screen or the tab is hidden.
 */
export function HeroVisual({ className = '' }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const tier = useDeviceTier();
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [mountScene, setMountScene] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);

  const use3D = tier.ready && tier.webgl && !tier.reducedMotion && !tier.minimal;

  // defer the heavy chunk until the browser is idle (keeps LCP fast)
  useEffect(() => {
    if (!use3D) return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number };
    const id = w.requestIdleCallback
      ? w.requestIdleCallback(() => setMountScene(true), { timeout: 1500 })
      : window.setTimeout(() => setMountScene(true), 300);
    return () => {
      if (!w.requestIdleCallback) window.clearTimeout(id);
    };
  }, [use3D]);

  useEffect(() => {
    if (!use3D) return;
    const el = wrap.current;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '100px' });
    if (el) io.observe(el);
    const onVis = () => setTabVisible(!document.hidden);
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return; // parallax is for the mouse; touch scrolls
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointermove', onMove);
    };
  }, [use3D]);

  return (
    <div ref={wrap} className={className} aria-hidden>
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{ opacity: sceneReady ? 0 : 1 }}
      >
        <StaticLayers animate={!tier.reducedMotion} />
      </div>

      {use3D && mountScene && (
        <div
          className="absolute inset-0 transition-opacity duration-1000"
          style={{
            opacity: sceneReady ? 1 : 0,
            // feather the canvas edges so it melts into the page background (no visible box)
            maskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 55%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 55%, transparent 100%)',
          }}
        >
          <WebGLBoundary fallback={<StaticLayers />}>
            <Scene3D
              pointer={pointer}
              active={inView && tabVisible}
              lite={tier.lowPower}
              onReady={() => setSceneReady(true)}
            />
          </WebGLBoundary>
        </div>
      )}
    </div>
  );
}
