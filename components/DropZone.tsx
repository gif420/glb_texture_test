import React from 'react';
import { Upload, Image as ImageIcon, Box } from 'lucide-react';

interface DropZoneProps {
  isDragging: boolean;
  hasModel: boolean;
}

export const DropZone: React.FC<DropZoneProps> = ({ isDragging, hasModel }) => {
  if (!isDragging && hasModel) return null;

  return (
    <div 
      className={`absolute inset-0 z-50 flex items-center justify-center backdrop-blur-sm transition-all duration-300 ${
        isDragging ? 'bg-blue-900/40 opacity-100' : 'bg-transparent opacity-0 pointer-events-none'
      } ${!hasModel && !isDragging ? 'opacity-100 pointer-events-auto bg-gray-900' : ''}`}
    >
      <div className={`p-10 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center text-center transition-all duration-300 ${
        isDragging ? 'border-blue-400 scale-105 shadow-2xl shadow-blue-500/20' : 'border-gray-600'
      }`}>
        
        {!hasModel ? (
          <>
            <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-6">
              <Box className="w-10 h-10 text-blue-400" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Load 3D Model</h2>
            <p className="text-gray-400 text-lg mb-8 max-w-md">
              Drag and drop a <span className="text-blue-400 font-mono bg-blue-400/10 px-1 rounded">.glb</span> or <span className="text-blue-400 font-mono bg-blue-400/10 px-1 rounded">.gltf</span> file here to start.
            </p>
          </>
        ) : (
          <>
             <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-6">
              <ImageIcon className="w-10 h-10 text-green-400" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Apply Texture</h2>
            <p className="text-gray-400 text-lg mb-8 max-w-md">
               Drop a <span className="text-green-400 font-mono bg-green-400/10 px-1 rounded">.jpg</span> or <span className="text-green-400 font-mono bg-green-400/10 px-1 rounded">.png</span> to apply it to the model.
               <br/>
               <span className="text-sm text-gray-500 mt-2 block">Or drop a new GLB to replace the model.</span>
            </p>
          </>
        )}
        
        <div className="flex gap-4 text-sm text-gray-500 font-medium uppercase tracking-wider">
          <span className="flex items-center gap-2"><Upload className="w-4 h-4" /> Drag & Drop</span>
        </div>
      </div>
    </div>
  );
};