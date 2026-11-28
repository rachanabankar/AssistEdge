import { useEffect, useState } from 'react'
import { API_BASE_URL } from '../config/constants'

let healthRequest

export function useServerWake() {
  const [status, setStatus] = useState('idle')

  useEffect(() => {
    let active = true
    const timer = setTimeout(() => {
      if (active) setStatus('waking')
    }, 3000)

    // Share the initial request across StrictMode's effect remounts.
    healthRequest ??= fetch(`${API_BASE_URL.replace(/\/+$/, '')}/health`, {
      signal: AbortSignal.timeout(90000),
    }).catch(() => {})

    healthRequest.finally(() => {
      clearTimeout(timer)
      if (active) setStatus('idle')
    })

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [])

  return status
}
