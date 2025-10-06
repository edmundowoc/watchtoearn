import React, { useEffect, useState } from 'react'
import axios from 'axios'

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000'
const KEY = import.meta.env.VITE_ADMIN_API_KEY || ''

type Payout = {
  id: string
  userId: string
  points: number
  usdAmount: number
  paypalEmail: string
  status: string
  createdAt: string
  updatedAt: string
  user?: { email: string }
}

export default function App() {
  const [list, setList] = useState<Payout[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const res = await axios.get(API + '/admin/payouts', { headers: { 'x-api-key': KEY } })
      setList(res.data)
    } catch (e: any) {
      setError(e?.response?.data?.error || e.message)
    } finally {
      setLoading(false)
    }
  }

  async function approve(id: string) {
    await axios.post(API + '/admin/approve-payout', { id }, { headers: { 'x-api-key': KEY } })
    load()
  }

  async function reject(id: string) {
    await axios.post(API + '/admin/reject-payout', { id }, { headers: { 'x-api-key': KEY } })
    load()
  }

  useEffect(() => { load() }, [])

  return (
    <div style={{ fontFamily: 'Inter, system-ui', padding: 24, maxWidth: 900, margin: '0 auto' }}>
      <h1>WatchToEarn — Panel Admina</h1>
      <p>API: {API}</p>
      <button onClick={load} disabled={loading}>Odśwież</button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <table width="100%" cellPadding={8} style={{ marginTop: 16, borderCollapse: 'collapse' }}>
        <thead><tr>
          <th align="left">Użytkownik</th>
          <th align="left">Punkty</th>
          <th align="left">USD</th>
          <th align="left">PayPal</th>
          <th align="left">Status</th>
          <th align="left">Akcje</th>
        </tr></thead>
        <tbody>
          {list.map(p => (
            <tr key={p.id} style={{ borderTop: '1px solid #ddd' }}>
              <td>{p.user?.email}</td>
              <td>{p.points}</td>
              <td>{p.usdAmount}</td>
              <td>{p.paypalEmail}</td>
              <td>{p.status}</td>
              <td>
                {p.status === 'pending' ? (
                  <>
                    <button onClick={() => approve(p.id)}>Zatwierdź</button>{' '}
                    <button onClick={() => reject(p.id)}>Odrzuć</button>
                  </>
                ) : <em>—</em>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
