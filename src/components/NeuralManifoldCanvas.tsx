import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export type ManifoldRegime = 'unshared' | 'fb_shift' | 'repaired';

interface Props {
  regime: ManifoldRegime;
}

export const NeuralManifoldCanvas: React.FC<Props> = ({ regime }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const regimeRef = useRef<ManifoldRegime>(regime);
  regimeRef.current = regime;
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = container.clientWidth || 560;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 0.2, 7.6);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const COUNT = 4000;
    const posUnshared = new Float32Array(COUNT * 3);
    const posShift = new Float32Array(COUNT * 3);
    const posRepaired = new Float32Array(COUNT * 3);
    const currPos = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const scales = new Float32Array(COUNT);

    const bone = new THREE.Color('#EFEAE0');
    const silver = new THREE.Color('#A7A298');
    const ochre = new THREE.Color('#D9822B');
    const ember = new THREE.Color('#F0A652');

    let seed = 20261231;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const gauss = () => {
      const u1 = Math.max(1e-6, rand());
      const u2 = rand();
      return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    };

    for (let i = 0; i < COUNT; i++) {
      const isReal = i < COUNT * 0.5;
      const sign = isReal ? -1 : 1;
      const gx = gauss();
      const gy = gauss();
      const gz = gauss();

      posUnshared[i * 3] = sign * 1.85 + gx * 0.55;
      posUnshared[i * 3 + 1] = sign * 0.28 + gy * 0.85;
      posUnshared[i * 3 + 2] = gz * 0.72;

      posShift[i * 3] = sign * 0.42 + gx * 0.95 + (isReal ? 0.35 : -0.25);
      posShift[i * 3 + 1] = gy * 1.05;
      posShift[i * 3 + 2] = gz * 0.92;

      posRepaired[i * 3] = sign * 1.42 + gx * 0.66;
      posRepaired[i * 3 + 1] = sign * 0.45 + gy * 0.82;
      posRepaired[i * 3 + 2] = gz * 0.74;

      currPos[i * 3] = posUnshared[i * 3];
      currPos[i * 3 + 1] = posUnshared[i * 3 + 1];
      currPos[i * 3 + 2] = posUnshared[i * 3 + 2];

      const c = isReal
        ? bone.clone().lerp(silver, rand() * 0.6)
        : ochre.clone().lerp(ember, rand() * 0.5);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
      scales[i] = 0.7 + rand() * 1.6;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(currPos, 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
      vertexShader: `
        attribute vec3 aColor;
        attribute float aScale;
        varying vec3 vColor;
        varying float vAlpha;
        uniform float uPixelRatio;

        void main() {
          vColor = aColor;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = aScale * uPixelRatio * (15.5 / max(1.8, -mv.z));
          vAlpha = smoothstep(13.0, 2.2, -mv.z) * 0.88;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float core = smoothstep(0.5, 0.08, d);
          gl_FragColor = vec4(vColor, core * vAlpha);
        }
      `,
    });

    const cloud = new THREE.Points(geometry, material);
    const rig = new THREE.Group();
    rig.add(cloud);

    const planeGeo = new THREE.PlaneGeometry(0.02, 3.6, 1, 1);
    const planeMat = new THREE.MeshBasicMaterial({
      color: 0xf0ece3,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    });
    const boundaryLine = new THREE.Mesh(planeGeo, planeMat);
    rig.add(boundaryLine);

    const ringGeo = new THREE.RingGeometry(2.15, 2.165, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xd9822b,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.y = Math.PI * 0.5;
    rig.add(ring);

    const eqGeo = new THREE.RingGeometry(3.05, 3.065, 120);
    const eqMat = new THREE.MeshBasicMaterial({
      color: 0xf0ece3,
      transparent: true,
      opacity: 0.1,
      side: THREE.DoubleSide,
    });
    const eq = new THREE.Mesh(eqGeo, eqMat);
    eq.rotation.x = Math.PI * 0.48;
    rig.add(eq);

    scene.add(rig);

    // Real inertial pointer drag-to-orbit + gentle ambient drift
    const orbit = {
      isDown: false,
      lastX: 0,
      lastY: 0,
      rotY: 0.22,
      rotX: 0.16,
      velY: 0,
      velX: 0,
      hoverX: 0,
      hoverY: 0,
    };

    const el = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      orbit.isDown = true;
      orbit.lastX = e.clientX;
      orbit.lastY = e.clientY;
      setDragging(true);
      el.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      orbit.hoverX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      orbit.hoverY = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
      if (!orbit.isDown) return;
      const dx = e.clientX - orbit.lastX;
      const dy = e.clientY - orbit.lastY;
      orbit.lastX = e.clientX;
      orbit.lastY = e.clientY;
      orbit.velY = dx * 0.008;
      orbit.velX = dy * 0.006;
      orbit.rotY += orbit.velY;
      orbit.rotX = Math.max(-0.85, Math.min(0.85, orbit.rotX + orbit.velX));
    };

    const onPointerUp = () => {
      orbit.isDown = false;
      setDragging(false);
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    el.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);

      const targetArr =
        regimeRef.current === 'unshared'
          ? posUnshared
          : regimeRef.current === 'fb_shift'
            ? posShift
            : posRepaired;

      const attr = geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const lerpSpeed = reducedMotion ? 1.0 : 0.075;
      for (let i = 0; i < arr.length; i++) {
        arr[i] += (targetArr[i] - arr[i]) * lerpSpeed;
      }
      attr.needsUpdate = true;

      const targetBoundaryRotZ = regimeRef.current === 'repaired' ? -0.22 : 0.0;
      ring.rotation.x += (targetBoundaryRotZ - ring.rotation.x) * 0.08;
      boundaryLine.rotation.z += (targetBoundaryRotZ - boundaryLine.rotation.z) * 0.08;

      if (!orbit.isDown) {
        orbit.rotY += orbit.velY + (reducedMotion ? 0 : 0.0022);
        orbit.rotX = Math.max(-0.85, Math.min(0.85, orbit.rotX + orbit.velX));
        orbit.velY *= 0.93;
        orbit.velX *= 0.93;
      }

      rig.rotation.y = orbit.rotY + orbit.hoverX * 0.14;
      rig.rotation.x = orbit.rotX - orbit.hoverY * 0.1;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      geometry.dispose();
      material.dispose();
      planeGeo.dispose();
      planeMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      eqGeo.dispose();
      eqMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className={`at-webgl-mount ${dragging ? 'grabbing' : ''}`}
      aria-label="Interactive 3D CLIP latent space manifold (drag to orbit)"
    />
  );
};
