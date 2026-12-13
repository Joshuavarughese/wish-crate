import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const SnowAndMagic: React.FC = () => {
  const snowRef = useRef<THREE.Points>(null);
  const stardustRef = useRef<THREE.Points>(null);

  const snowCount = 450;
  const stardustCount = 120;

  const { snowPositions, snowSpeeds } = useMemo(() => {
    const positions = new Float32Array(snowCount * 3);
    const speeds = new Float32Array(snowCount);
    for (let i = 0; i < snowCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = Math.random() * 14 - 2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 18;
      speeds[i] = 0.6 + Math.random() * 1.1;
    }
    return { snowPositions: positions, snowSpeeds: speeds };
  }, []);

  const { dustPositions, dustPhases } = useMemo(() => {
    const positions = new Float32Array(stardustCount * 3);
    const phases = new Float32Array(stardustCount);
    for (let i = 0; i < stardustCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = Math.random() * 7 - 1.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
      phases[i] = Math.random() * Math.PI * 2;
    }
    return { dustPositions: positions, dustPhases: phases };
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    if (snowRef.current) {
      const posAttr = snowRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < snowCount; i++) {
        let y = posAttr.getY(i) - snowSpeeds[i] * delta;
        let x = posAttr.getX(i) + Math.sin(t * 0.8 + i) * 0.005;
        if (y < -2.2) {
          y = 11.5;
          x = (Math.random() - 0.5) * 24;
        }
        posAttr.setXY(i, x, y);
      }
      posAttr.needsUpdate = true;
    }

    if (stardustRef.current) {
      const posAttr = stardustRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < stardustCount; i++) {
        let y = posAttr.getY(i) + delta * 0.25;
        const x = posAttr.getX(i) + Math.cos(t * 0.9 + dustPhases[i]) * 0.004;
        if (y > 6.5) y = -1.6;
        posAttr.setXY(i, x, y);
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Falling Snowflakes */}
      <points ref={snowRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={snowCount}
            array={snowPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#f8fafc"
          size={0.09}
          transparent
          opacity={0.85}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Floating Golden Stardust */}
      <points ref={stardustRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={stardustCount}
            array={dustPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#ffd970"
          size={0.13}
          transparent
          opacity={0.9}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Snowy Ground Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.65, 0]} receiveShadow>
        <circleGeometry args={[18, 64]} />
        <meshStandardMaterial color="#dce8f7" roughness={0.92} metalness={0.02} />
      </mesh>
    </group>
  );
};
