import { useState } from 'react'
import { useAuth } from '@/hooks/use-auth'
import type { UseLoginReturn } from './types'

export function useLogin(): UseLoginReturn {
  const { user, isLoading, signInWithGoogle } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleGoogleLogin() {
    setIsSubmitting(true)
    setErrorMessage(null)
    try {
      await signInWithGoogle()
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Gagal memulai login dengan Google.'
      setErrorMessage(message)
      setIsSubmitting(false)
    }
  }

  return {
    isAuthenticated: Boolean(user),
    isCheckingAuth: isLoading,
    isSubmitting,
    errorMessage,
    handleGoogleLogin,
  }
}
