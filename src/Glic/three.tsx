import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const mix = (a: THREE.Color, b: THREE.Color, k: number) => a.clone().lerp(b, k);

/** Soft studio lighting on a light-grey seamless backdrop (reference look). */
const Studio: React.FC<{ bg?: string }> = ({ bg = "#e9e9ec" }) => (
  <>
    <color attach="background" args={[bg]} />
    <ambientLight intensity={0.55} />
    <directionalLight position={[3, 5, 4]} intensity={1.6} castShadow />
    <directionalLight position={[-4, 2, -2]} intensity={0.5} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, 0]} receiveShadow>
      <planeGeometry args={[40, 40]} />
      <shadowMaterial opacity={0.18} />
    </mesh>
  </>
);

/**
 * Glycation: a protein chain (glossy beads) floats; sugar cubes drop in,
 * stick to it and the chain browns like caramel and stops wiggling.
 */
export const GlycationScene: React.FC<{ stickAt: number; brownAt: number }> = ({ stickAt, brownAt }) => {
  const vert = useVideoConfig().height > useVideoConfig().width;
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const N = 14; // eslint-disable-line
  const brown = interpolate(frame, [brownAt, brownAt + 45], [0, 1], clamp);
  const wiggle = 1 - brown * 0.85;
  const beadA = new THREE.Color("#f2f2f5");
  const beadB = new THREE.Color("#8a4b14");
  const beads = Array.from({ length: N }).map((_, i) => {
    const t = i / (N - 1);
    const x = (t - 0.5) * 5.2;
    const y = Math.sin(t * Math.PI * 2 + frame * 0.06) * 0.45 * wiggle;
    const z = Math.cos(t * Math.PI * 2 + frame * 0.05) * 0.3 * wiggle;
    return new THREE.Vector3(x, y, z);
  });
  const curve = useMemo(() => new THREE.CatmullRomCurve3(beads), [frame]); // eslint-disable-line
  const cubes = [2, 5, 8, 11].map((bi, k) => {
    const s = spring({ frame: frame - stickAt - k * 7, fps, config: { damping: 11, mass: 0.6 } });
    const target = beads[bi].clone().add(new THREE.Vector3(0, 0.42, 0.1));
    const start = target.clone().add(new THREE.Vector3(0.6 * (k % 2 ? 1 : -1), 3.5, 0.5));
    const p = start.lerp(target, s);
    return { p, rot: (1 - s) * 3 + k, visible: frame >= stickAt + k * 7 - 1 };
  });
  return (
    <ThreeCanvas width={width} height={height} shadows camera={{ position: [0, 0.4, vert ? 9.5 : 7.5], fov: 40 }}>
      <Studio />
      <group rotation={[0.1, frame * 0.004, vert ? 0.9 : 0.15]}>
        <mesh castShadow>
          <tubeGeometry args={[curve, 120, 0.07, 12, false]} />
          <meshStandardMaterial color={mix(new THREE.Color("#c8c8cf"), new THREE.Color("#5a2e0c"), brown)} roughness={0.35} metalness={0.1} />
        </mesh>
        {beads.map((b, i) => (
          <mesh key={i} position={b} castShadow>
            <sphereGeometry args={[0.24, 48, 48]} />
            <meshPhysicalMaterial color={mix(beadA, beadB, brown)} roughness={0.25 + brown * 0.2} clearcoat={1} clearcoatRoughness={0.15} />
          </mesh>
        ))}
        {cubes.map((c, k) =>
          c.visible ? (
            <mesh key={k} position={c.p} rotation={[c.rot, c.rot * 0.7, 0]} castShadow>
              <boxGeometry args={[0.36, 0.36, 0.36]} />
              <meshPhysicalMaterial color={mix(new THREE.Color("#ffffff"), new THREE.Color("#c27a2c"), brown)} roughness={0.55} transmission={0.15} thickness={0.3} />
            </mesh>
          ) : null,
        )}
      </group>
    </ThreeCanvas>
  );
};

/**
 * Artery: a glossy red tube that pulses and flexes; at `stiffAt` it turns
 * duller, wrinkles and stops bending (stiff vessel).
 */
export const ArteryScene: React.FC<{ stiffAt: number }> = ({ stiffAt }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const stiff = interpolate(frame, [stiffAt, stiffAt + 30], [0, 1], clamp);
  const flex = 1 - stiff;
  const pts = Array.from({ length: 9 }).map((_, i) => {
    const t = i / 8;
    const y = (t - 0.5) * 6;
    const x = Math.sin(t * Math.PI * 1.5 + frame * 0.09) * 0.7 * flex + Math.sin(t * 3) * 0.15;
    return new THREE.Vector3(x, y, Math.cos(t * 4 + frame * 0.05) * 0.3 * flex);
  });
  const curve = new THREE.CatmullRomCurve3(pts);
  const pulse = 1 + 0.06 * Math.sin(frame * 0.35) * flex;
  const vert = height > width;
  return (
    <ThreeCanvas width={width} height={height} shadows camera={{ position: [0, 0, vert ? 9 : 7.5], fov: 40 }}>
      <Studio />
      <group rotation={[0.15, frame * 0.006, vert ? 0.25 : 1.45]} scale={[pulse, 1, pulse]}>
        <mesh castShadow>
          <tubeGeometry args={[curve, 160, 0.55, 48, false]} />
          <meshPhysicalMaterial
            color={mix(new THREE.Color("#d8263a"), new THREE.Color("#7b4a3a"), stiff)}
            roughness={0.25 + stiff * 0.5}
            clearcoat={1 - stiff * 0.8}
            clearcoatRoughness={0.2}
          />
        </mesh>
        {/* stiff plaques appear */}
        {stiff > 0
          ? [0.2, 0.42, 0.63, 0.85].map((t, i) => {
              const p = curve.getPoint(t);
              return (
                <mesh key={i} position={[p.x + 0.45, p.y, p.z + 0.2]} scale={stiff}>
                  <sphereGeometry args={[0.22, 24, 24]} />
                  <meshStandardMaterial color="#e8c9a0" roughness={0.8} />
                </mesh>
              );
            })
          : null}
      </group>
    </ThreeCanvas>
  );
};
