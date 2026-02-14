
import React, { useState, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Sphere, MeshDistortMaterial, Html, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { SpherePerson } from '../types';

interface PersonSphereProps {
  person: SpherePerson;
  isExpanded: boolean;
  onSelect: (id: string) => void;
  onUnfold: (id: string) => void;
  isHovered: boolean;
}

export const PersonSphere: React.FC<PersonSphereProps> = ({ person, isExpanded, onSelect, onUnfold, isHovered }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  // Replaced NodeJS.Timeout with any to resolve namespace error in browser environment
  const [doubleClickTimer, setDoubleClickTimer] = useState<any | null>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
      if (isHovered) {
        const scale = 1 + Math.sin(state.clock.elapsedTime * 10) * 0.05;
        meshRef.current.scale.set(scale, scale, scale);
      } else {
        meshRef.current.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
      }
    }
  });

  const handleClick = () => {
    if (doubleClickTimer) {
      clearTimeout(doubleClickTimer);
      setDoubleClickTimer(null);
      onUnfold(person.id);
    } else {
      onSelect(person.id);
      const timer = setTimeout(() => setDoubleClickTimer(null), 300);
      setDoubleClickTimer(timer);
    }
  };

  return (
    <group position={person.position}>
      <Sphere ref={meshRef} args={[0.5, 32, 32]} onClick={handleClick}>
        <MeshDistortMaterial 
          color={person.color} 
          speed={isHovered ? 5 : 2} 
          distort={0.4} 
          metalness={0.8} 
          roughness={0.2}
          emissive={person.color}
          emissiveIntensity={isHovered ? 1 : 0.2}
        />
      </Sphere>

      {/* Billboard ensures the text always faces the player */}
      <Billboard
        follow={true}
        lockX={false}
        lockY={false}
        lockZ={false}
        position={[0, 1.2, 0]}
      >
        <Text
          fontSize={0.3}
          color="white"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor="#000000"
        >
          {person.name}
        </Text>
      </Billboard>

      {isHovered && !isExpanded && (
        <Html distanceFactor={10} position={[0.7, 0, 0]} center>
          <div className="bg-black/80 p-2 border border-white/20 rounded-lg text-xs w-48 backdrop-blur-md pointer-events-none">
            <h3 className="font-bold text-teal-400">{person.name}</h3>
            <p className="text-[9px] text-gray-400 mt-1 break-all font-mono leading-none">{person.did}</p>
            <p className="text-[10px] text-gray-500 mt-2 uppercase tracking-widest font-bold">Double click to unfold</p>
          </div>
        </Html>
      )}

      {isExpanded && (
        <group>
          {/* Expanded Space Decorations */}
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[5, 32, 32]} />
            <meshBasicMaterial color={person.color} wireframe transparent opacity={0.1} />
          </mesh>
          
          {/* Billboard for the expanded UI to keep it readable from any angle */}
          <Billboard follow={true} position={[0, 0, 0]}>
            <Html center>
              <div className="bg-black/90 p-6 border border-teal-500/30 rounded-2xl max-w-md backdrop-blur-xl animate-in fade-in zoom-in duration-300 shadow-[0_0_50px_rgba(0,0,0,0.8)]">
                <h2 className="text-2xl font-bold mb-2 text-white border-b border-white/10 pb-2">{person.name}'s Space</h2>
                <p className="text-gray-300 italic mb-4 text-sm">"{person.bio}"</p>
                <div className="space-y-3">
                  <h4 className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Public Ledger Pins</h4>
                  <div className="max-h-48 overflow-y-auto pr-2 custom-scrollbar space-y-2">
                    {person.publicPins.map((pin, i) => (
                      <div key={i} className="p-3 bg-white/5 border border-white/10 rounded-lg">
                        <span className="text-[8px] uppercase px-1 py-0.5 bg-teal-500/20 text-teal-400 rounded mb-1 inline-block font-bold">
                          {pin.type}
                        </span>
                        <p className="text-xs text-white/90 leading-relaxed">{pin.content}</p>
                      </div>
                    ))}
                    {person.publicPins.length === 0 && (
                      <p className="text-[10px] text-gray-600 italic">No public pins found in this node.</p>
                    )}
                  </div>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); onUnfold(''); }} 
                  className="mt-6 w-full py-3 bg-white/10 hover:bg-white/20 transition-all text-[10px] rounded-xl uppercase tracking-widest font-bold border border-white/5 active:scale-95"
                >
                  Exit Node Space
                </button>
              </div>
            </Html>
          </Billboard>
        </group>
      )}
    </group>
  );
};
