
import React from 'react';
import { Grid as DreiGrid } from '@react-three/drei';

export const WorldGrid: React.FC = () => {
  return (
    <DreiGrid
      infiniteGrid
      fadeDistance={100}
      fadeStrength={5}
      cellSize={1}
      sectionSize={5}
      sectionThickness={1.5}
      sectionColor="#111"
      cellColor="#050505"
      position={[0, -0.01, 0]}
    />
  );
};
