import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { playBirthdayWishSound } from '../../../../shared/utils/sound';

interface SantaSleighRideProps {
  kidName: string;
  replayKey: number;
  onLanded?: () => void;
  onSantaClick?: () => void;
}

const ReindeerRig: React.FC<{
  position: [number, number, number];
  isRudolph?: boolean;
  isFlying: boolean;
  phaseOffset?: number;
}> = ({ position, isRudolph = false, isFlying, phaseOffset = 0 }) => {
  const groupRef = useRef<THREE.Group>(null);
  const frontLegsRef = useRef<THREE.Group>(null);
  const backLegsRef = useRef<THREE.Group>(null);
  const noseMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime + phaseOffset;
    if (groupRef.current) {
      groupRef.current.position.y =
        position[1] + (isFlying ? Math.sin(t * 7) * 0.14 : Math.sin(t * 2) * 0.02);
    }
    if (frontLegsRef.current && backLegsRef.current) {
      const swing = isFlying ? Math.sin(t * 10) * 0.55 : 0;
      frontLegsRef.current.rotation.x = swing;
      backLegsRef.current.rotation.x = -swing;
    }
    if (noseMatRef.current) {
      noseMatRef.current.emissiveIntensity = 1.8 + Math.sin(t * 6) * 0.8;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Body */}
      <mesh position={[0, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.2, 0.42, 8, 14]} />
        <meshStandardMaterial color="#854d0e" roughness={0.78} />
      </mesh>

      {/* Golden Harness Collar */}
      <mesh position={[0, 0.65, 0.24]} rotation={[0.45, 0, 0]}>
        <torusGeometry args={[0.17, 0.035, 8, 18]} />
        <meshStandardMaterial color="#ffd970" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Front Legs */}
      <group ref={frontLegsRef} position={[0, 0.42, 0.18]}>
        <mesh position={[-0.12, -0.2, 0]} castShadow>
          <cylinderGeometry args={[0.042, 0.035, 0.42, 8]} />
          <meshStandardMaterial color="#713f12" roughness={0.8} />
        </mesh>
        <mesh position={[0.12, -0.2, 0]} castShadow>
          <cylinderGeometry args={[0.042, 0.035, 0.42, 8]} />
          <meshStandardMaterial color="#713f12" roughness={0.8} />
        </mesh>
      </group>

      {/* Back Legs */}
      <group ref={backLegsRef} position={[0, 0.42, -0.18]}>
        <mesh position={[-0.12, -0.2, 0]} castShadow>
          <cylinderGeometry args={[0.042, 0.035, 0.42, 8]} />
          <meshStandardMaterial color="#713f12" roughness={0.8} />
        </mesh>
        <mesh position={[0.12, -0.2, 0]} castShadow>
          <cylinderGeometry args={[0.042, 0.035, 0.42, 8]} />
          <meshStandardMaterial color="#713f12" roughness={0.8} />
        </mesh>
      </group>

      {/* Neck & Head */}
      <mesh position={[0, 0.84, 0.24]} rotation={[0.3, 0, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.14, 0.34, 10]} />
        <meshStandardMaterial color="#854d0e" roughness={0.78} />
      </mesh>
      <group position={[0, 1.04, 0.33]}>
        <mesh castShadow>
          <sphereGeometry args={[0.18, 14, 14]} />
          <meshStandardMaterial color="#a16207" roughness={0.75} />
        </mesh>
        <mesh position={[0, -0.04, 0.15]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color="#d97706" roughness={0.75} />
        </mesh>
        {/* Nose (Glowing Red for Rudolph) */}
        <mesh position={[0, -0.02, 0.25]}>
          <sphereGeometry args={[0.055, 12, 12]} />
          {isRudolph ? (
            <meshStandardMaterial
              ref={noseMatRef}
              color="#ef4444"
              emissive="#ff1e1e"
              emissiveIntensity={2.2}
            />
          ) : (
            <meshStandardMaterial color="#1e293b" roughness={0.4} />
          )}
        </mesh>
        {isRudolph && (
          <pointLight position={[0, 0, 0.35]} color="#ef4444" intensity={1.2} distance={3} />
        )}
        {/* Antlers */}
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * 0.1, 0.2, -0.02]}
            rotation={[0, 0, -side * 0.35]}
          >
            <cylinderGeometry args={[0.016, 0.022, 0.26, 6]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.55} roughness={0.3} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

export const SantaSleighRide: React.FC<SantaSleighRideProps> = ({
  kidName,
  replayKey,
  onLanded,
  onSantaClick,
}) => {
  const rigRef = useRef<THREE.Group>(null);
  const santaArmRef = useRef<THREE.Group>(null);
  const auraRef = useRef<THREE.Mesh>(null);
  const trailRef = useRef<THREE.Points>(null);
  const flightProgress = useRef(0);
  const landedCalled = useRef(false);
  const [isFlying, setIsFlying] = useState(true);
  const [hop, setHop] = useState(0);
  const [showBubble, setShowBubble] = useState(false);

  // Smooth 3D spline flight path from high behind horizon -> sweeping arc -> soft landing
  const flightCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(11.5, 7.2, -26),
        new THREE.Vector3(5.8, 4.4, -12),
        new THREE.Vector3(3.6, 1.9, 3.2),
        new THREE.Vector3(-0.6, 0.25, 3.9),
        new THREE.Vector3(-2.25, -1.65, 1.15),
      ]),
    []
  );

  const trailCount = 48;
  const trailPositions = useMemo(() => new Float32Array(trailCount * 3), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);

  // Reset flight when replayKey changes
  React.useEffect(() => {
    flightProgress.current = 0;
    landedCalled.current = false;
    setIsFlying(true);
    setShowBubble(false);
  }, [replayKey]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    if (hop > 0) setHop((p) => Math.max(0, p - delta * 2.4));

    if (flightProgress.current < 1) {
      flightProgress.current = Math.min(1, flightProgress.current + delta / 5.2);
      const u = flightProgress.current;
      // Smooth ease-in-out cubic
      const ease = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;

      const pos = flightCurve.getPointAt(ease);
      const tangent = flightCurve.getTangentAt(Math.min(0.995, ease));

      if (rigRef.current) {
        rigRef.current.position.copy(pos);
        // Orient sleigh + reindeer along flight tangent (+Z forward)
        lookTarget.copy(pos).add(tangent);
        rigRef.current.lookAt(lookTarget);
        // Natural banking roll during the sweeping curve, settling to 0 on landing
        const bank = Math.sin(ease * Math.PI) * 0.26;
        rigRef.current.rotateZ(bank);
      }

      // Update golden stardust trail behind sleigh
      if (trailRef.current) {
        const attr = trailRef.current.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = trailCount - 1; i > 0; i--) {
          attr.setXYZ(i, attr.getX(i - 1), attr.getY(i - 1), attr.getZ(i - 1));
        }
        attr.setXYZ(
          0,
          pos.x + (Math.random() - 0.5) * 0.4,
          pos.y + 0.25 + (Math.random() - 0.5) * 0.25,
          pos.z + (Math.random() - 0.5) * 0.4
        );
        attr.needsUpdate = true;
      }

      if (flightProgress.current >= 1 && !landedCalled.current) {
        landedCalled.current = true;
        setIsFlying(false);
        setShowBubble(true);
        playBirthdayWishSound();
        onLanded?.();
      }
    } else if (rigRef.current) {
      // Smoothly settle to final pose facing the camera
      rigRef.current.position.set(
        -2.25,
        -1.65 + Math.sin(hop * Math.PI) * 0.32,
        1.15
      );
      rigRef.current.rotation.set(0, 0.48, 0);
    }

    if (auraRef.current) {
      auraRef.current.rotation.z = t * 0.8;
      const s = 1 + Math.sin(t * 3.5) * 0.08 + hop * 0.25;
      auraRef.current.scale.setScalar(s);
    }

    if (santaArmRef.current) {
      const speed = isFlying ? 11 : 4.5;
      santaArmRef.current.rotation.z = 2.35 + Math.sin(t * speed) * 0.35;
    }
  });

  return (
    <>
      {/* Golden Stardust Flight Wake */}
      {isFlying && (
        <points ref={trailRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={trailCount}
              array={trailPositions}
              itemSize={3}
            />
          </bufferGeometry>
          <pointsMaterial
            color="#ffd970"
            size={0.2}
            transparent
            opacity={0.88}
            sizeAttenuation
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      )}

      <group
        ref={rigRef}
        position={[11.5, 7.2, -26]}
        onClick={(e) => {
          e.stopPropagation();
          setHop(1);
          setShowBubble(true);
          playBirthdayWishSound();
          onSantaClick?.();
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
      {/* Animated Golden Landing Aura Ring */}
      {!isFlying && (
        <mesh ref={auraRef} position={[0, 0.04, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.25, 1.45, 36]} />
          <meshBasicMaterial
            color="#ffd970"
            transparent
            opacity={0.55}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Floating Speech Bubble */}
      {showBubble && (
        <Html position={[0, 2.25, 0.2]} center distanceFactor={9}>
          <div
            style={{
              background: 'linear-gradient(135deg, #fffbeb, #fef3c7)',
              color: '#991b1b',
              padding: '8px 16px',
              borderRadius: '999px',
              border: '2px solid #f59e0b',
              fontFamily: "'Baloo 2', sans-serif",
              fontWeight: 800,
              fontSize: '0.95rem',
              whiteSpace: 'nowrap',
              boxShadow: '0 10px 25px rgba(0,0,0,0.45)',
              pointerEvents: 'none',
            }}
          >
            Ho Ho Ho! Happy Birthday, {kidName}!
          </div>
        </Html>
      )}
      {/* ORNATE 3D SLEIGH */}
      <group position={[0, 0, -0.45]}>
        {/* Golden Runners */}
        {[-0.45, 0.45].map((rx, idx) => (
          <mesh key={idx} position={[rx, 0.08, 0.1]} castShadow>
            <boxGeometry args={[0.07, 0.08, 2.05]} />
            <meshStandardMaterial color="#ffd970" metalness={0.9} roughness={0.18} />
          </mesh>
        ))}

        {/* Crimson Sleigh Body */}
        <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.05, 0.56, 1.55]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.45} metalness={0.15} />
        </mesh>

        {/* Golden Trim Rail */}
        <mesh position={[0, 0.72, 0]}>
          <boxGeometry args={[1.1, 0.07, 1.6]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.2} />
        </mesh>

        {/* Sleigh Backrest */}
        <mesh position={[0, 0.85, -0.7]} rotation={[-0.2, 0, 0]} castShadow>
          <boxGeometry args={[1.05, 0.55, 0.12]} />
          <meshStandardMaterial color="#991b1b" roughness={0.45} />
        </mesh>

        {/* Overflowing Gift Sack in Back */}
        <mesh position={[0, 0.82, -0.35]} castShadow>
          <sphereGeometry args={[0.36, 16, 16]} />
          <meshStandardMaterial color="#7f1d1d" roughness={0.75} />
        </mesh>
        <mesh position={[0.16, 1.06, -0.35]} rotation={[0.2, 0.4, 0.1]}>
          <boxGeometry args={[0.22, 0.22, 0.22]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.4} roughness={0.3} />
        </mesh>
        <mesh position={[-0.16, 1.02, -0.4]} rotation={[-0.1, 0.3, -0.2]}>
          <boxGeometry args={[0.2, 0.2, 0.2]} />
          <meshStandardMaterial color="#10b981" roughness={0.35} />
        </mesh>

        {/* SANTA CLAUS RIDING IN SLEIGH */}
        <group position={[0, 0.78, 0.22]}>
          {/* Belly */}
          <mesh position={[0, 0.22, 0]} castShadow>
            <sphereGeometry args={[0.42, 18, 18]} />
            <meshStandardMaterial color="#dc2626" roughness={0.55} />
          </mesh>
          {/* Belt */}
          <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.41, 0.05, 8, 24]} />
            <meshStandardMaterial color="#0f172a" roughness={0.35} />
          </mesh>
          {/* Waving Right Arm */}
          <group ref={santaArmRef} position={[0.4, 0.38, 0.04]}>
            <mesh position={[0, 0.18, 0]}>
              <capsuleGeometry args={[0.095, 0.26, 6, 10]} />
              <meshStandardMaterial color="#dc2626" roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.36, 0]}>
              <sphereGeometry args={[0.1, 10, 10]} />
              <meshStandardMaterial color="#ffffff" roughness={0.9} />
            </mesh>
          </group>
          {/* Head */}
          <group position={[0, 0.76, 0.02]}>
            <mesh castShadow>
              <sphereGeometry args={[0.26, 18, 18]} />
              <meshStandardMaterial color="#fed7aa" roughness={0.65} />
            </mesh>
            {/* Beard */}
            <mesh position={[0, -0.14, 0.17]}>
              <sphereGeometry args={[0.2, 14, 14]} />
              <meshStandardMaterial color="#ffffff" roughness={0.9} />
            </mesh>
            {/* Nose */}
            <mesh position={[0, 0.01, 0.26]}>
              <sphereGeometry args={[0.048, 10, 10]} />
              <meshStandardMaterial color="#f43f5e" />
            </mesh>
            {/* Eyes */}
            <mesh position={[-0.08, 0.07, 0.23]}>
              <sphereGeometry args={[0.025, 8, 8]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            <mesh position={[0.08, 0.07, 0.23]}>
              <sphereGeometry args={[0.025, 8, 8]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            {/* Hat */}
            <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.25, 0.065, 10, 20]} />
              <meshStandardMaterial color="#ffffff" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.35, -0.04]} rotation={[-0.25, 0, 0]}>
              <coneGeometry args={[0.24, 0.48, 16]} />
              <meshStandardMaterial color="#dc2626" roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.58, -0.12]}>
              <sphereGeometry args={[0.075, 10, 10]} />
              <meshStandardMaterial color="#ffffff" roughness={0.9} />
            </mesh>
          </group>
        </group>
      </group>

      {/* GOLDEN REINS */}
      {[-0.36, 0.36].map((rx, idx) => (
        <mesh
          key={idx}
          position={[rx, 0.72, 1.0]}
          rotation={[Math.PI / 2 - 0.1, 0, 0]}
        >
          <cylinderGeometry args={[0.015, 0.015, 1.9, 6]} />
          <meshStandardMaterial color="#ffd970" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}

      {/* TWO GALLOPING REINDEER (Lead Rudolph + Dasher) */}
      <ReindeerRig
        position={[-0.42, 0.1, 1.55]}
        isRudolph
        isFlying={isFlying}
        phaseOffset={0}
      />
      <ReindeerRig
        position={[0.42, 0.1, 1.35]}
        isFlying={isFlying}
        phaseOffset={1.2}
      />
      </group>
    </>
  );
};
