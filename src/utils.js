// Utility semplici e riusabili per gestione URL, nomi file e Blob URL di risorse .mind

/**
 * Restituisce l'URL assoluto a partire da un path relativo o assoluto.
 * Usa come base la pagina corrente (location.href).
 *

 */
export const absURL = (p) => new URL(p, location.href).href;

/**
 * Estrae il nome base del file (senza cartelle e senza estensione), in minuscolo.
 * Gestisce sia separatori POSIX ('/') che Windows ('\\').
 *
 * Esempio: "C:\\tmp\\Modello.GLB" -> "modello"
 *
 * @param {string} name - Percorso o nome file
 * @returns {string} base name senza estensione, in minuscolo
 */
export const getBase = (name) => {
  const n = name.split('/').pop().split('\\').pop();
  const dot = n.lastIndexOf('.');
  return (dot > 0 ? n.slice(0, dot) : n).toLowerCase();
};

/**
 * Dato un FileList (o un array di File) crea una mappa { baseName -> BlobURL }.
 * Utile per associare rapidamente "nome.mind" ↔ "nome.glb" tramite il loro base name.
 *
 * ⚠️ Nota: i Blob URL creati con URL.createObjectURL(...) andrebbero
 * revocati quando non più necessari con URL.revokeObjectURL(url) per evitare leak.
 *
 * @param {FileList|File[]|null} fileList - Lista di File proveniente da <input type="file" multiple>
 * @returns {Map<string, string>} Mappa base name → blob URL
 */
export const fileMap = (fileList) => {
  const map = new Map();
  if (!fileList) return map;
  for (const f of fileList) map.set(getBase(f.name), URL.createObjectURL(f));
  return map;
};

/**
 * Scarica un file .mind (o qualsiasi asset binario) e lo converte in un Blob URL utilizzabile
 * dal browser (es. come valore di imageTargetSrc per MindAR).
 *
 * @param {string} url - URL (relativo o assoluto) della risorsa da fetchare
 * @returns {Promise<{blobURL: string, bytes: number}>} Oggetto con il Blob URL e la dimensione in byte
 * @throws {Error} se la risposta HTTP non è OK
 */
export async function fetchMindToBlobURL(url) {
  const res = await fetch(absURL(url));
  if (!res.ok) throw new Error(`HTTP ${res.status} su ${url}`);

  // Converte lo stream in ArrayBuffer per creare un Blob binario "grezzo"
  const buf = await res.arrayBuffer();

  // Tipo generico per file .mind / binari
  const blobURL = URL.createObjectURL(new Blob([buf], { type: 'application/octet-stream' }));

  return { blobURL, bytes: buf.byteLength };
}
