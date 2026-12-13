import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { playGiftPop, playMagicSparkle } from '../../../../shared/utils/sound';

interface BirthdayCakeAndGiftsProps {
  candlesLit: boolean;
  onToggleCandles: () => void;
  onGiftClick?: () => void;
}

interface GiftBoxProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  size: [number, number, number];
  boxColor: string;
  ribbonColor: string;
  onPop?: () => void;
}

const GiftBox: React.FC<GiftBoxProps> = ({
  position,
  rotation = [0, 0, 0],
  size,
  boxColor,
  ribbonColor,
  onPop,
}) => {
  const ref = useRef<THREE.Group>(null);
  const [bounce, setBounce] = useState(0);

  useFrame((_, delta) => {
    if (bounce > 0) {
      setBounce((prev) => Math.max(0, prev - delta * 2.5));
    }
    if (ref.current) {
      ref.current.position.y = position[1] + Math.sin(bounce * Math.PI) * 0.35;
      ref.current.rotation.y = rotation[1] + bounce * 0.45;
    }
  });

  return (
    <group
      ref={ref}
      position={position}
      rotation={rotation}
      onClick={(e) => {
        e.stopPropagation();
        setBounce(1);
        playGiftPop();
        onPop?.();
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Box body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color={boxColor} roughness={0.35} metalness={0.15} />
      </mesh>
      {/* Ribbon X */}
      <mesh>
        <boxGeometry args={[size[0] + 0.02, size[1] + 0.02, size[2] * 0.18]} />
        <meshStandardMaterial color={ribbonColor} roughness={0.25} metalness={0.5} />
      </mesh>
      {/* Ribbon Z */}
      <mesh>
        <boxGeometry args={[size[0] * 0.18, size[1] + 0.02, size[2] + 0.02]} />
        <meshStandardMaterial color={ribbonColor} roughness={0.25} metalness={0.5} />
      </mesh>
      {/* Bow on top */}
      <mesh position={[0, size[1] / 2 + 0.05, 0]} rotation={[0, Math.PI / 4, 0]}>
        <torusGeometry args={[size[0] * 0.18, 0.03, 8, 16]} />
        <meshStandardMaterial color={ribbonColor} roughness={0.25} metalness={0.6} />
      </mesh>
    </group>
  );
};

export const BirthdayCakeAndGifts: React.FC<BirthdayCakeAndGiftsProps> = ({
  candlesLit,
  onToggleCandles,
  onGiftClick,
}) => {
  const flamesRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (flamesRef.current) {
      flamesRef.current.children.forEach((flame, idx) => {
        const flicker = 1 + Math.sin(t * 14 + idx * 2.1) * 0.16;
        flame.scale.set(1, flicker, 1);
      });
    }
  });

  const candlePositions: [number, number, number][] = [
    [0, 1.05, 0],
    [-0.18, 1.03, 0.12],
    [0.18, 1.03, 0.12],
    [-0.14, 1.03, -0.15],
    [0.14, 1.03, -0.15],
  ];

  return (
    <group>
      {/* 3D Christmas Birthday Cake on Golden Pedestal */}
      <group
        position={[2.15, -1.6, 1.15]}
        onClick={(e) => {
          e.stopPropagation();
          playMagicSparkle();
          onToggleCandles();
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Golden Pedestal */}
        <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.72, 0.45, 0.16, 28]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.2} />
        </mesh>

        {/* Bottom Tier (Blush Pearl Frosting) */}
        <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.62, 0.64, 0.52, 32]} />
          <meshStandardMaterial color="#fdf2f8" roughness={0.6} />
        </mesh>

        {/* Rose-Pink Ribbon Trim */}
        <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.63, 0.035, 10, 32]} />
          <meshStandardMaterial color="#ec4899" roughness={0.35} />
        </mesh>

        {/* Top Tier (Sparkling Berry Pink) */}
        <mesh position={[0, 0.82, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.44, 0.38, 28]} />
          <meshStandardMaterial color="#db2777" roughness={0.5} />
        </mesh>

        {/* Golden Frosting Rim */}
        <mesh position={[0, 0.67, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.43, 0.03, 10, 28]} />
          <meshStandardMaterial color="#ffd970" metalness={0.6} roughness={0.3} />
        </mesh>

        {/* Candles */}
        {candlePositions.map((pos, idx) => (
          <mesh key={idx} position={pos} castShadow>
            <cylinderGeometry args={[0.025, 0.025, 0.22, 10]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#ffd970' : '#38bdf8'}
              roughness={0.4}
            />
          </mesh>
        ))}

        {/* Flickering Flames */}
        {candlesLit && (
          <group ref={flamesRef}>
            {candlePositions.map((pos, idx) => (
              <mesh key={idx} position={[pos[0], pos[1] + 0.16, pos[2]]}>
                <coneGeometry args={[0.032, 0.095, 10]} />
                <meshBasicMaterial color="#ffbe0b" toneMapped={false} />
              </mesh>
            ))}
            <pointLight position={[0, 1.35, 0]} color="#ffb703" intensity={2.2} distance={4} />
          </group>
        )}
      </group>

      {/* Wrapped Gift Boxes under the Tree */}
      <GiftBox
        position={[-1.05, -1.33, 1.2]}
        rotation={[0, 0.35, 0]}
        size={[0.58, 0.52, 0.58]}
        boxColor="#db2777"
        ribbonColor="#ffd970"
        onPop={onGiftClick}
      />
      <GiftBox
        position={[1.15, -1.36, 0.95]}
        rotation={[0, -0.45, 0]}
        size={[0.52, 0.46, 0.52]}
        boxColor="#a855f7"
        ribbonColor="#fbcfe8"
        onPop={onGiftClick}
      />
      <GiftBox
        position={[0.15, -1.39, 1.55]}
        rotation={[0, 0.15, 0]}
        size={[0.44, 0.4, 0.44]}
        boxColor="#f472b6"
        ribbonColor="#fef08a"
        onPop={onGiftClick}
      />
      <GiftBox
        position={[-0.65, -1.42, 1.72]}
        rotation={[0, -0.25, 0]}
        size={[0.36, 0.34, 0.36]}
        boxColor="#fbbf24"
        ribbonColor="#db2777"
        onPop={onGiftClick}
      />
    </group>
  );
};
