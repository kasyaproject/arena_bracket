import { useState } from 'react'
import type { FormEvent } from 'react'

export function useParticipantManager(params: {
  currentCount: number
  maxParticipants: number
  onAddParticipants: (names: string[]) => Promise<void>
}) {
  const { currentCount, maxParticipants, onAddParticipants } = params
  const [bulkInput, setBulkInput] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const remainingSlots = Math.max(0, maxParticipants - currentCount)

  async function handleAddSubmit(event: FormEvent) {
    event.preventDefault()
    setErrorMessage(null)

    const names = bulkInput
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

    if (names.length === 0) {
      setErrorMessage('Masukkan minimal 1 nama peserta atau tim.')
      return
    }
    if (names.length > remainingSlots) {
      setErrorMessage(
        `Slot tersisa hanya ${remainingSlots}. Kurangi jumlah peserta yang ditambahkan.`,
      )
      return
    }

    try {
      await onAddParticipants(names)
      setBulkInput('')
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Gagal menambahkan peserta.')
    }
  }

  return {
    bulkInput,
    setBulkInput,
    remainingSlots,
    errorMessage,
    handleAddSubmit,
  }
}
