import { LoaderCircle } from "lucide-react";

interface LoadingSpinnerProps {
  label?: string
  fullPage?: boolean
}

export default function LoadingSpinner ({
  label ="Loading...",
  fullPage = false
}: LoadingSpinnerProps) {
  return (
    <div
      className={`flex items-center justify-center gap-3 ${
        fullPage ? 'min-h-screen' : 'py-10'
      }`}
      role="status"
      aria-live="polite"
    >
      <LoaderCircle 
        size={22}
        className="animate-spin text-gray-600"
      />

      <span className="text-sm text-gray-600">{label}</span>
    </div>
  )
}