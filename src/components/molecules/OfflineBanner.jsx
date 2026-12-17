import { WifiOff } from 'lucide-react'
import { useOnlineStatus } from '../../hooks/useOnlineStatus'

function OfflineBanner() {
  const isOnline = useOnlineStatus()

  // No mostrar el aviso si hay conexión
  if (isOnline) {
    return null
  }

  return (
    <div className="offline-banner" role="status">
      <WifiOff size={18} />
      <span>
        You're offline. Some features may be unavailable.
      </span>
    </div>
  )
}

export default OfflineBanner