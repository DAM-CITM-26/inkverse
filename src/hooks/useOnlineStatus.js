import { useState, useEffect } from 'react'

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  useEffect(() => {
    // Actualizar el estado de conexión
    function actualizarConexion() {
      setIsOnline(navigator.onLine)
    }

    // Escuchar cambios de conexión
    window.addEventListener('online', actualizarConexion)
    window.addEventListener('offline', actualizarConexion)

    // Eliminar los listeners
    return () => {
      window.removeEventListener('online', actualizarConexion)
      window.removeEventListener('offline', actualizarConexion)
    }
  }, [])

  return isOnline
}