import { fetchMindToBlobURL } from '../utils.js';

export const BUILTIN_SRC = {
  car: 'assets/AR-files/car.mind',
};

export const BUILTIN_GLB = {
  car: 'assets/AR-files/car.glb',
};

// verrà riempito a boot: { pizza: {url, bytes}, pasta: {url, bytes} }
export const BUILTIN_MIND_BLOBS = {};

export async function preloadBuiltins(status = () => {}) {
  for (const key of Object.keys(BUILTIN_SRC)) {
    try {
      const { blobURL, bytes } = await fetchMindToBlobURL(BUILTIN_SRC[key]);
      BUILTIN_MIND_BLOBS[key] = { url: blobURL, bytes };
      status(`Caricato ${key}.mind (${bytes} B)`);
    } catch (e) {
      console.error(`[built-in] ERRORE ${key}.mind`, e);
      BUILTIN_MIND_BLOBS[key] = null;
    }
  }
}
