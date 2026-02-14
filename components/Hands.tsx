
import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Float } from '@react-three/drei';
import * as THREE from 'three';
import { DIDProfile } from '../types';

interface HandsProps {
  dids: DIDProfile[];
  activeDid: DIDProfile | null;
  isSelecting: boolean;
}

export const Hands: React.FC<HandsProps> = ({ dids, activeDid, isSelecting }) => {
  const leftHandRef = useRef<THREE.Group>(null);
  const rightHandRef = useRef<THREE.Group>(null);
  const activeColor = activeDid?.color || "#ffffff";

  useFrame((state) => {
    const { camera, mouse } = state;
    
    if (leftHandRef.current && rightHandRef.current) {
      // Position relative to camera (HUD-like but 3D)
      const leftPos = new THREE.Vector3(-0.8, -0.4, -1.2);
      const rightPos = new THREE.Vector3(0.8, -0.4, -1.2);
      
      leftPos.applyQuaternion(camera.quaternion).add(camera.position);
      rightPos.applyQuaternion(camera.quaternion).add(camera.position);

      leftHandRef.current.position.lerp(leftPos, 0.1);
      rightHandRef.current.position.lerp(rightPos, 0.1);
      
      leftHandRef.current.quaternion.slerp(camera.quaternion, 0.1);
      rightHandRef.current.quaternion.slerp(camera.quaternion, 0.1);

      // Mouse-based movement for the right hand selector
      const mouseFactor = 0.2;
      rightHandRef.current.position.x += mouse.x * mouseFactor;
      rightHandRef.current.position.y += mouse.y * mouseFactor;
    }
  });

  return (
    <>
      {/* LEFT HAND: COMPASS */}
      <group ref={leftHandRef}>
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
          <mesh>
            <ringGeometry args={[0.1, 0.12, 32]} />
            <meshBasicMaterial color="#444" transparent opacity={0.6} />
          </mesh>
          <Text
            position={[0, 0.2, 0]}
            fontSize={0.03}
            color="white"
            anchorX="center"
            anchorY="middle"
          >
            ACTIVE DIDs
          </Text>
          {dids.map((did, i) => (
            <group key={did.id} position={[0, -0.05 - i * 0.04, 0]}>
              <mesh>
                <circleGeometry args={[0.005, 16]} />
                <meshBasicMaterial 
                  color={did.color} 
                  toneMapped={false}
                  opacity={did.id === activeDid?.id ? 1 : (0.2 + (did.glowIntensity * 0.4))}
                />
              </mesh>
              <Text
                position={[0.02, 0, 0]}
                fontSize={0.02}
                color={did.id === activeDid?.id ? did.color : "white"}
                anchorX="left"
                opacity={did.id === activeDid?.id ? 1 : 0.5}
              >
                {did.alias}
              </Text>
            </group>
          ))}
        </Float>
      </group>

      {/* RIGHT HAND: SELECTOR */}
      <group ref={rightHandRef}>
        <Float speed={4} rotationIntensity={1} floatIntensity={1}>
          <mesh>
            <octahedronGeometry args={[0.05, 0]} />
            <meshStandardMaterial 
              color={isSelecting ? "#ff0066" : activeColor} 
              emissive={isSelecting ? "#ff0066" : activeColor}
              emissiveIntensity={isSelecting ? 2 : 1}
              wireframe 
            />
          </mesh>
          {(isSelecting || activeDid) && (
            <mesh rotation={[0, 0, Math.PI / 4]}>
              <ringGeometry args={[0.06, 0.07, 4]} />
              <meshBasicMaterial color={isSelecting ? "#ff0066" : activeColor} transparent opacity={0.5} />
            </mesh>
          )}
        </Float>
      </group>
    </>
  );
};
