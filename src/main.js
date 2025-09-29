import { createARSession } from './ar/session.js';
import { preloadBuiltins } from './ar/builtins.js';
import { bindDrawer, bindTransformUI, populateTargetSelect, resolveSelectedSpec } from './ui.js';

// ---- refs DOM
const els = {
  status: document.getElementById('status'),
  drawer: document.getElementById('drawer'),
  // nuovi/vecchi toggle: se uno manca va bene lo stesso
  drawerToggleInline: document.getElementById('drawerToggleInline'),
  toggle: document.getElementById('toggleDrawer'),

  ar: document.getElementById('ar'),

  targetSelect: document.getElementById('targetSelect'),
  mindFiles: document.getElementById('mindFiles'),
  glbFiles: document.getElementById('glbFiles'),

  btnStart: document.getElementById('btnStart'),
  btnStop:  document.getElementById('btnStop'),
  btnFlip:  document.getElementById('btnFlip'),
  btnReset: document.getElementById('btnReset'),

  scale: document.getElementById('scale'),
  rotX:  document.getElementById('rotX'),
  rotY:  document.getElementById('rotY'),
  rotZ:  document.getElementById('rotZ'),
  faceCam: document.getElementById('faceCam'),
  posX:  document.getElementById('posX'),
  posY:  document.getElementById('posY'),
  posZ:  document.getElementById('posZ'),

  outScale: document.getElementById('out-scale'),
  outRX:    document.getElementById('out-rotX'),
  outRY:    document.getElementById('out-rotY'),
  outRZ:    document.getElementById('out-rotZ'),
  outPX:    document.getElementById('out-posX'),
  outPY:    document.getElementById('out-posY'),
  outPZ:    document.getElementById('out-posZ'),
};

// ---- helpers UI
const status = (t) => { els.status.textContent = t; };

// Drawer (mobile): freccia interna e/o vecchio bottone
const { isMobile, closeIfMobile } = bindDrawer(els.drawer, [els.drawerToggleInline, els.toggle]);

// --- funzione per aggiornare le etichette vicino agli slider
function reflectOutputsFrom(values = {}) {
  const num = (v, fallback) => Number(v ?? fallback);
  els.outScale.textContent = num(values.scale, parseFloat(els.scale.value)).toFixed(2);
  els.outRX.textContent    = `${num(values.rotX, parseFloat(els.rotX.value))}°`;
  els.outRY.textContent    = `${num(values.rotY, parseFloat(els.rotY.value))}°`;
  els.outRZ.textContent    = `${num(values.rotZ, parseFloat(els.rotZ.value))}°`;
  els.outPX.textContent    = num(values.posX, parseFloat(els.posX.value)).toFixed(2);
  els.outPY.textContent    = num(values.posY, parseFloat(els.posY.value)).toFixed(2);
  els.outPZ.textContent    = num(values.posZ, parseFloat(els.posZ.value)).toFixed(2);
}

// ---- AR session
const session = createARSession({
  containerEl: els.ar,
  status,
  faceCamChecked: () => els.faceCam.checked,
  onTransformChange: (vals) => {
    if (typeof vals.scale === 'number') els.scale.value = String(vals.scale);
    if (typeof vals.rotX  === 'number') els.rotX.value  = String(vals.rotX);
    if (typeof vals.rotY  === 'number') els.rotY.value  = String(vals.rotY);
    if (typeof vals.rotZ  === 'number') els.rotZ.value  = String(vals.rotZ);
    if (typeof vals.posX  === 'number') els.posX.value  = String(vals.posX);
    if (typeof vals.posY  === 'number') els.posY.value  = String(vals.posY);
    if (typeof vals.posZ  === 'number') els.posZ.value  = String(vals.posZ);
    // aggiorna solo le etichette (niente loop di callback)
    reflectOutputsFrom(vals);
  }
});

// ---- Trasformazioni (UI -> session)
const tf = bindTransformUI({
  scaleInput: els.scale, rotXInput: els.rotX, rotYInput: els.rotY, rotZInput: els.rotZ,
  posXInput: els.posX, posYInput: els.posY, posZInput: els.posZ,
  outScale: els.outScale, outRX: els.outRX, outRY: els.outRY, outRZ: els.outRZ,
  outPX: els.outPX, outPY: els.outPY, outPZ: els.outPZ,
  btnFlip: els.btnFlip, btnReset: els.btnReset
}, (vals) => session.applyTransformsFromValues(vals));

// ---- Target select
function refreshSelect() { populateTargetSelect(els.targetSelect, els.mindFiles); }
els.mindFiles.addEventListener('change', refreshSelect);
els.glbFiles.addEventListener('change', () => {});
refreshSelect();

// ---- Start/Stop
els.btnStart.addEventListener('click', async () => {
  const spec = resolveSelectedSpec(els.targetSelect, els.mindFiles, els.glbFiles);
  if (!spec) { alert('Seleziona/fornisci un target .mind'); return; }
  await session.stopAR();
  await session.startAR(spec, tf.getValues());
  closeIfMobile();
});

els.btnStop.addEventListener('click', async () => { await session.stopAR(); });

// ---- Boot
(async function boot(){
  status('Carico targets…');
  await preloadBuiltins((msg)=>console.log(msg));
  refreshSelect();
  status('Pronto');
})();
