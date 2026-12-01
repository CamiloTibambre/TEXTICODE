// services/mailer.js
// ─── Envío de correos con Resend ─────────────────────────────────────────────
// Si RESEND_API_KEY está configurada, los correos salen por Resend (plan gratuito:
// 3.000/mes, 100/día). Si no, el resto del código sigue usando SendGrid como antes
// (así funcionan igual las pruebas y los entornos locales que no tienen Resend).
//
// Recibe el mismo formato de mensaje que @sendgrid/mail:
//   { to, from, replyTo, subject, html, text }
// donde to/from/replyTo pueden ser 'correo', { email, name } o un arreglo.
// Variables: RESEND_API_KEY, RESEND_FROM_EMAIL y (opcional) RESEND_REPLY_TO.

const RESEND_URL = 'https://api.resend.com/emails'

export function resendActivo() {
  return Boolean(String(process.env.RESEND_API_KEY || '').trim())
}

// Quita saltos de línea, comillas y <> para usar el texto como nombre visible.
function nombreLimpio(value) {
  return String(value ?? '').replace(/[\r\n"<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80)
}

// { email, name } | 'correo' → 'Nombre <correo>' | 'correo'
function direccion(x) {
  if (!x) return ''
  if (typeof x === 'string') return x.trim()
  const email = String(x.email || '').trim()
  const nombre = nombreLimpio(x.name)
  return nombre ? `${nombre} <${email}>` : email
}

function lista(x) {
  if (!x) return []
  return (Array.isArray(x) ? x : [x]).map(direccion).filter(Boolean)
}

// Siempre se envía desde RESEND_FROM_EMAIL (dominio verificado en Resend).
// Se conserva el nombre visible que traiga el mensaje (p. ej. el de cada empresa).
function remitente(from) {
  const email = String(process.env.RESEND_FROM_EMAIL || '').trim()
  if (!email) throw new Error('Falta configurar RESEND_FROM_EMAIL')
  const nombre = nombreLimpio(
    (from && typeof from === 'object' && from.name) || process.env.SENDGRID_FROM_NAME || 'Texticode'
  )
  return nombre ? `${nombre} <${email}>` : email
}

// Envía el correo y devuelve una respuesta con la misma forma que @sendgrid/mail
// ([{ statusCode }]). En caso de error lanza un Error con err.response.body.errors[0].message,
// igual que SendGrid, para que el manejo de errores existente siga funcionando.
export async function enviarConResend(msg) {
  const body = {
    from: remitente(msg.from),
    to: lista(msg.to),
    subject: msg.subject,
  }
  if (msg.html) body.html = msg.html
  if (msg.text) body.text = msg.text
  // Si el mensaje no trae replyTo, las respuestas van a RESEND_REPLY_TO (p. ej. soporte@texticode.com)
  const replyTo = lista(msg.replyTo || msg.reply_to || process.env.RESEND_REPLY_TO)
  if (replyTo.length) body.reply_to = replyTo

  const res = await fetch(RESEND_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  let data = null
  try { data = await res.json() } catch { data = null }

  if (!res.ok) {
    const mensaje = data?.message || `Resend respondió ${res.status}`
    const err = new Error(mensaje)
    err.code = res.status
    err.response = { body: { errors: [{ message: mensaje }] } }
    throw err
  }

  return [{ statusCode: res.status, id: data?.id }]
}
