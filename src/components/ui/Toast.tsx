'use client'
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'

type ToastVariant = 'success' | 'error' | 'info'

interface Toast {
  id: number
  message: string
  variant: ToastVariant
}

interface ToastContextValue {
  toast: (message: string, variant?: ToastVariant) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const idRef = useRef(0)

  const toast = useCallback((message: string, variant: ToastVariant = 'success') => {
    const id = ++idRef.current
    setToasts(prev => [...prev, { id, message, variant }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 2400)
  }, [])

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map(t => (
          <ToastItem key={t.id} toast={t} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

function ToastItem({ toast }: { toast: Toast }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true))
    return () => cancelAnimationFrame(raf)
  }, [])

  const styles: Record<ToastVariant, string> = {
    success: 'border-[#06d6a0]/30 bg-[#06d6a0]/10 text-[#06d6a0]',
    error: 'border-red-500/30 bg-red-500/10 text-red-400',
    info: 'border-[#7c6aff]/30 bg-[#7c6aff]/10 text-[#7c6aff]',
  }

  const icons: Record<ToastVariant, string> = {
    success: '✓',
    error: '✕',
    info: '✦',
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-auto flex items-center gap-2.5 px-4 py-2.5 rounded-xl border backdrop-blur-md text-sm font-medium shadow-lg transition-all duration-200 ${styles[toast.variant]} ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}`}
    >
      <span className="text-base">{icons[toast.variant]}</span>
      <span>{toast.message}</span>
    </div>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    return { toast: () => {} }
  }
  return ctx
}
