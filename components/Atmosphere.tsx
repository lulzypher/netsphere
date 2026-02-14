
import React from 'react';
import { Stars, Sparkles, Bloom, EffectComposer, Glitch, Vignette } from '@react-three/postprocessing';
import { GlitchMode } from 'postprocessing';

interface AtmosphereProps {
  glitchIntensity: number;
}

export const Atmosphere: React.FC<AtmosphereProps> = ({ glitchIntensity }) => {
  return (
    <>
      <color attach="background" args={['#000']} />
      <fog attach="fog" args={['#000', 10, 50]} />
      <ambientLight intensity={0.1} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      
      <EffectComposer>
        <Bloom 
          intensity={1.0} 
          luminanceThreshold={0.5} 
          luminanceSmoothing={0.9} 
        />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
        {glitchIntensity > 0.1 && (
          <Glitch
            delay={[0.1, 0.5]}
            duration={[0.1, 0.3]}
            strength={[0.1, 0.3 * glitchIntensity]}
            mode={GlitchMode.SPORADIC}
            active={true}
            ratio={0.85}
          />
        )}
      </EffectComposer>
    </>
  );
};
