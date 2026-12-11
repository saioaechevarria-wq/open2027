// Borrado único de los datos de prueba antes de la entrega.
import admin from 'firebase-admin';
const PAREJA = 'mai-adri-42324cec8e3c121d';
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
const db = admin.firestore();
const ref = db.doc(`parejas/${PAREJA}`);
const antes = [];
for (const c of await ref.listCollections()) antes.push(`${c.id}=${(await c.count().get()).data().count}`);
await db.recursiveDelete(ref);
const quedan = (await ref.listCollections()).length;
const m = await ref.collection('config').doc('miembros').get();
console.log(`RESULTADO antes: ${antes.join(' ') || 'vacío'} | colecciones restantes: ${quedan} | plazas ocupadas: ${m.exists ? 'sí' : 'ninguna'}`);
