import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stage, PerspectiveCamera, Environment } from '@react-three/drei';
import { Model } from './Model';
import { Object3D } from 'three';

interface SceneProps {
  modelSrc: string;
  textureSrc: string | null;
  onSceneReady: (scene: Object3D) => void;
}

export const Scene: React.FC<SceneProps> = ({ modelSrc, textureSrc, onSceneReady }) => {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ preserveDrawingBuffer: true, antialias: true }}
      className="w-full h-full bg-gray-900"
    >
      <Suspense fallback={null}>
        <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={50} />
        
        {/* Stage provides instant professional lighting and centering */}
        <Stage
          environment="city"
          intensity={0.6}
          contactShadow={{ opacity: 0.4, blur: 2 }}
          adjustCamera={1.2}
        >
          <Model url={modelSrc} textureUrl={textureSrc} onSceneReady={onSceneReady} />
        </Stage>
        
        <Environment preset="city" />
        
        <OrbitControls 
          makeDefault 
          autoRotate={false} 
          enablePan={true} 
          enableZoom={true}
          minPolarAngle={0}
          maxPolarAngle={Math.PI / 1.75}
        />
      </Suspense>
    </Canvas>
  );
};