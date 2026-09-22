import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { getToken, adminApi } from './adminApi'

export default function RequireAuth({ children }) {
  const [status, setStatus] = useState('checking') // checking | ok | fail

  useEffect(() => {
    if (!getToken()) {
      setStatus('fail')
      return
    }
    adminApi.me().then(() => setStatus('ok')).catch(() => setStatus('fail'))
  }, [])

  if (status === 'checking') return null
  if (status === 'fail') return <Navigate to="/admin/login" replace />
  return children
}
