// Copia de seguridad semanal de los datos de Mai y Adri DENTRO de su propia base de datos (privada).
// Copia parejas/<PAREJA>/<colección>/* a parejas/<PAREJA>/copias/<fecha>/<colección>/* y guarda las 6 últimas.
import admin from 'firebase-admin';
const PAREJA = 'mai-adri-42324cec8e3c121d';
const sa = process.env.FIREBASE_SERVICE_ACCOUNT;
if (!sa) { console.log('Sin secreto: no se copia nada.'); process.exit(0); }
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(sa)) });
const db = admin.firestore();
const base = db.doc(`parejas/${PAREJA}`);
const hoy = new Date().toISOString().slice(0, 10);
const destino = base.collection('copias').doc(hoy);
let n = 0;
for (const col of await base.listCollections()) {
  if (col.id === 'copias') continue;
  const snap = await col.get();
  let batch = db.batch(), k = 0;
  for (const d of snap.docs) {
    batch.set(destino.collection(col.id).doc(d.id), d.data()); k++; n++;
    if (k === 400) { await batch.commit(); batch = db.batch(); k = 0; }
  }
  if (k) await batch.commit();
}
await destino.set({ fecha: hoy, documentos: n, hecho: Date.now() });
console.log(`Copia ${hoy}: ${n} documentos`);
const viejas = (await base.collection('copias').orderBy('fecha', 'desc').get()).docs.slice(6);
for (const v of viejas) { await db.recursiveDelete(v.ref); console.log('Borrada copia antigua', v.id); }
