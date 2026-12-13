import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import { ChristmasTree } from './ChristmasTree';
import { BirthdayCakeAndGifts } from './BirthdayCakeAndGifts';
import { KidPhotoFrame3D } from './KidPhotoFrame3D';
import { SnowAndMagic } from './SnowAndMagic';
import { SantaSleighRide } from './SantaSleighRide';
import { TreeLightTheme } from '../../../../shared/types/celebration';

interface ChristmasSceneProps {
  kidName: string;
  photoUrl: string;
  treeTheme: TreeLightTheme;
  starLit: boolean;
  candlesLit: boolean;
  replaySleighKey: number;
  onSleighLanded: () => void;
  onTreeStarClick: () => void;
  onToggleCandles: () => void;
  onCelebrationBurst: (label: string) => void;
}

const CameraRig: React.FC = () => {
  const targetLook = useRef(new THREE.Vector3(0, 0.7, 0));

  useFrame((state, delta) => {
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const scrollProgress = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);

    // Responsive distance for mobile & tablet viewports
    const isMobile = state.size.width < 640;
    const isTablet = state.size.width >= 640 && state.size.width < 1024;
    const zBoost = isMobile ? 3.2 : isTablet ? 1.4 : 0;

    // Subtle pointer parallax
    const px = state.pointer.x * 0.45;
    const py = state.pointer.y * 0.25;

    let desiredPos: THREE.Vector3;
    let desiredLook: THREE.Vector3;

    if (scrollProgress < 0.33) {
      const t = scrollProgress / 0.33;
      desiredPos = new THREE.Vector3(
        THREE.MathUtils.lerp(0.2, 2.0, t) + px,
        THREE.MathUtils.lerp(1.4, 1.45, t) + py,
        THREE.MathUtils.lerp(8.6 + zBoost, 6.4 + zBoost, t)
      );
      desiredLook = new THREE.Vector3(
        THREE.MathUtils.lerp(0, 1.3, t),
        THREE.MathUtils.lerp(0.75, 1.05, t),
        0
      );
    } else if (scrollProgress < 0.68) {
      const t = (scrollProgress - 0.33) / 0.35;
      desiredPos = new THREE.Vector3(
        THREE.MathUtils.lerp(2.0, -2.3, t) + px,
        THREE.MathUtils.lerp(1.45, 0.9, t) + py,
        THREE.MathUtils.lerp(6.4 + zBoost, 6.6 + zBoost, t)
      );
      desiredLook = new THREE.Vector3(
        THREE.MathUtils.lerp(1.3, -1.1, t),
        THREE.MathUtils.lerp(1.05, 0.25, t),
        0.5
      );
    } else {
      const t = (scrollProgress - 0.68) / 0.32;
      desiredPos = new THREE.Vector3(
        THREE.MathUtils.lerp(-2.3, 0.4, t) + px,
        THREE.MathUtils.lerp(0.9, 2.0, t) + py,
        THREE.MathUtils.lerp(6.6 + zBoost, 8.4 + zBoost, t)
      );
      desiredLook = new THREE.Vector3(
        THREE.MathUtils.lerp(-1.1, 0.1, t),
        THREE.MathUtils.lerp(0.25, 0.6, t),
        0.2
      );
    }

    const smooth = 1 - Math.exp(-delta * 3.2);
    state.camera.position.lerp(desiredPos, smooth);
    targetLook.current.lerp(desiredLook, smooth);
    state.camera.lookAt(targetLook.current);
  });

  return null;
};

export const ChristmasScene: React.FC<ChristmasSceneProps> = ({
  kidName,
  photoUrl,
  treeTheme,
  starLit,
  candlesLit,
  replaySleighKey,
  onSleighLanded,
  onTreeStarClick,
  onToggleCandles,
  onCelebrationBurst,
}) => {
  return (
    <div className="scene-wrapper">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0.2, 1.4, 8.6], fov: 44 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.12 }}
      >
        <color attach="background" args={['#050b1a']} />
        <fog attach="fog" args={['#050b1a', 10, 26]} />

        {/* Atmospheric Lighting */}
        <ambientLight intensity={0.48} color="#93c5fd" />
        <hemisphereLight args={['#ffd970', '#0f172a', 0.55]} />
        <directionalLight
          position={[5, 9, 6]}
          intensity={1.55}
          color="#fff3d1"
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <directionalLight position={[-6, 4, -4]} intensity={0.65} color="#60a5fa" />

        {/* Starry Midnight Sky */}
        <Stars radius={55} depth={35} count={2400} factor={3.5} saturation={0.35} fade speed={0.7} />

        {/* Scroll-driven 3D Camera */}
        <CameraRig />

        {/* 3D Wonderland Elements */}
        <ChristmasTree
          position={[0, -1.65, 0]}
          theme={treeTheme}
          starLit={starLit}
          onTreeClick={onTreeStarClick}
        />
        <SantaSleighRide
          kidName={kidName}
          replayKey={replaySleighKey}
          onLanded={onSleighLanded}
          onSantaClick={() => onCelebrationBurst('Ho Ho Ho! Happy Birthday!')}
        />
        <BirthdayCakeAndGifts
          candlesLit={candlesLit}
          onToggleCandles={onToggleCandles}
          onGiftClick={() => onCelebrationBurst('Surprise Birthday Magic!')}
        />
        <KidPhotoFrame3D photoUrl={photoUrl} position={[2.45, 1.2, -0.25]} rotation={[0, -0.35, 0]} />
        <SnowAndMagic />
      </Canvas>
    </div>
  );
};
