"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

type Allocation = {
  name: string;
  pct: number;
  color: string;
};

export function TokenomicsOrbit3D({ allocations }: { allocations: Allocation[] }) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0.25, 6.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.setAttribute("aria-hidden", "true");
    mount.appendChild(renderer.domElement);

    const root = new THREE.Group();
    root.scale.setScalar(1.08);
    scene.add(root);

    const ambient = new THREE.AmbientLight(0xffffff, 1.8);
    scene.add(ambient);
    const key = new THREE.PointLight(0x66ff7a, 80, 12);
    key.position.set(-3.5, 3, 5);
    scene.add(key);
    const rim = new THREE.PointLight(0x9b4dff, 70, 12);
    rim.position.set(4, -2, 4);
    scene.add(rim);

    const coinGroup = new THREE.Group();
    root.add(coinGroup);

    const coin = new THREE.Mesh(
      new THREE.CylinderGeometry(1.48, 1.48, 0.28, 112),
      new THREE.MeshStandardMaterial({
        color: 0xffd54f,
        metalness: 0.82,
        roughness: 0.18,
        emissive: 0x3a2500,
        emissiveIntensity: 0.32,
      }),
    );
    coin.rotation.x = Math.PI / 2;
    coinGroup.add(coin);

    const inner = new THREE.Mesh(
      new THREE.TorusGeometry(1.52, 0.055, 14, 140),
      new THREE.MeshStandardMaterial({
        color: 0x8dff46,
        emissive: 0x4caf50,
        emissiveIntensity: 1.2,
        metalness: 0.45,
        roughness: 0.2,
      }),
    );
    coinGroup.add(inner);

    const mark = new THREE.Group();
    const vertical = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 1.28, 0.055),
      new THREE.MeshStandardMaterial({ color: 0x17220d, metalness: 0.3, roughness: 0.25 }),
    );
    const horizontal = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 0.22, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x17220d, metalness: 0.3, roughness: 0.25 }),
    );
    mark.add(vertical, horizontal);
    mark.position.z = 0.14;
    coinGroup.add(mark);

    const orbit = new THREE.Mesh(
      new THREE.TorusGeometry(2.3, 0.022, 10, 180),
      new THREE.MeshBasicMaterial({ color: 0x32ff7b, transparent: true, opacity: 0.55 }),
    );
    orbit.rotation.x = 1.05;
    root.add(orbit);

    const tiltedOrbit = new THREE.Mesh(
      new THREE.TorusGeometry(2.92, 0.018, 10, 180),
      new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.45 }),
    );
    tiltedOrbit.rotation.x = 1.35;
    tiltedOrbit.rotation.y = 0.62;
    root.add(tiltedOrbit);

    const allocationGroup = new THREE.Group();
    root.add(allocationGroup);
    allocations.forEach((item, index) => {
      const angle = (index / allocations.length) * Math.PI * 2;
      const radius = 2.85;
      const height = 0.2 + item.pct / 34;
      const color = new THREE.Color(item.color);
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, height, 0.22),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.55,
          metalness: 0.55,
          roughness: 0.18,
        }),
      );
      bar.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.42, 0.1);
      bar.rotation.z = angle;
      allocationGroup.add(bar);

      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.105 + item.pct / 450, 24, 24),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 1.1,
          metalness: 0.25,
          roughness: 0.12,
        }),
      );
      orb.position.set(Math.cos(angle + 0.18) * (radius + 0.32), Math.sin(angle + 0.18) * 1.15, 0.45);
      allocationGroup.add(orb);
    });

    const particlesGeometry = new THREE.BufferGeometry();
    const count = 120;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 7;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 4.4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 3;
    }
    particlesGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(
      particlesGeometry,
      new THREE.PointsMaterial({
        color: 0x9cff63,
        size: 0.025,
        transparent: true,
        opacity: 0.85,
      }),
    );
    scene.add(particles);

    const resize = () => {
      const width = mount.clientWidth || 640;
      const height = mount.clientHeight || 520;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();

    let raf = 0;
    const startedAt = performance.now();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animate = () => {
      const t = (performance.now() - startedAt) / 1000;
      root.rotation.y = t * 0.22;
      coinGroup.rotation.z = t * 0.8;
      allocationGroup.rotation.z = -t * 0.32;
      particles.rotation.y = t * 0.05;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    if (reducedMotion) {
      root.rotation.y = 0.18;
      coinGroup.rotation.z = 0.34;
      renderer.render(scene, camera);
    } else {
      animate();
    }

    const observer = new ResizeObserver(resize);
    observer.observe(mount);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      mount.removeChild(renderer.domElement);
      renderer.dispose();
      particlesGeometry.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const material = object.material;
          if (Array.isArray(material)) {
            material.forEach((entry) => entry.dispose());
          } else {
            material.dispose();
          }
        }
      });
    };
  }, [allocations]);

  return (
    <div className="token-3d-shell">
      <div ref={mountRef} className="token-3d-canvas" role="img" aria-label="3D $PEPER tokenomics allocation object" />
      <div className="token-3d-label">
        <span>$PEPER</span>
        <strong>3D allocation core</strong>
      </div>
    </div>
  );
}
