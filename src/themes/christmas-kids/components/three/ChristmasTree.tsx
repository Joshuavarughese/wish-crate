import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeLightTheme } from '../../../../shared/types/celebration';
import { playJingleBell } from '../../../../shared/utils/sound';

interface ChristmasTreeProps {
  position?: [number, number, number];
  theme: TreeLightTheme;
  starLit: boolean;
  onTreeClick?: () => void;
}

const THEME_PALETTES: Record<TreeLightTheme, string[]> = {
  princess: ['#f472b6', '#ffd970', '#fbcfe8', '#c084fc', '#fff1f2'],
  golden: ['#ffd970', '#ffb703', '#fff3b0', '#f59e0b'],
  candy: ['#ff3b3b', '#ffffff', '#ffd970', '#ff6b6b'],
  rainbow: ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#b5179e'],
};

const ORNAMENT_COLORS = ['#f472b6', '#ffd970', '#c084fc', '#fb7185', '#fef08a'];

export const ChristmasTree: React.FC<ChristmasTreeProps> = ({
  position = [0, -1.6, 0],
  theme,
  starLit,
  onTreeClick,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const starRef = useRef<THREE.Group>(null);
  const lightsRef = useRef<THREE.InstancedMesh>(null);
  const [pulseBoost, setPulseBoost] = useState(0);

  // 5 lush pine tiers
  const tiers = useMemo(
    () => [
      { radius: 1.55, height: 1.45, y: 1.15 },
      { radius: 1.28, height: 1.35, y: 1.95 },
      { radius: 1.0, height: 1.25, y: 2.7 },
      { radius: 0.72, height: 1.1, y: 3.38 },
      { radius: 0.45, height: 0.9, y: 3.98 },
    ],
    []
  );

  // Spiral fairy lights along the tree silhouette
  const fairyLights = useMemo(() => {
    const items: Array<{ pos: [number, number, number]; phase: number; colorIdx: number }> = [];
    const count = 76;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1); // 0 bottom -> 1 top
      const y = 0.7 + t * 3.55;
      const radius = THREE.MathUtils.lerp(1.48, 0.24, t) + 0.04;
      const angle = t * Math.PI * 11;
      items.push({
        pos: [Math.cos(angle) * radius, y, Math.sin(angle) * radius],
        phase: i * 0.45,
        colorIdx: i,
      });
    }
    return items;
  }, []);

  // Glossy ornaments
  const ornaments = useMemo(() => {
    const items: Array<{
      pos: [number, number, number];
      color: string;
      scale: number;
    }> = [];
    const count = 28;
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const y = 0.8 + t * 3.1;
      const radius = THREE.MathUtils.lerp(1.38, 0.36, t) + 0.05;
      const angle = i * 2.39996; // golden angle distribution
      items.push({
        pos: [Math.cos(angle) * radius, y, Math.sin(angle) * radius],
        color: ORNAMENT_COLORS[i % ORNAMENT_COLORS.length],
        scale: 0.085 + (i % 3) * 0.018,
      });
    }
    return items;
  }, []);

  // 5-pointed golden star geometry
  const starShape = useMemo(() => {
    const shape = new THREE.Shape();
    const outerRadius = 0.32;
    const innerRadius = 0.14;
    const points = 5;
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerRadius : innerRadius;
      const a = (i * Math.PI) / points - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = -Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    return shape;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    if (pulseBoost > 0) {
      setPulseBoost((prev) => Math.max(0, prev - delta * 1.8));
    }

    if (starRef.current) {
      starRef.current.rotation.y = t * 0.9;
      const starScale = 1 + Math.sin(t * 3) * 0.07 + pulseBoost * 0.25;
      starRef.current.scale.setScalar(starScale);
    }

    if (lightsRef.current) {
      const palette = THEME_PALETTES[theme];
      const baseBrightness = starLit ? 1.45 : 0.45;
      fairyLights.forEach((light, idx) => {
        const twinkle =
          (starLit ? 0.78 : 0.45) +
          0.38 * Math.sin(t * 3.4 + light.phase) +
          pulseBoost * 0.45;
        dummy.position.set(light.pos[0], light.pos[1], light.pos[2]);
        dummy.scale.setScalar((starLit ? 0.06 : 0.042) * twinkle);
        dummy.updateMatrix();
        lightsRef.current!.setMatrixAt(idx, dummy.matrix);

        tempColor.set(palette[light.colorIdx % palette.length]);
        tempColor.multiplyScalar(baseBrightness + twinkle * 0.5);
        lightsRef.current!.setColorAt(idx, tempColor);
      });
      lightsRef.current.instanceMatrix.needsUpdate = true;
      if (lightsRef.current.instanceColor) {
        lightsRef.current.instanceColor.needsUpdate = true;
      }
    }
  });

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    setPulseBoost(1);
    playJingleBell();
    onTreeClick?.();
  };

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={handleClick}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Snowy Tree Skirt / Base */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[1.65, 1.85, 0.1, 36]} />
        <meshStandardMaterial color="#be185d" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.09, 0]} receiveShadow>
        <torusGeometry args={[1.62, 0.09, 14, 40]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.85} />
      </mesh>

      {/* Wooden Trunk */}
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.34, 1.1, 16]} />
        <meshStandardMaterial color="#4a2c18" roughness={0.9} />
      </mesh>

      {/* Pine Tiers */}
      {tiers.map((tier, idx) => (
        <group key={idx} position={[0, tier.y, 0]}>
          <mesh castShadow receiveShadow>
            <coneGeometry args={[tier.radius, tier.height, 24]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#0d4f30' : '#11613b'}
              roughness={0.78}
              metalness={0.05}
            />
          </mesh>
          {/* Soft snow rim on each tier */}
          <mesh position={[0, -tier.height * 0.46, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[tier.radius * 0.94, 0.045, 8, 28]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Instanced Twinkling Fairy Lights */}
      <instancedMesh ref={lightsRef} args={[undefined, undefined, fairyLights.length]}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      {/* Glossy Ornaments */}
      {ornaments.map((orn, idx) => (
        <group key={idx} position={orn.pos}>
          <mesh castShadow>
            <sphereGeometry args={[orn.scale, 18, 18]} />
            <meshStandardMaterial
              color={orn.color}
              roughness={0.18}
              metalness={0.75}
              emissive={orn.color}
              emissiveIntensity={0.15}
            />
          </mesh>
          <mesh position={[0, orn.scale * 1.02, 0]}>
            <cylinderGeometry args={[0.02, 0.025, 0.03, 8]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Golden Star Topper */}
      <group ref={starRef} position={[0, 4.62, 0]}>
        <mesh castShadow>
          <extrudeGeometry
            args={[
              starShape,
              {
                depth: 0.08,
                bevelEnabled: true,
                bevelThickness: 0.03,
                bevelSize: 0.025,
                bevelSegments: 3,
              },
            ]}
          />
          <meshStandardMaterial
            color="#ffd970"
            emissive="#ffae00"
            emissiveIntensity={starLit ? 2.1 : 0.35}
            metalness={0.85}
            roughness={0.15}
          />
        </mesh>
        <pointLight
          color="#ffd166"
          intensity={starLit ? 4.2 : 0.8}
          distance={8}
          decay={2}
        />
      </group>

      {/* Warm internal golden tree glow */}
      <pointLight
        position={[0, 2.3, 0.6]}
        color="#ffb703"
        intensity={starLit ? 3.1 : 0.8}
        distance={7}
        decay={2}
      />
      <pointLight position={[0, 1.3, -0.6]} color="#f59e0b" intensity={1.8} distance={5.5} decay={2} />
    </group>
  );
};
