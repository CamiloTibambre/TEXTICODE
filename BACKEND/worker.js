import { httpServerHandler } from 'cloudflare:node'

const PORT = 3001
let runtime

export default {
  async fetch(request, env, ctx) {
    if (!env.HYPERDRIVE || !env.JWT_SECRET) {
      return Response.json({ ok: false, service: 'texticode-api', error: 'Configuración pendiente' }, { status: 503 })
    }
    runtime ??= Promise.all([import('./index.js'), import('./db.js')]).then(([{ app }, { contextoHyperdrive }]) => {
      app.listen(PORT)
      return { handler: httpServerHandler({ port: PORT }), contextoHyperdrive }
    })
    const { handler, contextoHyperdrive } = await runtime
    return contextoHyperdrive.run(env.HYPERDRIVE.connectionString, () => handler.fetch(request, env, ctx))
  },
}
