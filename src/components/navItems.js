import { Home, Users, History, BarChart3, User } from 'lucide-react'

export const NAV_ITEMS = [
  { to: '/', label: 'Trang chủ', icon: Home, end: true },
  { to: '/members', label: 'Thành viên', icon: Users },
  { to: '/history', label: 'Lịch sử', icon: History },
  { to: '/statistics', label: 'Thống kê', icon: BarChart3 },
  { to: '/profile', label: 'Hồ sơ', icon: User },
]
