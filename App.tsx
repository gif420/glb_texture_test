import React, { useState, useCallback, useRef } from 'react';
import { Scene } from './components/Scene';
import { DropZone } from './components/DropZone';
import { Download, RefreshCw, AlertCircle, FileBox, Image as ImageIcon, Check } from 'lucide-react';
import { ViewerState } from './types';
import * as THREE from 'three';
import { GLTFExporter } from 'three-stdlib';

const App: React.FC = () => {
  const [state, setState] = useState<ViewerState>({
    modelSrc: null,
    textureSrc: null,
    modelName: null,
    textureName: null,
    isDragging: false,
  });
  
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Reference to the 3D scene (specifically the loaded model group)
  const sceneRef = useRef<THREE.Object3D | null>(null);

  const handleSceneReady = useCallback((scene: THREE.Object3D) => {
    sceneRef.current = scene;
  }, []);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setState(prev => ({ ...prev, isDragging: true }));
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Only set dragging to false if we're leaving the window or the main container
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setState(prev => ({ ...prev, isDragging: false }));
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setState(prev => ({ ...prev, isDragging: false }));
    setError(null);

    const file = e.dataTransfer.files[0];
    if (!file) return;

    const extension = file.name.split('.').pop()?.toLowerCase();

    if (extension === 'glb' || extension === 'gltf') {
      const url = URL.createObjectURL(file);
      setState(prev => {
        if (prev.modelSrc) URL.revokeObjectURL(prev.modelSrc);
        return {
          ...prev,
          modelSrc: url,
          modelName: file.name,
          textureSrc: null, // Reset texture on new model
          textureName: null
        };
      });
    } else if (['jpg', 'jpeg', 'png', 'webp'].includes(extension || '')) {
      if (!state.modelSrc) {
        setError("Please upload a 3D model (.glb) first before adding a texture.");
        return;
      }
      const url = URL.createObjectURL(file);
      setState(prev => {
        if (prev.textureSrc) URL.revokeObjectURL(prev.textureSrc);
        return {
          ...prev,
          textureSrc: url,
          textureName: file.name
        };
      });
    } else {
      setError("Unsupported file format. Please use GLB/GLTF for models and JPG/PNG for textures.");
    }
  }, [state.modelSrc]);

  const handleExport = useCallback(async () => {
    if (!sceneRef.current) return;
    
    setIsExporting(true);
    try {
      const exporter = new GLTFExporter();
      exporter.parse(
        sceneRef.current,
        (result) => {
          const output = result as ArrayBuffer;
          const blob = new Blob([output], { type: 'application/octet-stream' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          const fileName = state.modelName 
            ? state.modelName.replace(/\.(glb|gltf)$/, '_textured.glb')
            : 'model_textured.glb';
            
          link.href = url;
          link.download = fileName;
          link.click();
          URL.revokeObjectURL(url);
          setIsExporting(false);
        },
        (err) => {
          console.error(err);
          setError("Failed to export model.");
          setIsExporting(false);
        },
        { binary: true }
      );
    } catch (err) {
      console.error(err);
      setError("An unexpected error occurred during export.");
      setIsExporting(false);
    }
  }, [state.modelName]);

  const handleReset = useCallback(() => {
    setState(prev => {
        if (prev.modelSrc) URL.revokeObjectURL(prev.modelSrc);
        if (prev.textureSrc) URL.revokeObjectURL(prev.textureSrc);
        return {
            modelSrc: null,
            textureSrc: null,
            modelName: null,
            textureName: null,
            isDragging: false,
        };
    });
    sceneRef.current = null;
  }, []);

  return (
    <div 
      className="w-full h-screen bg-gray-950 flex flex-col relative text-white overflow-hidden"
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-40 p-6 pointer-events-none flex justify-between items-start">
        <div className="flex flex-col gap-1 pointer-events-auto">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">Tex</span>Glider
          </h1>
          <p className="text-xs text-gray-500 font-medium uppercase tracking-widest">
            3D Texture Compositor
          </p>
        </div>

        {/* Status Indicators */}
        <div className="flex flex-col items-end gap-2 pointer-events-auto">
           {state.modelName && (
             <div className="bg-gray-800/80 backdrop-blur border border-gray-700 rounded-lg px-4 py-2 text-sm flex items-center gap-3 shadow-lg">
                <FileBox className="w-4 h-4 text-blue-400" />
                <span className="text-gray-200 max-w-[150px] truncate">{state.modelName}</span>
                <Check className="w-3 h-3 text-green-500" />
             </div>
           )}
           {state.textureName && (
             <div className="bg-gray-800/80 backdrop-blur border border-gray-700 rounded-lg px-4 py-2 text-sm flex items-center gap-3 shadow-lg">
                <ImageIcon className="w-4 h-4 text-pink-400" />
                <span className="text-gray-200 max-w-[150px] truncate">{state.textureName}</span>
                <Check className="w-3 h-3 text-green-500" />
             </div>
           )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative w-full h-full">
        {state.modelSrc ? (
          <Scene 
            modelSrc={state.modelSrc} 
            textureSrc={state.textureSrc} 
            onSceneReady={handleSceneReady}
          />
        ) : null}

        <DropZone isDragging={state.isDragging} hasModel={!!state.modelSrc} />
      </main>

      {/* Footer / Controls */}
      <footer className="absolute bottom-0 left-0 right-0 p-8 pointer-events-none flex justify-between items-end z-40">
        <div className="pointer-events-auto">
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg mb-4 flex items-center gap-3 backdrop-blur-md max-w-md shadow-xl animate-fade-in-up">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm">{error}</p>
              <button onClick={() => setError(null)} className="ml-auto hover:text-white">&times;</button>
            </div>
          )}
        </div>

        <div className="flex gap-3 pointer-events-auto">
           {state.modelSrc && (
             <button
               onClick={handleReset}
               className="h-12 w-12 flex items-center justify-center rounded-xl bg-gray-800/80 hover:bg-gray-700 border border-gray-700 text-gray-400 hover:text-white transition-all backdrop-blur shadow-lg"
               title="Reset Scene"
             >
               <RefreshCw className="w-5 h-5" />
             </button>
           )}
           
           {state.modelSrc && (
            <button
              onClick={handleExport}
              disabled={isExporting}
              className={`h-12 px-6 flex items-center gap-2 rounded-xl font-semibold shadow-lg transition-all ${
                isExporting 
                  ? 'bg-blue-600/50 text-blue-200 cursor-wait' 
                  : 'bg-blue-600 hover:bg-blue-500 text-white hover:scale-105 active:scale-95'
              }`}
            >
              {isExporting ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  <span>Export GLB</span>
                </>
              )}
            </button>
           )}
        </div>
      </footer>
      
      {/* Help Tip Overlay (Only visible when model is loaded and no texture) */}
      {state.modelSrc && !state.textureSrc && !state.isDragging && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-40">
           <div className="text-center">
             <div className="text-6xl mb-4">🖼️</div>
             <p className="text-xl font-light text-white/50">Drop texture to apply</p>
           </div>
        </div>
      )}
    </div>
  );
};

export default App;