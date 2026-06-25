import { useEffect, useState } from 'react'
import { collection, onSnapshot } from 'firebase/firestore'
import { db } from '../services/firebase'
import { useRoom } from '../context/RoomContext'
import Loading from '../components/Loading'

export default function Statistics() {
  const { room, members, loading: roomLoading } = useRoom()
  const [stats, setStats] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!room) return
    const unsub = onSnapshot(collection(db, 'rooms', room.id, 'stats'), (snap) => {
      const map = {}
      snap.docs.forEach((d) => (map[d.id] = d.data()))
      setStats(map)
      setLoading(false)
    })
    return unsub
  }, [room])

  if (roomLoading || loading) return <Loading full />
  if (!room) return null

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Thống kê</h1>

      <div className="rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Tên</th>
              <th className="px-4 py-3 font-medium text-center">Quét nhà</th>
              <th className="px-4 py-3 font-medium text-center">Thay nước</th>
              <th className="px-4 py-3 font-medium">Trực gần nhất</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {members.map((m) => {
              const s = stats[m.uid] || {}
              return (
                <tr key={m.uid} className="bg-white dark:bg-gray-800/50">
                  <td className="px-4 py-3 font-medium">{m.fullName}</td>
                  <td className="px-4 py-3 text-center">{s.quetNhaCount || 0}</td>
                  <td className="px-4 py-3 text-center">{s.thayNuocCount || 0}</td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(s.lastDutyDate)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function formatDate(ts) {
  if (!ts?.toDate) return '—'
  return ts.toDate().toLocaleDateString('vi-VN')
}
