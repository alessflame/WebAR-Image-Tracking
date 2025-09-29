Live demo / Demo online

https://web-ar-image-tracking.netlify.app/


🇬🇧 English
1) Overview

This project is a WebAR demo that uses MindAR for image tracking and Three.js for 3D rendering.
No bundler is used: scripts are ES modules loaded from CDNs via import maps.

What it does:

Loads .mind targets (both built-ins and user uploads).

Auto-pairs a .glb/.gltf that shares the same basename as the target.

Provides a UI to start/stop AR and to scale/rotate/translate the model.

Multiple targets note: if you need several images at the same time, create one .mind file that contains multiple targets.

2) How it works (short)

Import map in index.html locks compatible versions of three and mind-ar.

Pairing rule: name.mind ↔ name.glb. If I load car.mind, the app looks for car.glb.

AR Session: with MindARThree I set imageTargetSrc, create an anchor, and mount a 3D group.

Tracking events: onTargetFound/onTargetLost show/hide the 3D content.

UI: sliders update scale/rotations/offset live and push values to the session.

3) Quick start (no bundler)

Serve the project folder with a simple local server (e.g., VS Code Live Server).

Place test files under assets/AR-files/: car.mind and car.glb.

Open index.html from the local server.

Allow camera access.

Click Start AR and point at the target image.

4) Add your own targets

Prepare the marker image and generate a .mind with MindAR (CLI or editor).

Use the same basename for the 3D model:

mylogo.mind → mylogo.glb

Upload both files from the UI, then start AR.

5) Test target

Download: car.mind

Put it under assets/AR-files/. If GitHub shows 404, the file hasn’t been added to the repo yet.

6) Troubleshooting

Target not detected: make sure the .mind matches the correct image and lighting is even.

Model too large/small: use the scale slider.

Poor performance on older devices: reduce model complexity or video size.

7) Credits (3D)

Model: “AC Maserati Quattroporte Free” by d3ge on Sketchfab
https://sketchfab.com/3d-models/ac-maserati-quattroporte-free-62c74114a86d4384825a94b1a8d31deb

Always check the model page for license and attribution before using it.

8) License

MIT License — see LICENSE.


🇮🇹 Italiano
1) Panoramica

Questo progetto è una demo WebAR che usa MindAR per il riconoscimento di immagini e Three.js per il rendering 3D.
Non c’è un bundler: gli script sono ES modules caricati da CDN tramite import maps.

Cosa fa:

Carica target .mind (sia predefiniti sia caricati dall’utente).

Abbina automaticamente un .glb/.gltf con lo stesso nome del target.

Fornisce una UI per avviare/fermare l’AR e per scala/rotazioni/traslazioni del modello.

Nota target multipli: se serve rilevare più immagini in contemporanea, crea un solo file .mind che contenga più target.

2) Come funziona (in breve)

Import map in index.html blocca le versioni compatibili di three e mind-ar.

Pairing: vale la regola nome.mind ↔ nome.glb. Se carico car.mind, cerco car.glb.

Sessione AR: con MindARThree imposto imageTargetSrc, creo un anchor e monto un gruppo 3D.

Eventi di tracking: onTargetFound/onTargetLost mostrano/nascondono il contenuto 3D.

UI: gli slider aggiornano in tempo reale scala/rotazioni/offset inviando i valori alla sessione.

3) Avvio rapido (senza bundler)

Servi la cartella del progetto con un semplice server locale (es. VS Code Live Server).

Metti i file di test in assets/AR-files/: car.mind e car.glb.

Apri index.html dal server locale.

Consenti l’accesso alla camera.

Premi Start AR e inquadra l’immagine del target.

4) Aggiungere i tuoi target

Prepara l’immagine del marker e genera un .mind con MindAR (CLI o editor).

Usa lo stesso basename per il modello 3D:

mylogo.mind → mylogo.glb

Carica entrambi i file dalla UI, poi avvia l’AR.

5) Target di test

Download: car.mind

Mettilo in assets/AR-files/. Se GitHub mostra 404, significa che il file non è stato ancora aggiunto al repo.

6) Troubleshooting

Il target non viene rilevato: controlla che il .mind derivi dall’immagine giusta e che l’illuminazione sia uniforme.

Il modello appare troppo grande/piccolo: usa gli slider di scala.

Prestazioni scarse su device datati: riduci la complessità del modello o la dimensione del video.

7) Crediti (3D)

Modello: “AC Maserati Quattroporte Free” di d3ge su Sketchfab
https://sketchfab.com/3d-models/ac-maserati-quattroporte-free-62c74114a86d4384825a94b1a8d31deb

Verifica sempre la licenza e l’attribuzione sulla pagina del modello prima dell’uso.

8) Licenza

MIT License — vedi LICENSE.
