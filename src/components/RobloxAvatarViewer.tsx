import React, { useEffect, useState, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stage } from '@react-three/drei';
import * as THREE from 'three';
import { OBJLoader } from 'three-stdlib';
import { MTLLoader } from 'three-stdlib';

interface RobloxAvatarViewerProps {
  avatarUrl: string;
  disableTransparency?: boolean;
}

export default function RobloxAvatarViewer({ avatarUrl, disableTransparency = true }: RobloxAvatarViewerProps) {
  const [model, setModel] = useState<THREE.Group | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    async function loadModel() {
      try {
        // 1. Fetch the JSON data
        const response = await fetch(avatarUrl);
        if (!response.ok) throw new Error('Failed to fetch avatar JSON');
        const data = await response.json();

        if (!data.obj || !data.mtl) {
          throw new Error('Invalid avatar data format');
        }

        // 2. Load MTL
        const mtlLoader = new MTLLoader();
        // Set the path to our proxy so it can resolve textures
        mtlLoader.setPath('/api/roblox/asset/');
        
        const materials = await new Promise<any>((resolve, reject) => {
          mtlLoader.load(
            data.mtl,
            resolve,
            undefined,
            reject
          );
        });

        materials.preload();

        // 3. Load OBJ
        const objLoader = new OBJLoader();
        objLoader.setMaterials(materials);
        
        const object = await new Promise<THREE.Group>((resolve, reject) => {
          // We load the OBJ through our proxy as well
          objLoader.load(
            `/api/roblox/asset/${data.obj}`,
            resolve,
            undefined,
            reject
          );
        });

        if (isMounted) {
          setModel(object);
          setLoading(false);
        }
      } catch (err: any) {
        console.error('Error loading 3D model:', err);
        if (isMounted) {
          setError(err.message || 'Failed to load 3D model');
          setLoading(false);
        }
      }
    }

    loadModel();

    return () => {
      isMounted = false;
    };
  }, [avatarUrl]);

  useEffect(() => {
    if (model) {
      model.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          const materials = Array.isArray(child.material) ? child.material : [child.material];
          materials.forEach((mat) => {
            if (disableTransparency) {
              // Save original values if not already saved
              if (mat.userData.originalTransparent === undefined) {
                mat.userData.originalTransparent = mat.transparent;
                mat.userData.originalOpacity = mat.opacity;
                mat.userData.originalAlphaTest = mat.alphaTest;
                mat.userData.originalDepthWrite = mat.depthWrite;
              }
              // We must set transparent to false to stop the ghosting effect.
              // We use a very low alphaTest (0.05) so that only truly invisible pixels
              // (like the empty space around hair/accessories) are discarded,
              // while the rest of the body remains visible and opaque.
              mat.transparent = false;
              mat.opacity = 1;
              mat.alphaTest = 0.05; 
              mat.depthWrite = true;
              mat.needsUpdate = true;
            } else {
              // Restore
              if (mat.userData.originalTransparent !== undefined) {
                mat.transparent = mat.userData.originalTransparent;
                mat.opacity = mat.userData.originalOpacity;
                mat.alphaTest = mat.userData.originalAlphaTest;
                mat.depthWrite = mat.userData.originalDepthWrite;
                mat.needsUpdate = true;
              }
            }
          });
        }
      });
    }
  }, [model, disableTransparency]);

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center text-red-400 p-4 text-center">
        <p>Error loading 3D model: {error}</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-zinc-900/50 z-10">
          <p className="text-emerald-500 animate-pulse">Loading textures and geometry...</p>
        </div>
      )}
      <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <directionalLight position={[-10, -10, -5]} intensity={0.5} />
        
        {model && (
          <Stage environment="city" intensity={0.5}>
            <primitive object={model} />
          </Stage>
        )}
        <OrbitControls autoRotate autoRotateSpeed={2} makeDefault />
      </Canvas>
    </div>
  );
}
