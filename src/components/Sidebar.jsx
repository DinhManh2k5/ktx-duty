import { NavLink } from 'react-router-dom'
import { LogOut, Moon, Sun, Droplets } from 'lucide-react'
import { NAV_ITEMS } from './navItems'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

export default function Sidebar() {
  const { userData, logout } = useAuth()
  const { dark, toggleDark } = useTheme()

  return (
    <aside className="hidden md:flex md:flex-col w-64 shrink-0 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 h-screen sticky top-0">
      <div className="flex items-center gap-2 px-6 py-5">
        <Droplets className="text-primary-600" size={24} />
        <span className="font-bold text-lg">KTX Duty</span>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary-50 dark:bg-primary-500/10 text-primary-700 dark:text-primary-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 pb-5 space-y-1">
        <button
          onClick={toggleDark}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          {dark ? <Sun size={18} /> : <Moon size={18} />}
          {dark ? 'Chế độ sáng' : 'Chế độ tối'}
        </button>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"
        >
          <LogOut size={18} />
          Đăng xuất
        </button>
        {userData && (
          <div className="flex items-center gap-3 px-3 pt-3 mt-2 border-t border-gray-100 dark:border-gray-800">
            <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-500/20 flex items-center justify-center text-primary-700 dark:text-primary-400 font-semibold text-sm">
              {userData.fullName?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{userData.fullName}</p>
              <p className="text-xs text-gray-500 truncate">{userData.studentId}</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}
