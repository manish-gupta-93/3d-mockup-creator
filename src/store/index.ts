import { useState, useCallback } from 'react';

export type ModelType = 'phone' | 'laptop' | 'can' | 'poster';

export function useMockupStore() {
  const [modelType, setModelType] = useState<ModelType>('phone');
  const [textureUrl, setTextureUrl] = useState<string | null>(null);
  const [bgColor, setBgColor] = useState<string>('#ffffff');
  const [ambientLightIntensity, setAmbientLightIntensity] = useState<number>(1);
  const [directionalLightIntensity, setDirectionalLightIntensity] = useState<number>(2);

  const handleImageUpload = useCallback((file: File) => {
    const url = URL.createObjectURL(file);
    setTextureUrl(url);
  }, []);

  return {
    modelType,
    setModelType,
    textureUrl,
    handleImageUpload,
    bgColor,
    setBgColor,
    ambientLightIntensity,
    setAmbientLightIntensity,
    directionalLightIntensity,
    setDirectionalLightIntensity,
  };
}
