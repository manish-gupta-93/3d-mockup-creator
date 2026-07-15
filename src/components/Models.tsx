import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Center } from '@react-three/drei';
import * as THREE from 'three';
import { type ModelType } from '../store';

interface ModelProps {
  textureUrl: string | null;
  type: ModelType;
}

export function MockupModel({ textureUrl, type }: ModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [texture, setTexture] = React.useState<THREE.Texture | null>(null);
  
  useEffect(() => {
    if (textureUrl) {
      const loader = new THREE.TextureLoader();
      loader.load(textureUrl, (loadedTex) => {
        loadedTex.colorSpace = THREE.SRGBColorSpace;
        setTexture(loadedTex);
      });
    } else {
      setTexture(null);
    }
  }, [textureUrl]);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.1;
    }
  });

  const defaultMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2a2a2a', roughness: 0.2 }), []);
  
  const screenMaterial = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({ 
      color: texture ? '#ffffff' : '#111111',
      roughness: 0.1,
      metalness: 0.5,
    });
    if (texture) mat.map = texture;
    return mat;
  }, [texture]);
  
  const posterMaterial = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({ 
      color: texture ? '#ffffff' : '#dddddd',
      roughness: 0.8,
    });
    if (texture) mat.map = texture;
    return mat;
  }, [texture]);
  
  const renderModel = () => {
    switch (type) {
      case 'phone':
        return (
          <Center>
            <RoundedBox args={[1.5, 3, 0.15]} radius={0.1} smoothness={4} material={defaultMaterial}>
              <mesh position={[0, 0, 0.08]}>
                <planeGeometry args={[1.35, 2.8]} />
                <primitive object={screenMaterial} attach="material" />
              </mesh>
            </RoundedBox>
          </Center>
        );
      
      case 'laptop':
        return (
          <Center>
            <group position={[0, -0.5, 0]}>
              <RoundedBox args={[3.2, 0.1, 2.2]} radius={0.05} smoothness={4} material={defaultMaterial} position={[0, -0.05, 0]} />
              <group position={[0, 0, -1.05]} rotation={[-Math.PI / 10, 0, 0]}>
                <RoundedBox args={[3.2, 2.2, 0.08]} radius={0.05} smoothness={4} material={defaultMaterial} position={[0, 1.1, 0]}>
                  <mesh position={[0, 0, 0.041]}>
                    <planeGeometry args={[3.0, 2.0]} />
                    <primitive object={screenMaterial} attach="material" />
                  </mesh>
                </RoundedBox>
              </group>
            </group>
          </Center>
        );

      case 'can':
        return (
          <Center>
            <mesh>
              <cylinderGeometry args={[0.7, 0.7, 2.5, 64]} />
              <primitive object={posterMaterial} attach="material" />
            </mesh>
            <mesh position={[0, 1.25, 0]}>
              <torusGeometry args={[0.65, 0.05, 16, 64]} />
              <meshStandardMaterial color="#cccccc" metalness={0.8} roughness={0.2} />
            </mesh>
            <mesh position={[0, -1.25, 0]}>
              <torusGeometry args={[0.65, 0.05, 16, 64]} />
              <meshStandardMaterial color="#cccccc" metalness={0.8} roughness={0.2} />
            </mesh>
          </Center>
        );
        
      case 'poster':
      default:
        return (
          <Center>
            <mesh>
              <planeGeometry args={[2.5, 3.5]} />
              <primitive object={posterMaterial} attach="material" />
            </mesh>
          </Center>
        );
    }
  };

  return (
    <group ref={groupRef}>
      {renderModel()}
    </group>
  );
}
