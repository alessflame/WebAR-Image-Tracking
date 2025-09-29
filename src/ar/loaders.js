import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';

export async function loadModelForSpec(renderer, group, spec, onStatus = () => {}) {
  // pulizia
  while (group.children.length) group.remove(group.children[0]);

  if (spec.model?.type === 'glb' && spec.model.src) {
    const loader = new GLTFLoader();

    const draco = new DRACOLoader();
    draco.setDecoderPath('https://unpkg.com/three@0.152.2/examples/jsm/libs/draco/');
    loader.setDRACOLoader(draco);

    const ktx2 = new KTX2Loader();
    ktx2.setTranscoderPath('https://unpkg.com/three@0.152.2/examples/jsm/libs/basis/');
    ktx2.detectSupport(renderer);
    loader.setKTX2Loader(ktx2);

    try {
      const gltf = await loader.loadAsync(spec.model.src);
      const root = gltf.scene || gltf.scenes[0];
      root.rotation.x = -Math.PI / 2; // allinea Y-up al piano target
      group.add(root);
      return;
    } catch (err) {
      console.warn('Caricamento GLB fallito, fallback primitive:', err);
      onStatus('Modello non caricato (fallback)');
    }
  }
  addBottle(group);
}

export function addBottle(group) {
  const matGlass = new THREE.MeshPhysicalMaterial({ roughness: 0.2, transmission: 0.8, thickness: 0.12, color: 0x2266aa });
  const matCap   = new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.6, roughness: 0.4 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.2, 32), matGlass);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.2, 32), matGlass);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.35, 32), matGlass);
  const cap  = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 32),  matCap);
  base.position.y = 0.10; body.position.y = 0.80; neck.position.y = 1.50; cap.position.y = 1.70;
  const g = new THREE.Group(); g.add(base, body, neck, cap); group.add(g);
}
