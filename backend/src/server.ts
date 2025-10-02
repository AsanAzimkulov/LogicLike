import Fastify from 'fastify'
import cors from '@fastify/cors'
import { PrismaClient } from '@prisma/client'

const TRUST_PROXY = (process.env.TRUST_PROXY ?? 'true') === 'true'
const app = Fastify({ logger: true, trustProxy: TRUST_PROXY })
const prisma = new PrismaClient()

const PORT = Number(process.env.PORT ?? 4000)
const CORS_ORIGIN = process.env.CORS_ORIGIN ?? 'http://localhost:5173'

app.register(cors, { origin: CORS_ORIGIN })

function getClientIp(req: any): string {
  const xff = req.headers['x-forwarded-for'] as string | undefined
  if (xff) {
    const first = xff.split(',')[0].trim()
    if (first) return first
  }
  const raw = req.socket?.remoteAddress || req.ip || ''
  return raw.replace('::ffff:', '')
}

app.get('/health', async () => ({ ok: true }))

app.get('/ideas', async (req, reply) => {
  const ip = getClientIp(req)
  const [ideas, voted] = await Promise.all([
    prisma.idea.findMany({
      include: { _count: { select: { votes: true } } },
      orderBy: [{ votes: { _count: 'desc' } }, { id: 'asc' }]
    }),
    prisma.vote.findMany({ where: { ipAddress: ip } })
  ])
  const votedSet = new Set(voted.map(v => v.ideaId))
  const data = ideas.map(i => ({
    id: i.id,
    title: i.title,
    votes: i._count.votes,
    canVote: !votedSet.has(i.id)
  }))
  reply.send(data)
})

app.post('/ideas/:id/vote', async (req, reply) => {
  const id = Number((req.params as any).id)
  if (!Number.isInteger(id)) return reply.code(400).send({ message: 'Bad id' })
  const ip = getClientIp(req)

  const [countByIp, already] = await Promise.all([
    prisma.vote.count({ where: { ipAddress: ip } }),
    prisma.vote.findFirst({ where: { ipAddress: ip, ideaId: id } })
  ])
  if (already) return reply.code(409).send({ message: 'Already voted for this idea' })
  if (countByIp >= 10) return reply.code(409).send({ message: 'Vote limit reached for this IP' }) // Огран по голосам

  try {
    await prisma.vote.create({ data: { ideaId: id, ipAddress: ip } })
  } catch (e) {
    return reply.code(409).send({ message: 'Conflict' })
  }
  const votes = await prisma.vote.count({ where: { ideaId: id } })
  reply.send({ ok: true, votes })
})

app.setErrorHandler((err, _req, reply) => {
  app.log.error(err)
  reply.code(500).send({ message: 'Internal error' })
})

app.listen({ port: PORT, host: '0.0.0.0' }).then(() => {
  app.log.info(`слушаем портик ${PORT}`)
})
