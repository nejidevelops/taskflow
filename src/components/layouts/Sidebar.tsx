import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  X,
} from 'lucide-react'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

const navigation = [
  {
    name: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    name: 'Projects',
    path: '/projects',
    icon: FolderKanban,
  },
  {
    name: 'Tasks',
    path: '/tasks',
    icon: CheckSquare,
  },
]

export default function Sidebar({ isOpen, onClose}: SidebarProps) {
  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform duration-200 md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex h-16 items-centere justify-between border-b border-gray-200 px-6">
          <span className="text-xl font-bold text-gray-900">TaskFlow</span>

          <button
            className="rounded-md p-2 text-gray-500 hover:bg-gray-100 md:hidden"
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {navigation.map(({ name, path, icon: Icon}) => (
            <NavLink
              key={path}
              to={path}
              onClick={onClose}
              className={({ isActive}) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-gray-100 text-gray-900'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Icon size={18} />
              {name}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-gray-200 p-4 text-xs text-gray-500">
          TaskFlow Workspace
        </div>

      </aside>
    </>
  )
}