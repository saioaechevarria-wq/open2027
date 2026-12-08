// Borrado único de los datos de prueba (antes de entregar la app a Mai y Adri).
import admin from 'firebase-admin';
const PAREJA = 'mai-adri-42324cec8e3c121d';
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
const db = admin.firestore();
const ref = db.doc(`parejas/${PAREJA}`);
let n = 0;
for (const c of await ref.listCollections()) n += (await c.count().get()).data().count;
await db.recursiveDelete(ref);
const quedan = (await ref.listCollections()).length;
console.log(`Borrados ~${n} documentos; colecciones restantes: ${quedan}`);
console.log(`RESULTADO ${n} ${quedan}`);
