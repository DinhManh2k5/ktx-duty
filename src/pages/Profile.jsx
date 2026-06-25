import { LogOut, Crown, Moon, Sun } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useRoom } from '../context/RoomContext'
import { useTheme } from '../context/ThemeContext'

export default function Profile() {
  const { userData, logout } = useAuth()
  const { room } = useRoom()
  const { dark, toggleDark } = useTheme()

  return (
    <div className="space-y-6 max-w-md">
      <h1 className="text-2xl font-bold">Hồ sơ</h1>

      <div className="rounded-2xl border border-gray-200 dark:border-gray-800 p-6 bg-white dark:bg-gray-800/50">
        <div className="flex items-center gap-4 mb-5">
          <div className="w-14 h-14 rounded-full bg-primary-100 dark:bg-primary-500/20 flex items-center justify-center text-primary-700 dark:text-primary-400 font-bold text-xl">
            {userData?.fullName?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="font-semibold flex items-center gap-1.5">
              {userData?.fullName}
              {room?.adminUid === userData?.uid && <Crown size={14} className="text-amber-500" />}
            </p>
            <p className="text-sm text-gray-500">{room?.adminUid === userData?.uid ? 'Admin' : 'Thành viên'}</p>
          </div>
        </div>

        <dl className="space-y-3 text-sm">
          <Row label="Mã sinh viên" value={userData?.studentId} />
          <Row label="Email" value={userData?.email} />
          <Row label="Phòng" value={room?.id} />
        </dl>
      </div>

      <button
        onClick={toggleDark}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 font-medium text-sm"
      >
        {dark ? <Sun size={16} /> : <Moon size={16} />}
        {dark ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
      </button>

      <button
        onClick={logout}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-50 dark:bg-red-500/10 text-red-600 font-medium text-sm"
      >
        <LogOut size={16} /> Đăng xuất
      </button>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between">
      <dt className="text-gray-500">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  )
}
