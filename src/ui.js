import { fileMap } from './utils.js';
import { BUILTIN_GLB, BUILTIN_MIND_BLOBS } from './ar/builtins.js';

/*
  Drawer (mobile):
  - apre/chiude il pannello dei controlli
  - quando è aperto su mobile, disabilita i tap sul canvas/video (#ar) via body.drawer-open
  - aggiorna il testo dei toggle (▲/▼)
  - supporta più pulsanti toggle (es. freccia interna + vecchio “Controlli”)
*/
export function bindDrawer(drawer, toggleEls = []) {
  const mq = matchMedia('(max-width:980px)');
  let isMobile = mq.matches;

  const applyBodyClass = () => {
    const open = drawer.classList.contains('open');
    document.body.classList.toggle('drawer-open', isMobile && open);
    toggleEls.forEach(btn => { if (btn) btn.textContent = open ? '▼' : '▲'; });
  };

  const toggle = () => {
    drawer.classList.toggle('open');
    applyBodyClass();
  };

  toggleEls.forEach(el => el?.addEventListener('click', toggle));
  mq.addEventListener?.('change', (e) => { isMobile = e.matches; applyBodyClass(); });

  // stato iniziale
  applyBodyClass();

  return {
    isMobile,
    closeIfMobile: () => {
      if (isMobile) {
        drawer.classList.remove('open');
        applyBodyClass();
      }
    },
    toggle
  };
}

/*
  Slider/controlli trasformazioni:
  - sincronizza le etichette numeriche
  - chiama onChange con i valori correnti
  - Flip: +180° su Y con wrap [-180, 180]
  - Reset: valori predefiniti comodi
*/
export function bindTransformUI({
  scaleInput, rotXInput, rotYInput, rotZInput,
  posXInput, posYInput, posZInput,
  outScale, outRX, outRY, outRZ, outPX, outPY, outPZ,
  btnFlip, btnReset
}, onChange) {

  const reflect = () => {
    outScale.textContent = Number(scaleInput.value).toFixed(2);
    outRX.textContent = `${rotXInput.value}°`;
    outRY.textContent = `${rotYInput.value}°`;
    outRZ.textContent = `${rotZInput.value}°`;
    outPX.textContent = Number(posXInput.value).toFixed(2);
    outPY.textContent = Number(posYInput.value).toFixed(2);
    outPZ.textContent = Number(posZInput.value).toFixed(2);
    onChange(getValues());
  };

  const getValues = () => ({
    scale: parseFloat(scaleInput.value),
    rotX: parseFloat(rotXInput.value),
    rotY: parseFloat(rotYInput.value),
    rotZ: parseFloat(rotZInput.value),
    posX: parseFloat(posXInput.value),
    posY: parseFloat(posYInput.value),
    posZ: parseFloat(posZInput.value),
  });

  [scaleInput, rotXInput, rotYInput, rotZInput, posXInput, posYInput, posZInput]
    .forEach(el => el.addEventListener('input', reflect));

  btnFlip.addEventListener('click', () => {
    let deg = Number(rotYInput.value) + 180;
    if (deg > 180) deg -= 360;
    rotYInput.value = String(deg);
    reflect();
  });

  btnReset.addEventListener('click', () => {
    scaleInput.value='0.20'; rotXInput.value='0'; rotYInput.value='0'; rotZInput.value='0';
    posXInput.value='0'; posYInput.value='0'; posZInput.value='0.02';
    reflect();
  });

  reflect(); // prima sync
  return { getValues, reflect };
}

/*
  Popola il <select> dei target:
  - prima i built-in (qui default ['car']) con ✓ se disponibile
  - poi i target utente dai file .mind caricati
  - mantiene la selezione precedente se possibile
*/
export function populateTargetSelect(selectEl, mindInput, builtinNames = ['car']) {
  const preserve = selectEl.value;
  selectEl.innerHTML = '';

  for (const name of builtinNames) {
    const opt = document.createElement('option');
    opt.value = `builtin:${name}`;
    opt.textContent = BUILTIN_MIND_BLOBS[name] ? `${name} ✓` : `${name} ✗`;
    selectEl.appendChild(opt);
  }

  const mindMap = fileMap(mindInput.files);
  for (const [base] of mindMap) {
    if (builtinNames.includes(base)) continue;
    const opt = document.createElement('option');
    opt.value = `user:${base}`;
    opt.textContent = base;
    selectEl.appendChild(opt);
  }

  const found = [...selectEl.options].some(o => o.value === preserve);
  if (found) selectEl.value = preserve;
}

/*
  Risolve il valore del <select> in uno "spec" avviabile:
  - built-in: usa Blob URL precaricato + GLB noto
  - utente: Blob URL dai file scelti e GLB omonimo se presente
  - fallback a primitiva se manca il GLB
*/
export function resolveSelectedSpec(selectEl, mindInput, glbInput) {
  const val = selectEl.value;
  if (!val) return null;

  if (val.startsWith('builtin:')) {
    const name = val.slice(8);
    const mindObj = BUILTIN_MIND_BLOBS[name];
    if (!mindObj) return null;
    return { name, mindBlobURL: mindObj.url, model: { type: 'glb', src: BUILTIN_GLB[name] } };
  }

  const base = val.slice(5);
  const minds = fileMap(mindInput.files);
  const glbs  = fileMap(glbInput.files);
  const mindBlobURL = minds.get(base);
  if (!mindBlobURL) return null;

  const glbSrc = glbs.get(base);
  return glbSrc
    ? { name: base, mindBlobURL, model: { type: 'glb', src: glbSrc } }
    : { name: base, mindBlobURL, model: { type: 'primitive', kind: 'bottle' } };
}
