import React, { useEffect, useState } from 'react'

type IdeaDto = {
  id: number
  title: string
  votes: number
  canVote: boolean
}

const API_URL = 'http://localhost:4000'

export function App() {
  const [ideas, setIdeas] = useState<IdeaDto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [votingId, setVotingId] = useState<number | null>(null)

  useEffect(() => {
    setLoading(true)
    fetch(`${API_URL}/ideas`)
      .then(r => r.json())
      .then(setIdeas)
      .catch(() => setError('Не удалось загрузить идеи'))
      .finally(() => setLoading(false))
  }, [])

  async function vote(id: number) {
    setVotingId(id)
    setError(null)
    try {
      const res = await fetch(`${API_URL}/ideas/${id}/vote`, { method: 'POST' })
      if (res.status === 409) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body?.message || 'Конфликт')
      }
      if (!res.ok) throw new Error('Ошибка голосования')
      const body = await res.json()
      setIdeas(prev => prev.map(i => i.id === id ? { ...i, votes: body.votes, canVote: false } : i))
    } catch (e: any) {
      setError(e.message)
    } finally {
      setVotingId(null)
    }
  }

  if (loading) return <div style={{ padding: 24 }}>Загрузка…</div>
  if (error) {
    return (
      <div style={{ padding: 24 }}>
        <div style={{ color: 'crimson', marginBottom: 12 }}>{error}</div>
        <button onClick={() => window.location.reload()}>Обновить</button>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: 24 }}>
      <h1>Идеи для развития продукта</h1>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {ideas.map(idea => (
          <li key={idea.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid #eee' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600 }}>{idea.title}</div>
              <div style={{ fontSize: 12, color: '#666' }}>Голоса: {idea.votes}</div>
            </div>
            {idea.canVote ? (
              <button disabled={votingId === idea.id} onClick={() => vote(idea.id)}>
                {votingId === idea.id ? 'Голосуем…' : 'Проголосовать'}
              </button>
            ) : (
              <span style={{ fontSize: 12, color: '#0a0' }}>Голос учтён</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
