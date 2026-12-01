'use client';

/**
 * Page-wide ambient backdrop: dark perspective grid that slowly drifts,
 * soft lime fog, grain and a vignette. Pure CSS (no WebGL) so it costs
 * almost nothing — the real 3D lives in the hero (HeroVisual / Scene3D).
 */
export function Background3D() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-bg-0">
      {/* lime fog: top-right bloom + faint floor glow */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(60% 50% at 78% 8%, rgb(var(--lime) / 0.10), transparent 70%),
            radial-gradient(45% 35% at 12% 30%, rgb(var(--lime-soft) / 0.05), transparent 70%),
            radial-gradient(80% 40% at 50% 110%, rgb(var(--lime) / 0.07), transparent 70%)
          `,
        }}
      />

      {/* perspective floor grid */}
      <div
        className="absolute inset-x-0 bottom-0 h-[70vh]"
        style={{ perspective: '600px', perspectiveOrigin: '50% 0%' }}
      >
        <div
          className="absolute -inset-x-1/2 top-0 h-[160%] origin-top motion-safe:animate-[grid-drift_6s_linear_infinite]"
          style={{
            transform: 'rotateX(62deg)',
            backgroundImage: `
              linear-gradient(to right, rgb(var(--lime) / 0.09) 1px, transparent 1px),
              linear-gradient(to bottom, rgb(var(--lime) / 0.09) 1px, transparent 1px)
            `,
            backgroundSize: '48px 48px',
            maskImage: 'linear-gradient(to bottom, transparent 0%, black 35%, black 60%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 35%, black 60%, transparent 100%)',
          }}
        />
      </div>

      {/* flat blueprint grid near the top, faded */}
      <div
        className="absolute inset-0 bg-blueprint-grid opacity-60"
        style={{
          maskImage: 'radial-gradient(ellipse 70% 50% at 50% 0%, black 10%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse 70% 50% at 50% 0%, black 10%, transparent 75%)',
        }}
      />

      <div className="absolute inset-0 bg-noise-overlay opacity-60 mix-blend-overlay" />

      {/* vignette protects text contrast */}
      <div className="absolute inset-0" style={{ boxShadow: 'inset 0 0 180px rgb(0 0 0 / 0.85)' }} />
    </div>
  );
}
