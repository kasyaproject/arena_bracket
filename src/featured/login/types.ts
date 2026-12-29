export interface UseLoginReturn {
  isAuthenticated: boolean
  isCheckingAuth: boolean
  isSubmitting: boolean
  errorMessage: string | null
  handleGoogleLogin: () => Promise<void>
}
