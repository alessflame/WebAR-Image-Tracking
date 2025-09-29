import * as THREE from "three";
import { MindARThree } from "mindar-image-three";
import { loadModelForSpec } from "./loaders.js";

// Accetto un callback opzionale onTransformChange per sincronizzare gli slider
export function createARSession({ containerEl, status, faceCamChecked, onTransformChange }) {
  let mindar = null, renderer = null, scene = null, camera = null, anchor = null;
  let modelGroup = null, contentGroup = null;
  let isStarting = false, isStopping = false;

  // Tengo lo stato corrente delle trasformazioni così posso modificarlo on-the-fly
  let currentTransform = {
    scale: 1, rotX: 0, rotY: 0, rotZ: 0, posX: 0, posY: 0, posZ: 0
  };

  // Applico i valori di trasformazione al gruppo 3D
  function applyTransformsFromValues({ scale, rotX, rotY, rotZ, posX, posY, posZ }) {
    if (!modelGroup || !contentGroup) return;
    modelGroup.position.set(posX, posY, posZ);
    contentGroup.scale.setScalar(scale);
    const rx = THREE.MathUtils.degToRad(rotX);
    const ry = THREE.MathUtils.degToRad(rotY);
    const rz = THREE.MathUtils.degToRad(rotZ);
    contentGroup.rotation.set(rx, ry, rz, "XYZ");
  }

  function onResize() {
    if (!renderer) return;
    renderer.setSize(containerEl.clientWidth, containerEl.clientHeight, false);
  }

  async function startAR(spec, initialTransformValues) {
    if (isStarting) return;
    isStarting = true;

    try {
      status(`Avvio: ${spec.name}`);

      mindar = new MindARThree({
        container: containerEl,
        imageTargetSrc: spec.mindBlobURL,
        uiScanning: false,
        uiLoading: true,
        uiError: true,
      });

      const ctx = mindar;
      renderer = ctx.renderer;
      scene = ctx.scene;
      camera = ctx.camera;

      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.physicallyCorrectLights = true;
      Object.assign(renderer.domElement.style, {
        position: "absolute", inset: "0", width: "100%", height: "100%",
        zIndex: "1", background: "transparent",
      });

      // Luci base
      scene.add(new THREE.HemisphereLight(0xffffff, 0x303040, 1));
      const dir = new THREE.DirectionalLight(0xffffff, 0.8);
      dir.position.set(1, 1, 1);
      scene.add(dir);

      // Anchor e gruppi
      anchor = mindar.addAnchor(0);
      modelGroup = new THREE.Group();
      contentGroup = new THREE.Group();
      modelGroup.add(contentGroup);
      anchor.group.add(modelGroup);

      // Trasformazioni iniziali (salvo e applico)
      currentTransform = { ...currentTransform, ...initialTransformValues };
      applyTransformsFromValues(currentTransform);

      // Carico il modello
      await loadModelForSpec(renderer, contentGroup, spec, status);

      // Stato visibilità e flag per rotazione una tantum
      contentGroup.visible = false;
      let carOriented = false;

      // Eventi tracking
      anchor.onTargetFound = () => {
        // Se il target è "car", alla prima agganciata imposta Y=180° e Z=180°
        if (spec.name === "car" && !carOriented) {
          currentTransform.rotY = 180;
          currentTransform.rotZ = 180;

          applyTransformsFromValues(currentTransform);
          // Se mi è stato fornito il callback, notifico la UI per aggiornare slider/etichette
          if (typeof onTransformChange === "function") {
            onTransformChange(currentTransform);
          }
          carOriented = true;
        }

        contentGroup.visible = true;
        status(`Trovato: ${spec.name}`);
      };

      anchor.onTargetLost = () => {
        contentGroup.visible = false;
        status(`Perso: ${spec.name}`);
      };

      // Avvio camera
      await mindar.start();

      const vid = containerEl.querySelector("video");
      if (vid) {
        vid.setAttribute("playsinline", "");
        vid.setAttribute("muted", "");
        Object.assign(vid.style, {
          position: "absolute",
          inset: "0",
          width: "100%",
          height: "100%",
          objectFit: "cover",
          zIndex: "0",
          display: "block",
        });
      }

      // Render loop
      onResize();
      window.addEventListener("resize", onResize, { passive: true });
      renderer.setAnimationLoop(() => {
        if (faceCamChecked?.()) {
          const camPos = new THREE.Vector3();
          camera.getWorldPosition(camPos);
          modelGroup.lookAt(camPos);
        }
        renderer.render(scene, camera);
      });

      status("In esecuzione");
    } catch (err) {
      console.error("startAR error", err);
      status("Errore avvio");
      await stopAR();
    } finally {
      isStarting = false;
    }
  }

  async function stopAR() {
    if (!mindar || isStopping) return;
    isStopping = true;
    status("Stop…");
    try {
      window.removeEventListener("resize", onResize);
      await mindar.stop();
      renderer?.setAnimationLoop(null);
      if (renderer?.domElement?.parentElement) {
        renderer.domElement.parentElement.removeChild(renderer.domElement);
      }
    } catch (e) {
      console.warn("Stop warning", e);
    } finally {
      mindar = null;
      renderer = null;
      scene = null;
      camera = null;
      anchor = null;
      modelGroup = null;
      contentGroup = null;
      isStopping = false;
      status("Pronto");
    }
  }

  return {
    startAR,
    stopAR,
    applyTransformsFromValues, // utile se vuoi applicare valori presi dagli slider
  };
}
