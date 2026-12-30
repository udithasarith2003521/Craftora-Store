'use client';

import { useEffect, useState } from 'react';

export interface DeviceTier {
  /** true until the first client effect runs (SSR-safe default = "lite") */
  ready: boolean;
  reducedMotion: boolean;
  /** mouse / trackpad present */
  finePointer: boolean;
  /** phones, tablets, few CPU cores, low memory or data-saver */
  lowPower: boolean;
  /** too weak (or data-saver on) for any WebGL, even the lite scene */
  minimal: boolean;
  webgl: boolean;
}

const LITE: DeviceTier = {
  ready: false,
  reducedMotion: true,
  finePointer: false,
  lowPower: true,
  minimal: true,
  webgl: false,
};

let webglCache: boolean | null = null;
function detectWebGL() {
  if (webglCache !== null) return webglCache;
  try {
    const c = document.createElement('canvas');
    webglCache = Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    webglCache = false;
  }
  return webglCache;
}

/** One place to decide how much motion / 3D a device gets. */
export function useDeviceTier(): DeviceTier {
  const [tier, setTier] = useState<DeviceTier>(LITE);

  useEffect(() => {
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fp = window.matchMedia('(hover: hover) and (pointer: fine)');

    const compute = () => {
      const nav = navigator as Navigator & {
        deviceMemory?: number;
        connection?: { saveData?: boolean };
      };
      const cores = nav.hardwareConcurrency ?? 8;
      const memory = nav.deviceMemory ?? 8;
      const saveData = Boolean(nav.connection?.saveData);
      const small = window.innerWidth < 768;
      setTier({
        ready: true,
        reducedMotion: rm.matches,
        finePointer: fp.matches,
        lowPower: small || !fp.matches || cores <= 4 || memory <= 4 || saveData,
        minimal: saveData || cores <= 2 || memory <= 2,
        webgl: detectWebGL(),
      });
    };

    compute();
    rm.addEventListener('change', compute);
    fp.addEventListener('change', compute);
    return () => {
      rm.removeEventListener('change', compute);
      fp.removeEventListener('change', compute);
    };
  }, []);

  return tier;
}
