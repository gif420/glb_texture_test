import { Object3D } from 'three';

export interface ViewerState {
  modelSrc: string | null;
  textureSrc: string | null;
  textureName: string | null;
  modelName: string | null;
  isDragging: boolean;
}

export interface ModelProps {
  url: string;
  textureUrl: string | null;
  onSceneReady: (scene: Object3D) => void;
}

export type ExportFormat = 'glb' | 'gltf';
