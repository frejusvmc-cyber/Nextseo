import Fastify from 'fastify'
import cors from '@fastify/cors'
import cookie from '@fastify/cookie'

const PORT = Number(process.env.PORT) || 4000
const HOST = process.env.HOST || '0.0.0.0'

async function main() {
  const app = Fastify({
    logger: {
      level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    },
  })

  // Plugins
  await app.register(cors, {
    origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    credentials: true,
  })
  await app.register(cookie)

  // Route de sante
  app.get('/health', async () => ({
    status: 'ok',
    timestamp: new Date().toISOString(),
  }))

  // Les routes metier seront ajoutees aux sprints suivants
  // await app.register(authRoutes, { prefix: '/api/auth' })
  // await app.register(projectRoutes, { prefix: '/api/projects' })
  // await app.register(chatRoutes, { prefix: '/api/chat' })
  // await app.register(auditRoutes, { prefix: '/api/audit' })
  // await app.register(surfacesRoutes, { prefix: '/api/surfaces' })
  // await app.register(keywordsRoutes, { prefix: '/api/keywords' })
  // await app.register(geoRoutes, { prefix: '/api/geo' })
  // await app.register(contentRoutes, { prefix: '/api/content' })
  // await app.register(reportsRoutes, { prefix: '/api/reports' })

  // Demarrage du serveur
  await app.listen({ port: PORT, host: HOST })
  app.log.info(`API NextSEO demarree sur http://${HOST}:${PORT}`)
}

main().catch((err) => {
  console.error('Erreur fatale au demarrage :', err)
  process.exit(1)
})
