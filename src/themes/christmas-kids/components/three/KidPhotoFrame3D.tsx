import React, { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface KidPhotoFrame3DProps {
  photoUrl: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
}

export const KidPhotoFrame3D: React.FC<KidPhotoFrame3DProps> = ({
  photoUrl,
  position = [2.5, 1.25, -0.35],
  rotation = [0, -0.32, 0],
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      photoUrl,
      (loaded) => {
        if (!active) return;
        loaded.colorSpace = THREE.SRGBColorSpace;
        setTexture(loaded);
      },
      undefined,
      () => {
        // Ignore load errors gracefully
      }
    );
    return () => {
      active = false;
    };
  }, [photoUrl]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.position.y = position[1] + Math.sin(t * 1.4) * 0.1;
      groupRef.current.rotation.y = rotation[1] + Math.sin(t * 0.7) * 0.08;
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      {/* Outer Ornate Golden Ring */}
      <mesh castShadow>
        <torusGeometry args={[0.92, 0.09, 20, 48]} />
        <meshStandardMaterial
          color="#ffd970"
          metalness={0.88}
          roughness={0.18}
          emissive="#f59e0b"
          emissiveIntensity={0.22}
        />
      </mesh>

      {/* Inner Crimson Velvet Bezel */}
      <mesh position={[0, 0, -0.02]}>
        <torusGeometry args={[0.83, 0.04, 14, 48]} />
        <meshStandardMaterial color="#dc2626" roughness={0.45} />
      </mesh>

      {/* Backplate */}
      <mesh position={[0, 0, -0.05]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.86, 0.86, 0.06, 40]} />
        <meshStandardMaterial color="#92400e" metalness={0.6} roughness={0.35} />
      </mesh>

      {/* Kid Photo Medallion */}
      <mesh position={[0, 0, 0.01]}>
        <circleGeometry args={[0.81, 48]} />
        {texture ? (
          <meshBasicMaterial map={texture} toneMapped={false} />
        ) : (
          <meshStandardMaterial color="#1e293b" />
        )}
      </mesh>

      {/* Top Golden Crown Gem */}
      <mesh position={[0, 1.02, 0.02]}>
        <octahedronGeometry args={[0.12, 0]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive="#fbbf24"
          emissiveIntensity={1.2}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      <pointLight position={[0, 0, 1.1]} color="#ffe599" intensity={1.8} distance={4.5} />
    </group>
  );
};
