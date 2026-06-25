import { useEffect, useState } from 'react'
import { collection, onSnapshot, orderBy, query, limit } from 'firebase/firestore'
import { db } from '../services/firebase'
import { useRoom } from '../context/RoomContext'
import Loading from '../components/Loading'

const FILTERS = [
  { key: 'all', label: 'Tất cả' },
  { key: 'quetNha', label: 'Quét nhà' },
  { key: 'thayNuoc', label: 'Thay nước' },
]

export default function History() {
  const { room, loading: roomLoading } = useRoom()
  const [entries, setEntries] = useState([])
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [view, setView] = useState('history')

  useEffect(() => {
    if (!room) return
    const q = query(
      collection(db, 'rooms', room.id, 'history'),
      orderBy('timestamp', 'desc'),
      limit(100)
    )
    const unsub = onSnapshot(q, (snap) => {
      setEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
      setLoading(false)
    })
    const logQ = query(
      collection(db, 'rooms', room.id, 'activity_logs'),
      orderBy('timestamp', 'desc'),
      limit(100)
    )
    const unsubLogs = onSnapshot(logQ, (snap) => {
      setLogs(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
    return () => {
      unsub()
      unsubLogs()
    }
  }, [room])

  if (roomLoading || loading) return <Loading full />
  if (!room) return null

  const filtered = filter === 'all' ? entries : entries.filter((e) => e.task === filter)

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Lịch sử & Nhật ký</h1>

      <div className="flex gap-2">
        <button
          onClick={() => setView('history')}
          className={`px-4 py-2 rounded-lg text-sm font-medium ${
            view === 'history' ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
          }`}
        >
          Lịch sử trực
        </button>
        <button
          onClick={() => setView('log')}
          className={`px-4 py-2 rounded-lg text-sm font-medium ${
            view === 'log' ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
          }`}
        >
          Nhật ký hoạt động
        </button>
      </div>

      {view === 'history' && (
        <>
      <div className="flex gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
              filter === f.key
                ? 'bg-primary-50 dark:bg-primary-500/10 text-primary-600 border border-primary-200 dark:border-primary-500/30'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="text-gray-500 text-sm text-center py-10">Chưa có lịch sử nào.</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((e) => (
            <div key={e.id} className="rounded-xl border border-gray-200 dark:border-gray-800 p-4 bg-white dark:bg-gray-800/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-primary-600 bg-primary-50 dark:bg-primary-500/10 px-2 py-0.5 rounded-full">
                  {e.task === 'quetNha' ? 'Quét nhà' : 'Thay nước'}
                </span>
                <span className="text-xs text-gray-400">{formatTime(e.timestamp)}</span>
              </div>
              <p className="text-sm">
                Người thực hiện: <span className="font-medium">{e.assignedName}</span>
              </p>
              <p className="text-sm text-gray-500">
                Xác nhận bởi: <span className="font-medium">{e.confirmedByName}</span>
              </p>
            </div>
          ))}
        </div>
      )}
        </>
      )}

      {view === 'log' && (
        logs.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-10">Chưa có nhật ký nào.</p>
        ) : (
          <div className="space-y-2">
            {logs.map((l) => (
              <div key={l.id} className="rounded-xl border border-gray-200 dark:border-gray-800 px-4 py-3 bg-white dark:bg-gray-800/50 text-sm">
                <p>
                  <span className="font-medium">{l.detail}</span>
                </p>
                <p className="text-xs text-gray-400 mt-1">{formatTime(l.timestamp)}</p>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  )
}

function formatTime(ts) {
  if (!ts?.toDate) return ''
  return ts.toDate().toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
