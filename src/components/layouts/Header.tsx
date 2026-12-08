import { Menu } from 'lucide-react'

interface HeaderProps {
  onMenuClick: () => void
}

export default function Header({ onMenuClick }: HeaderProps) {
  return (
    <header
      className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 md:px-8"
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-md p-2 text-gray-600 hover:bg-gray-100 md:hidden"
        >
          <Menu size={21} />
        </button>

        <h1 className="text-lg font-semibold text-gray-900">
          Workspace
        </h1>
      </div>

      <span className="text-sm text-gray-500">
        TaskFlow
      </span>
    </header>
  )
}