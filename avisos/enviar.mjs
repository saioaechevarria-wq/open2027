// Envía las notificaciones de Lauri a los móviles de Mai y Adri (Firebase Cloud Messaging).
// MODO=frase  -> frase del día (todas las mañanas, del 14/12/2026 al 9/3/2027)
// MODO=cambios -> aviso de nuevo workout del Open o de reglas de parejas (cuando cambian los JSON)
import admin from 'firebase-admin';
import fs from 'node:fs';

const PAREJA = 'mai-adri-42324cec8e3c121d';
const URL_APP = 'https://saioaechevarria-wq.github.io/open2027/';
const MODO = process.env.MODO || 'frase';

const sa = process.env.FIREBASE_SERVICE_ACCOUNT;
if (!sa) { console.log('Falta el secreto FIREBASE_SERVICE_ACCOUNT: no se envía nada.'); process.exit(0); }
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(sa)) });

function mensajes() {
  const hoy = new Date();
  const dia = Math.floor((Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth(), hoy.getUTCDate()) - Date.UTC(2026, 11, 14)) / 864e5);
  if (MODO === 'frase') {
    const manual = process.env.GITHUB_EVENT_NAME === 'workflow_dispatch';
    if (!manual && (dia < 0 || hoy > new Date('2027-03-10T00:00:00Z'))) { console.log('Fuera de fechas'); return []; }
    const F = JSON.parse(fs.readFileSync('frases.json', 'utf8'));
    return [{ title: 'Lauri · frase del día', body: F[Math.max(dia, 0) % F.length] }];
  }
  const cambiados = (process.env.CAMBIADOS || '').split(/\s+/);
  const out = [];
  if (cambiados.includes('open2027.json')) {
    const W = JSON.parse(fs.readFileSync('open2027.json', 'utf8')).filter(x => x && x.id);
    if (W.length) {
      const w = W.sort((a, b) => String(b.id).localeCompare(String(a.id)))[0];
      out.push({ title: `¡Ya está el ${w.id}!`, body: `Lauri: nuevo workout del Open en la app, con vuestra versión. ${((w.rx && w.rx.texto) || [''])[0]}`.slice(0, 180) });
    }
  }
  if (cambiados.includes('parejas.json')) {
    const p = JSON.parse(fs.readFileSync('parejas.json', 'utf8'));
    if (p && Array.isArray(p.reglas) && p.reglas.length) out.push({ title: 'Reglas de parejas del Open 2027', body: 'Lauri: CrossFit ya ha publicado cómo funciona por parejas. Lo tenéis en la pestaña Open.' });
  }
  return out;
}

const msgs = mensajes();
if (!msgs.length) { console.log('Nada que enviar'); process.exit(0); }
const db = admin.firestore();
const snap = await db.collection(`parejas/${PAREJA}/avisos`).get();
const docs = snap.docs.filter(d => d.get('token'));
console.log(`Dispositivos: ${docs.length}`);
for (const m of msgs) {
  for (const d of docs) {
    try {
      await admin.messaging().send({
        token: d.get('token'),
        notification: { title: m.title, body: m.body },
        webpush: { notification: { icon: URL_APP + 'icon-192.png', badge: URL_APP + 'icon-192.png' }, fcmOptions: { link: URL_APP } },
      });
      console.log('Enviado a', d.get('quien'));
    } catch (e) {
      console.log('Error con', d.get('quien'), e.code || e.message);
      if (['messaging/registration-token-not-registered', 'messaging/invalid-registration-token'].includes(e.code)) await d.ref.delete();
    }
  }
}
