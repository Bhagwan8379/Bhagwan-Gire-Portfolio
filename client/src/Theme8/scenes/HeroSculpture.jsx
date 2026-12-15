/* eslint-disable react/prop-types, react/no-unknown-property */
// eslint-disable-next-line no-unused-vars
import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAdaptiveDpr } from '../hooks/useAdaptiveDpr';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Tactile studio sculpture: satin-ceramic torus knot paired with a thin
 * coral-metallic orbital halo that glides smoothly with pointer tilt.
 */
const StudioForm = ({ reducedMotion }) => {
  const groupRef = useRef(null);
  const ringRef = useRef(null);

  useFrame((state, delta) => {
    if (reducedMotion || !groupRef.current) return;

    groupRef.current.rotation.y += delta * 0.24;

    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.3;
    }

    const targetRotX = state.pointer.y * 0.34;
    const targetRotZ = -state.pointer.x * 0.22;
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      0.06
    );
    groupRef.current.rotation.z = THREE.MathUtils.lerp(
      groupRef.current.rotation.z,
      targetRotZ,
      0.06
    );
  });

  return (
    <group ref={groupRef}>
      <mesh scale={1.02}>
        <torusKnotGeometry args={[1.0, 0.32, 220, 48, 2, 3]} />
        <meshPhysicalMaterial
          color="#e5e3de"
          metalness={0.32}
          roughness={0.22}
          clearcoat={0.78}
          clearcoatRoughness={0.16}
        />
      </mesh>

      <mesh ref={ringRef} rotation={[Math.PI / 2.6, 0.35, 0]}>
        <torusGeometry args={[1.72, 0.018, 24, 140]} />
        <meshStandardMaterial
          color="#fc4778"
          metalness={0.65}
          roughness={0.25}
          emissive="#fc4778"
          emissiveIntensity={0.22}
        />
      </mesh>
    </group>
  );
};

/**
 * Interactive 3D Hero Stage.
 */
const HeroSculpture = () => {
  const { dpr, isConstrainedDevice } = useAdaptiveDpr();
  const reducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="w-full h-[270px] sm:h-[320px] lg:h-[350px] select-none"
    >
      <Canvas
        dpr={dpr}
        camera={{ position: [0, 0, 4.9], fov: 40 }}
        gl={{
          alpha: true,
          antialias: !isConstrainedDevice,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
      >
        <ambientLight intensity={0.9} color="#ffffff" />
        <directionalLight position={[5, 6, 5]} intensity={1.9} color="#fffaf4" />
        <directionalLight position={[-5, -3, 3]} intensity={1.1} color="#ffd6e2" />
        <directionalLight position={[0, 4, -5]} intensity={1.15} color="#f5f5f4" />

        <StudioForm reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
};

export default HeroSculpture;
