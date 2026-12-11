// Comprobación única (solo lectura): ¿hay algo guardado antes de la entrega?
import admin from 'firebase-admin';
const PAREJA = 'mai-adri-42324cec8e3c121d';
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
const db = admin.firestore();
const ref = db.doc(`parejas/${PAREJA}`);
const out = [];
for (const c of await ref.listCollections()) out.push(`${c.id}=${(await c.count().get()).data().count}`);
const m = await ref.collection('config').doc('miembros').get();
const ocup = m.exists ? Object.keys(m.data()).filter(k => ['mai','adri'].includes(k)).join('+') || 'ninguna' : 'ninguna';
console.log(`RESULTADO colecciones: ${out.join(' ') || 'vacío'} | plazas ocupadas: ${ocup}`);
