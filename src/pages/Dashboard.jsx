import { useState } from 'react'
import toast from 'react-hot-toast'
import { Sparkles, Droplet, Copy } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useRoom } from '../context/RoomContext'
import { confirmDuty } from '../services/duty'
import ConfirmDialog from '../components/ConfirmDialog'
import Loading from '../components/Loading'

const TASKS = [
  {
    key: 'quetNha',
    label: 'quét nhà',
    icon: Sparkles,
    badgeClass: 'bg-amber-100 dark:bg-amber-500/10',
    iconClass: 'text-amber-600',
  },
  {
    key: 'thayNuoc',
    label: 'thay nước',
    icon: Droplet,
    badgeClass: 'bg-sky-100 dark:bg-sky-500/10',
    iconClass: 'text-sky-600',
  },
]

export default function Dashboard() {
  const { userData } = useAuth()
  const { room, members, memberName, loading } = useRoom()
  const [confirming, setConfirming] = useState(null) // task key pending confirm

  if (loading) return <Loading full />
  if (!room) return null

  async function handleConfirm(taskKey) {
    try {
      const name = await confirmDuty({
        roomCode: room.id,
        task: taskKey,
        members,
        actorData: userData,
      })
      toast.success(`Đã xác nhận ${name} hoàn thành!`)
    } catch (err) {
      toast.error(err.message || 'Có lỗi xảy ra.')
    } finally {
      setConfirming(null)
    }
  }

  function copyRoomCode() {
    navigator.clipboard.writeText(room.id)
    toast.success('Đã sao chép mã phòng!')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Xin chào, {userData?.fullName?.split(' ').pop()} 👋</h1>
          <button
            onClick={copyRoomCode}
            className="flex items-center gap-1.5 text-sm text-gray-500 mt-1 hover:text-primary-600"
          >
            Phòng <span className="font-semibold">{room.id}</span> <Copy size={13} />
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {TASKS.map(({ key, label, icon: Icon, badgeClass, iconClass }) => {
          const order = room.dutyOrder?.[key] || []
          const currentUid = order[0]
          const nextUid = order[1]
          const isMyTurn = currentUid === userData?.uid

          return (
            <div
              key={key}
              className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800/50 p-5"
            >
              <div className="flex items-center gap-2 mb-4">
                <div className={`w-9 h-9 rounded-xl ${badgeClass} flex items-center justify-center`}>
                  <Icon size={18} className={iconClass} />
                </div>
                <p className="font-semibold capitalize">Đến lượt {label}</p>
              </div>

              <p className="text-2xl font-bold mb-1">{memberName(currentUid)}</p>
              {isMyTurn && (
                <span className="inline-block text-xs font-medium text-primary-600 bg-primary-50 dark:bg-primary-500/10 px-2 py-0.5 rounded-full mb-3">
                  Đến lượt bạn!
                </span>
              )}
              {nextUid && (
                <p className="text-sm text-gray-500 mb-4">
                  Tiếp theo: <span className="font-medium">{memberName(nextUid)}</span>
                </p>
              )}

              <button
                onClick={() => setConfirming(key)}
                disabled={!currentUid}
                className="w-full py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-medium text-sm disabled:opacity-50"
              >
                Đã {label}
              </button>
            </div>
          )
        })}
      </div>

      <ConfirmDialog
        open={!!confirming}
        danger={false}
        title="Xác nhận hoàn thành"
        message={
          confirming
            ? `Xác nhận "${memberName(room.dutyOrder?.[confirming]?.[0])}" đã ${
                TASKS.find((t) => t.key === confirming)?.label
              } xong? Thứ tự sẽ được chuyển sang người tiếp theo.`
            : ''
        }
        onCancel={() => setConfirming(null)}
        onConfirm={() => handleConfirm(confirming)}
      />
    </div>
  )
}
