
import React, { useEffect, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PlayerControllerProps {
  onSpeedChange: (speed: number) => void;
}

export const PlayerController: React.FC<PlayerControllerProps> = ({ onSpeedChange }) => {
  const { camera } = useThree();
  const moveState = useRef({ forward: 0, backward: 0, left: 0, right: 0 });
  const velocity = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());
  const rotation = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'ArrowUp':
        case 'KeyW': moveState.current.forward = 1; break;
        case 'ArrowLeft':
        case 'KeyA': moveState.current.left = 1; break;
        case 'ArrowDown':
        case 'KeyS': moveState.current.backward = 1; break;
        case 'ArrowRight':
        case 'KeyD': moveState.current.right = 1; break;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'ArrowUp':
        case 'KeyW': moveState.current.forward = 0; break;
        case 'ArrowLeft':
        case 'KeyA': moveState.current.left = 0; break;
        case 'ArrowDown':
        case 'KeyS': moveState.current.backward = 0; break;
        case 'ArrowRight':
        case 'KeyD': moveState.current.right = 0; break;
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement) {
        rotation.current.y -= e.movementX * 0.002;
        rotation.current.x -= e.movementY * 0.002;
        rotation.current.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, rotation.current.x));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousemove', onMouseMove);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  useFrame((_, delta) => {
    // "Heavy" movement feel with inertia
    const damping = 5;
    const speed = 20;

    velocity.current.x -= velocity.current.x * damping * delta;
    velocity.current.z -= velocity.current.z * damping * delta;

    direction.current.z = Number(moveState.current.forward) - Number(moveState.current.backward);
    direction.current.x = Number(moveState.current.right) - Number(moveState.current.left);
    direction.current.normalize();

    if (moveState.current.forward || moveState.current.backward) {
      velocity.current.z -= direction.current.z * speed * delta;
    }
    if (moveState.current.left || moveState.current.right) {
      velocity.current.x -= direction.current.x * speed * delta;
    }

    camera.translateX(-velocity.current.x * delta);
    camera.translateZ(velocity.current.z * delta);
    
    // Fix Y height (simulate walking on ground)
    camera.position.y = 1.6;

    camera.quaternion.setFromEuler(rotation.current);

    const currentSpeed = Math.sqrt(velocity.current.x ** 2 + velocity.current.z ** 2);
    onSpeedChange(currentSpeed);
  });

  return null;
};
