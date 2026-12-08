"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Trail } from "@react-three/drei";
import * as THREE from "three";

const PARTICLE_COUNT = 50;

function makeFuselageGeometry() {
  const pts: THREE.Vector2[] = [];
  const L = 0.24;
  const R = 0.035;
  pts.push(new THREE.Vector2(0, L * 0.5));
  pts.push(new THREE.Vector2(R * 0.25, L * 0.44));
  pts.push(new THREE.Vector2(R * 0.6, L * 0.38));
  pts.push(new THREE.Vector2(R * 0.85, L * 0.32));
  pts.push(new THREE.Vector2(R, L * 0.25));
  pts.push(new THREE.Vector2(R, -L * 0.3));
  pts.push(new THREE.Vector2(R * 0.9, -L * 0.36));
  pts.push(new THREE.Vector2(R * 0.7, -L * 0.42));
  pts.push(new THREE.Vector2(R * 0.85, -L * 0.5));
  return new THREE.LatheGeometry(pts, 20);
}

export interface RocketState {
  rocketPos: THREE.Vector3;
  rocketQuat: THREE.Quaternion;
  rocketThrust: number;
  rocketMode: string;
}

export default function Rocket({ state }: { state: RocketState }) {
  const groupRef = useRef<THREE.Group>(null!);
  const nozzleRef = useRef<THREE.Mesh>(null!);
  const nozzleLightRef = useRef<THREE.PointLight>(null!);
  const sparkRef = useRef<THREE.Points>(null!);

  const fuselageGeo = useMemo(() => makeFuselageGeometry(), []);

  const fuselageMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#f0f0f0", metalness: 0.7, roughness: 0.3,
  }), []);
  const noseMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#1a1a1a", metalness: 0.5, roughness: 0.4,
  }), []);
  const finMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#2a2a2a", metalness: 0.4, roughness: 0.5,
  }), []);
  const windowMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#1a3a6a", emissive: "#66aaff", emissiveIntensity: 1.2,
    metalness: 0.9, roughness: 0.1,
  }), []);
  const nozzleMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: "#555555", metalness: 0.8, roughness: 0.2,
  }), []);
  const flameMat = useMemo(() => new THREE.MeshBasicMaterial({
    color: "#FFB844", transparent: true, opacity: 0.9,
    blending: THREE.AdditiveBlending, toneMapped: false,
  }), []);

  // Spark particles
  const sparkData = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const sizes = new Float32Array(PARTICLE_COUNT);
    const life = new Float32Array(PARTICLE_COUNT).fill(-1);
    const velocities = new Float32Array(PARTICLE_COUNT * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
    return { geo, life, velocities };
  }, []);

  const sparkMat = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 16; c.height = 16;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.5, "rgba(255,200,100,0.5)");
    g.addColorStop(1, "rgba(255,100,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 16, 16);
    const tex = new THREE.CanvasTexture(c);
    return new THREE.PointsMaterial({
      size: 0.06, sizeAttenuation: true, map: tex,
      transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, toneMapped: false,
    });
  }, []);

  const _nozzleWorld = useMemo(() => new THREE.Vector3(), []);
  const _exhaustDir = useMemo(() => new THREE.Vector3(), []);
  const nextEmit = useRef(0);
  const flameRef = useRef<THREE.Mesh>(null!);

  useFrame((_, dt) => {
    if (!groupRef.current) return;

    const { rocketPos, rocketQuat, rocketThrust } = state;

    groupRef.current.position.copy(rocketPos);
    groupRef.current.quaternion.copy(rocketQuat);

    // Flame cone flicker
    if (flameRef.current) {
      const s = rocketThrust * (0.7 + Math.random() * 0.6);
      flameRef.current.scale.set(s, s * 1.5 + 0.3, s);
      (flameRef.current.material as THREE.MeshBasicMaterial).opacity = rocketThrust * 0.8;
    }

    // Nozzle light
    if (nozzleLightRef.current) {
      nozzleLightRef.current.intensity = rocketThrust * (0.5 + Math.random() * 0.5) * 2;
    }

    // Sparks
    _nozzleWorld.set(0, -0.14, 0);
    groupRef.current.localToWorld(_nozzleWorld);
    _exhaustDir.set(0, -1, 0).applyQuaternion(rocketQuat);

    const posArr = sparkData.geo.getAttribute("position").array as Float32Array;
    const sizeArr = sparkData.geo.getAttribute("size").array as Float32Array;

    nextEmit.current += dt * rocketThrust * 80;
    while (nextEmit.current >= 1) {
      nextEmit.current -= 1;
      let slot = -1;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        if (sparkData.life[i] < 0) { slot = i; break; }
      }
      if (slot < 0) break;
      const i3 = slot * 3;
      posArr[i3] = _nozzleWorld.x + (Math.random() - 0.5) * 0.02;
      posArr[i3 + 1] = _nozzleWorld.y + (Math.random() - 0.5) * 0.02;
      posArr[i3 + 2] = _nozzleWorld.z + (Math.random() - 0.5) * 0.02;
      const spd = (0.3 + Math.random() * 0.5) * rocketThrust;
      sparkData.velocities[i3] = _exhaustDir.x * spd + (Math.random() - 0.5) * 0.08;
      sparkData.velocities[i3 + 1] = _exhaustDir.y * spd + (Math.random() - 0.5) * 0.08;
      sparkData.velocities[i3 + 2] = _exhaustDir.z * spd + (Math.random() - 0.5) * 0.08;
      sparkData.life[slot] = 0;
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      if (sparkData.life[i] < 0) { sizeArr[i] = 0; continue; }
      sparkData.life[i] += dt;
      if (sparkData.life[i] > 0.4) { sparkData.life[i] = -1; sizeArr[i] = 0; continue; }
      const t = sparkData.life[i] / 0.4;
      const i3 = i * 3;
      posArr[i3] += sparkData.velocities[i3] * dt;
      posArr[i3 + 1] += sparkData.velocities[i3 + 1] * dt;
      posArr[i3 + 2] += sparkData.velocities[i3 + 2] * dt;
      sparkData.velocities[i3] *= 0.95;
      sparkData.velocities[i3 + 1] *= 0.95;
      sparkData.velocities[i3 + 2] *= 0.95;
      sizeArr[i] = (1 - t) * 0.04;
    }
    sparkData.geo.getAttribute("position").needsUpdate = true;
    sparkData.geo.getAttribute("size").needsUpdate = true;
  });

  const fins = useMemo(() => {
    const angles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
    return angles.map((a) => ({
      pos: [Math.sin(a) * 0.028, -0.1, Math.cos(a) * 0.028] as [number, number, number],
      rot: [0, a, 0] as [number, number, number],
    }));
  }, []);

  return (
    <>
      <group ref={groupRef} renderOrder={999}>
        <Trail
          width={0.3}
          length={10}
          decay={1.5}
          attenuation={(t: number) => t * t}
          color={new THREE.Color("#FFF1C9")}
          target={nozzleRef}
        >
          <mesh ref={nozzleRef} position={[0, -0.13, 0]}>
            <sphereGeometry args={[0.001, 4, 4]} />
            <meshBasicMaterial color="#FF7A2F" transparent opacity={0} />
          </mesh>
        </Trail>

        {/* Fuselage */}
        <mesh geometry={fuselageGeo} material={fuselageMat} />

        {/* Nose cone */}
        <mesh position={[0, 0.14, 0]} material={noseMat}>
          <coneGeometry args={[0.025, 0.05, 16]} />
        </mesh>

        {/* Window */}
        <mesh position={[0, 0.06, 0.034]} material={windowMat}>
          <sphereGeometry args={[0.012, 8, 8]} />
        </mesh>

        {/* 3 Fins */}
        {fins.map((fin, i) => (
          <mesh key={i} position={fin.pos} rotation={fin.rot} material={finMat}>
            <boxGeometry args={[0.003, 0.05, 0.03]} />
          </mesh>
        ))}

        {/* Nozzle */}
        <mesh position={[0, -0.125, 0]} material={nozzleMat}>
          <cylinderGeometry args={[0.015, 0.025, 0.03, 16]} />
        </mesh>

        {/* Flame cone */}
        <mesh ref={flameRef} position={[0, -0.16, 0]} material={flameMat}>
          <coneGeometry args={[0.025, 0.08, 8]} />
        </mesh>

        {/* Nozzle glow */}
        <pointLight
          ref={nozzleLightRef}
          position={[0, -0.15, 0]}
          color="#FF9944"
          intensity={0}
          distance={3}
          decay={2}
        />

        {/* Rim light for silhouette */}
        <directionalLight
          position={[0, 0.1, -0.2]}
          intensity={0.5}
          color="#aaccff"
          target-position={[0, 0, 0]}
        />
      </group>

      {/* Sparks */}
      <points ref={sparkRef} geometry={sparkData.geo} material={sparkMat} frustumCulled={false} renderOrder={998} />
    </>
  );
}
