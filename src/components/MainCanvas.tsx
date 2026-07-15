import { useRef, useImperativeHandle, forwardRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import { MockupModel } from './Models';
import { type ModelType } from '../store';
import * as THREE from 'three';

interface MainCanvasProps {
  modelType: ModelType;
  textureUrl: string | null;
  bgColor: string;
  ambientIntensity: number;
  dirIntensity: number;
}

export interface CanvasRef {
  exportImage: () => void;
}

export const MainCanvas = forwardRef<CanvasRef, MainCanvasProps>(
  ({ modelType, textureUrl, bgColor, ambientIntensity, dirIntensity }, ref) => {
    const glRef = useRef<THREE.WebGLRenderer | null>(null);

    useImperativeHandle(ref, () => ({
      exportImage: () => {
        if (!glRef.current) return;
        
        // Grab DataURL:
        const link = document.createElement('a');
        link.download = `mockup-${modelType}-${Date.now()}.png`;
        link.href = glRef.current.domElement.toDataURL('image/png');
        link.click();
      }
    }));

    return (
      <div className="flex-1 w-full h-full relative" style={{ backgroundColor: bgColor }}>
        <Canvas
          camera={{ position: [0, 0, 8], fov: 45 }}
          onCreated={(state) => {
            glRef.current = state.gl;
          }}
          gl={{ preserveDrawingBuffer: true, antialias: true }}
          shadows
        >
          <color attach="background" args={[bgColor]} />
          
          <ambientLight intensity={ambientIntensity} />
          <directionalLight 
            position={[5, 5, 5]} 
            intensity={dirIntensity} 
            castShadow 
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
          />
          
          <MockupModel type={modelType} textureUrl={textureUrl} />
          
          <ContactShadows resolution={1024} scale={10} blur={2} opacity={0.5} far={10} color="#000000" position={[0, -2, 0]} />
          
          <OrbitControls 
            enablePan={false}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={Math.PI / 1.5}
            minDistance={4}
            maxDistance={12}
            makeDefault
          />
          <Environment preset="city" />
        </Canvas>
      </div>
    );
  }
);
MainCanvas.displayName = 'MainCanvas';
