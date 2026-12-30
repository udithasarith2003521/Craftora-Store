'use client';

/**
 * The miniature Craftora store (public/models/craftora-store.glb).
 * Regenerate the model with `node scripts/build-store-model.mjs`.
 *
 * Scrolling opens the doors, spreads the layers sign and floats the products out.
 */

import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';

export const STORE_MODEL_URL = '/models/craftora-store.glb';

/** Values shared by the camera and the model, damped once per frame by the rig. */
export interface Motion {
  scroll: number;
  x: number;
  y: number;
  /** 0 → 1 opening move */
  intro: number;
}

/** Where each product drifts to at full scroll, relative to its shelf position. */
const PRODUCT_DRIFT: [number, number, number][] = [
  [-1.5, 0.5, 2.6],
  [0.1, 0.1, 3.0],
  [1.5, 0.35, 2.7],
  [-1.0, 0.75, 2.9],
  [0.35, 0.8, 2.5],
  [1.1, 0.95, 3.0],
  [-0.75, 0.0, 2.3],
  [0.9, -0.1, 2.1],
];

/** Glass doors: hinge distance from the centre line and half the door width. */
const DOOR = { hinge: 1.14, half: 0.565, z: 0.93 };

const { smoothstep, lerp } = THREE.MathUtils;

function createMaterials(rim: string, body: string, glow: number): Record<string, THREE.Material> {
  return {
    Body: new THREE.MeshStandardMaterial({ color: body, metalness: 0.6, roughness: 0.26, envMapIntensity: 1.5 }),
    Panel: new THREE.MeshStandardMaterial({ color: '#25282b', metalness: 0.45, roughness: 0.42 }),
    Chrome: new THREE.MeshStandardMaterial({ color: '#cfd4d8', metalness: 1, roughness: 0.22 }),
    // emissive above 1 is what the bloom pass picks up
    Trim: new THREE.MeshStandardMaterial({ color: '#000000', emissive: rim, emissiveIntensity: glow }),
    Glass: new THREE.MeshStandardMaterial({
      color: '#dfffb0',
      metalness: 0.2,
      roughness: 0.04,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
      envMapIntensity: 2,
    }),
  };
}

interface StoreModelProps {
  motion: MutableRefObject<Motion>;
  rim: string;
  body: string;
  /** strength of the lime light strips */
  glow: number;
}

export function StoreModel({ motion, rim, body, glow }: StoreModelProps) {
  // no Draco in this file, so skip the decoder that drei would fetch from a CDN
  const gltf = useGLTF(STORE_MODEL_URL, false);
  const materials = useMemo(() => createMaterials(rim, body, glow), [rim, body, glow]);
  const group = useRef<THREE.Group>(null);

  const { scene, parts } = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.material = materials[(mesh.material as THREE.Material).name] ?? mesh.material;
      }
    });
    const find = (prefix: string) => {
      const found: { node: THREE.Object3D; home: THREE.Vector3 }[] = [];
      clone.traverse((o) => {
        if (new RegExp(`^${prefix}\\d+$`).test(o.name)) found.push({ node: o, home: o.position.clone() });
      });
      return found.sort((a, b) => a.node.name.localeCompare(b.node.name));
    };
    return {
      scene: clone,
      parts: {
        doorL: clone.getObjectByName('Door_L'),
        doorR: clone.getObjectByName('Door_R'),
        signs: find('Sign_'),
        products: find('Product_'),
      },
    };
  }, [gltf.scene, materials]);

  useEffect(() => () => Object.values(materials).forEach((m) => m.dispose()), [materials]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const { scroll, intro } = motion.current;

    if (group.current) group.current.position.y = -1.35 + Math.sin(t * 0.7) * 0.05 - (1 - intro) * 0.8;

    // doors stand slightly ajar and swing outwards on their hinges while scrolling
    const swing = 0.3 * intro + smoothstep(scroll, 0, 0.45) * 1.35;
    const doorX = DOOR.hinge - Math.cos(swing) * DOOR.half;
    const doorZ = DOOR.z + Math.sin(swing) * DOOR.half;
    parts.doorL?.position.set(-doorX, parts.doorL.position.y, doorZ);
    parts.doorR?.position.set(doorX, parts.doorR.position.y, doorZ);
    if (parts.doorL) parts.doorL.rotation.y = -swing;
    if (parts.doorR) parts.doorR.rotation.y = swing;

    parts.signs.forEach(({ node, home }, i) => {
      node.position.y = home.y + Math.sin(t * 1.1 + i * 0.7) * 0.035 + scroll * i * 0.14;
      node.rotation.y = Math.sin(t * 0.4 + i * 0.8) * 0.12 + scroll * Math.PI * 0.5 * (i + 1) * 0.5;
    });

    parts.products.forEach(({ node, home }, i) => {
      const drift = PRODUCT_DRIFT[i % PRODUCT_DRIFT.length];
      // leave through the doorway first (z), then fan out (x / y)
      const out = smoothstep(scroll, 0.12 + i * 0.025, 0.7 + i * 0.03);
      const fan = out * out;
      const float = Math.sin(t * 0.9 + i * 1.3) * (0.012 + fan * 0.07);
      node.position.set(
        lerp(home.x, drift[0], fan),
        home.y + drift[1] * fan + float,
        home.z + drift[2] * out
      );
      node.rotation.y = fan * (t * 0.35 + i) + Math.sin(t * 0.6 + i) * 0.15;
      node.rotation.x = fan * Math.sin(t * 0.5 + i) * 0.3;
      node.scale.setScalar(1 + fan * 0.35);
    });
  });

  return (
    <group ref={group}>
      <primitive object={scene} />
    </group>
  );
}
