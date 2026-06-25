import { useState } from 'react'
import toast from 'react-hot-toast'
import { Trash2, ArrowUp, ArrowDown, Crown, Copy, UserPlus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useRoom } from '../context/RoomContext'
import { removeMember, updateDutyOrder } from '../services/room'
import ConfirmDialog from '../components/ConfirmDialog'
import Loading from '../components/Loading'

const TASKS = [
  { key: 'quetNha', label: 'Quét nhà' },
  { key: 'thayNuoc', label: 'Thay nước' },
]

export default function Members() {
  const { userData } = useAuth()
  const { room, members, memberName, loading } = useRoom()
  const [removing, setRemoving] = useState(null)
  const [activeTab, setActiveTab] = useState('list')

  const isAdmin = room?.adminUid === userData?.uid

  if (loading) return <Loading full />
  if (!room) return null

  async function handleRemove() {
    try {
      await removeMember(room.id, removing.uid, userData)
      toast.success(`Đã xóa ${removing.fullName} khỏi phòng.`)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setRemoving(null)
    }
  }

  function move(taskKey, index, direction) {
    const order = [...(room.dutyOrder?.[taskKey] || [])]
    const newIndex = index + direction
    if (newIndex < 0 || newIndex >= order.length) return
    ;[order[index], order[newIndex]] = [order[newIndex], order[index]]
    updateDutyOrder(room.id, taskKey, order, userData).catch((err) => toast.error(err.message))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Thành viên</h1>
        <button
          onClick={() => {
            navigator.clipboard.writeText(room.id)
            toast.success('Đã sao chép mã phòng để mời bạn cùng phòng!')
          }}
          className="flex items-center gap-1.5 text-sm font-medium text-primary-600 bg-primary-50 dark:bg-primary-500/10 px-3 py-1.5 rounded-lg"
        >
          <UserPlus size={15} /> Mời ({room.id}) <Copy size={13} />
        </button>
      </div>

      <div className="flex gap-2">
        <TabButton active={activeTab === 'list'} onClick={() => setActiveTab('list')}>
          Danh sách
        </TabButton>
        {isAdmin && (
          <TabButton active={activeTab === 'order'} onClick={() => setActiveTab('order')}>
            Thứ tự trực
          </TabButton>
        )}
      </div>

      {activeTab === 'list' && (
        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden divide-y divide-gray-100 dark:divide-gray-800">
          {members.map((m) => (
            <div key={m.uid} className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-800/50">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-500/20 flex items-center justify-center text-primary-700 dark:text-primary-400 font-semibold text-sm shrink-0">
                  {m.fullName?.[0]?.toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-sm flex items-center gap-1.5 truncate">
                    {m.fullName}
                    {room.adminUid === m.uid && <Crown size={13} className="text-amber-500 shrink-0" />}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {m.studentId} · {m.email}
                  </p>
                </div>
              </div>
              {isAdmin && m.uid !== room.adminUid && (
                <button
                  onClick={() => setRemoving(m)}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg shrink-0"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {activeTab === 'order' && isAdmin && (
        <div className="grid sm:grid-cols-2 gap-4">
          {TASKS.map(({ key, label }) => (
            <div key={key} className="rounded-2xl border border-gray-200 dark:border-gray-800 p-4">
              <p className="font-semibold mb-3 text-sm">{label}</p>
              <div className="space-y-1.5">
                {(room.dutyOrder?.[key] || []).map((uid, i) => (
                  <div
                    key={uid}
                    className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 rounded-lg px-3 py-2 text-sm"
                  >
                    <span className="truncate">
                      <span className="text-gray-400 mr-1.5">{i + 1}.</span>
                      {memberName(uid)}
                    </span>
                    <div className="flex gap-1 shrink-0">
                      <button
                        onClick={() => move(key, i, -1)}
                        disabled={i === 0}
                        className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded disabled:opacity-30"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        onClick={() => move(key, i, 1)}
                        disabled={i === (room.dutyOrder?.[key]?.length || 0) - 1}
                        className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded disabled:opacity-30"
                      >
                        <ArrowDown size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!removing}
        title="Xóa thành viên"
        message={`Bạn có chắc muốn xóa "${removing?.fullName}" khỏi phòng? Hành động này không thể hoàn tác.`}
        onCancel={() => setRemoving(null)}
        onConfirm={handleRemove}
      />
    </div>
  )
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-lg text-sm font-medium ${
        active
          ? 'bg-primary-600 text-white'
          : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
      }`}
    >
      {children}
    </button>
  )
}
