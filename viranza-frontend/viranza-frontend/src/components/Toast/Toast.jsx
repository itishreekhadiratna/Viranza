import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { selectToast, clearToast } from '../../store/uiSlice.js'

export default function Toast() {
  const dispatch = useDispatch()
  const toast    = useSelector(selectToast)

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => dispatch(clearToast()), 3000)
    return () => clearTimeout(timer)
  }, [toast, dispatch])

  if (!toast) return null

  const icons = { success: 'ti-check', error: 'ti-alert-circle', info: 'ti-info-circle' }

  return (
    <div
      className="toast"
      style={{
        borderColor: toast.type === 'error' ? '#E24B4A' : 'var(--gold)',
        display: 'flex', alignItems: 'center', gap: 10,
      }}
    >
      <i className={`ti ${icons[toast.type] || 'ti-info-circle'}`}
        style={{ color: toast.type === 'error' ? '#E24B4A' : 'var(--gold)', fontSize: 16 }}
      />
      {toast.message}
    </div>
  )
}
