import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { useGLTF, useTexture } from '@react-three/drei';
import { Mesh, MeshStandardMaterial, SRGBColorSpace, Texture, Group, Object3D } from 'three';
import { ModelProps } from '../types';

export const Model: React.FC<ModelProps> = ({ url, textureUrl, onSceneReady }) => {
  const groupRef = useRef<Group>(null);
  const { scene } = useGLTF(url);

  // We load texture conditionally. If textureUrl is null, we don't call useTexture
  // However, hooks can't be conditional. We use a key on the component in parent to reset state, 
  // or we can use a texture loader effect.
  // To avoid hook rules issues, we will handle texture loading slightly differently or assume textureUrl changes trigger re-renders.
  // A safe pattern in R3F for dynamic textures is using a side-effect to load.
  // But @react-three/drei useTexture is convenient. 
  
  // Trick: useTexture throws a promise. To use it optionally, we can only call it if we have a url, 
  // but that breaks rules of hooks if url becomes null. 
  // Ideally, the parent component handles the "Key" to remount this component if fundamental props change drastically,
  // OR we just use a regular TextureLoader in a useEffect.
  
  // Let's use the standard TextureLoader via a useEffect for maximum safety with dynamic blobs.
  
  useLayoutEffect(() => {
    if (groupRef.current) {
      onSceneReady(groupRef.current);
    }
  }, [onSceneReady, scene]);

  useEffect(() => {
    // Traverse and clean up old textures if needed (optional)
    return () => {
      // Cleanup logic if desired
    };
  }, [url]);

  useEffect(() => {
    if (!textureUrl) return;

    const loader = new  THREE.TextureLoader();
    loader.load(textureUrl, (texture) => {
      texture.flipY = false; // GLTF standard requires flipY to be false usually
      texture.colorSpace = SRGBColorSpace;
      
      scene.traverse((child) => {
        if ((child as Mesh).isMesh) {
          const mesh = child as Mesh;
          if (mesh.material instanceof MeshStandardMaterial || (mesh.material as any).isMaterial) {
             // Clone material to avoid side effects on cached models if we were caching heavily
             // but here we want to modify this specific instance.
             const mat = mesh.material as MeshStandardMaterial;
             mat.map = texture;
             mat.needsUpdate = true;
          }
        }
      });
    });
  }, [textureUrl, scene]);

  return <primitive object={scene} ref={groupRef} />;
};

// Need to import THREE for the loader in the effect
import * as THREE from 'three';
