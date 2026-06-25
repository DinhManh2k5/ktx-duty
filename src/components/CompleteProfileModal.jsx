import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function CompleteProfileModal({ user, onDone }) {
  const { completeGoogleProfile } = useAuth()
  const [fullName, setFullName] = useState(user.displayName || '')
  const [studentId, setStudentId] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await completeGoogleProfile({
        uid: user.uid,
        fullName,
        studentId,
        email: user.email,
        photoURL: user.photoURL,
      })
      onDone()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-sm p-6">
        <h3 className="text-lg font-semibold mb-1">Hoàn tất hồ sơ</h3>
        <p className="text-sm text-gray-500 mb-5">Vui lòng cung cấp thêm thông tin để tiếp tục.</p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            required
            placeholder="Họ và tên"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <input
            required
            placeholder="Mã sinh viên"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-medium disabled:opacity-60"
          >
            {loading ? 'Đang lưu...' : 'Hoàn tất'}
          </button>
        </form>
      </div>
    </div>
  )
}
