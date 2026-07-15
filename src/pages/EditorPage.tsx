import { useRef } from 'react';
import { Sidebar } from '../components/Sidebar';
import { MainCanvas, type CanvasRef } from '../components/MainCanvas';
import { useMockupStore } from '../store';

export function EditorPage() {
  const store = useMockupStore();
  const canvasRef = useRef<CanvasRef>(null);

  const handleExport = () => {
    if (canvasRef.current) {
      canvasRef.current.exportImage();
    }
  };

  return (
    <div className="w-full h-screen flex overflow-hidden bg-gray-50">
      <Sidebar 
        modelType={store.modelType}
        setModelType={store.setModelType}
        bgColor={store.bgColor}
        setBgColor={store.setBgColor}
        ambientIntensity={store.ambientLightIntensity}
        setAmbientIntensity={store.setAmbientLightIntensity}
        dirIntensity={store.directionalLightIntensity}
        setDirIntensity={store.setDirectionalLightIntensity}
        onUpload={store.handleImageUpload}
        onExport={handleExport}
      />
      <MainCanvas 
        ref={canvasRef}
        modelType={store.modelType}
        textureUrl={store.textureUrl}
        bgColor={store.bgColor}
        ambientIntensity={store.ambientLightIntensity}
        dirIntensity={store.directionalLightIntensity}
      />
    </div>
  );
}
