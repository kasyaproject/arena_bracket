import { useMemo, useState } from 'react'
import type { ChangeEvent } from 'react'
import type { Participant } from '@/types'
import { COUNTRY_FLAGS, isFlagLogo, toFlagLogoValue } from '@/utils/country-flags'
import { resizeImageFileToDataUrl } from '@/utils/resize-image'

export type LogoPickerTab = 'flag' | 'image'

export function useParticipantLogoModal(params: {
  participant: Participant
  onSaveLogo: (participantId: string, logoUrl: string | null) => Promise<void>
  onClose: () => void
}) {
  const { participant, onSaveLogo, onClose } = params
  const initialIsFlag = !participant.logoUrl || isFlagLogo(participant.logoUrl)

  const [activeTab, setActiveTab] = useState<LogoPickerTab>(initialIsFlag ? 'flag' : 'image')
  const [searchQuery, setSearchQuery] = useState('')
  const [imageUrlInput, setImageUrlInput] = useState(
    participant.logoUrl && !isFlagLogo(participant.logoUrl) ? participant.logoUrl : '',
  )
  const [previewUrl, setPreviewUrl] = useState<string | null>(participant.logoUrl ?? null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const filteredFlags = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return COUNTRY_FLAGS
    return COUNTRY_FLAGS.filter(
      (flag) => flag.name.toLowerCase().includes(q) || flag.code.toLowerCase().includes(q),
    )
  }, [searchQuery])

  async function handleSelectFlag(code: string) {
    setErrorMessage(null)
    try {
      await onSaveLogo(participant.id, toFlagLogoValue(code))
      onClose()
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Gagal menyimpan bendera.')
    }
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setErrorMessage(null)

    if (!file.type.startsWith('image/')) {
      setErrorMessage('File harus berupa gambar (PNG, JPG, WebP, SVG).')
      return
    }

    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 128)
      setPreviewUrl(dataUrl)
      setImageUrlInput(dataUrl)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Gagal memproses gambar.')
    }
  }

  async function handleSaveImage() {
    setErrorMessage(null)
    const trimmed = imageUrlInput.trim()
    if (!trimmed) {
      setErrorMessage('Upload gambar atau masukkan URL gambar terlebih dahulu.')
      return
    }
    try {
      await onSaveLogo(participant.id, trimmed)
      onClose()
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Gagal menyimpan logo.')
    }
  }

  async function handleClearLogo() {
    setErrorMessage(null)
    try {
      await onSaveLogo(participant.id, null)
      onClose()
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Gagal menghapus logo.')
    }
  }

  return {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    filteredFlags,
    imageUrlInput,
    setImageUrlInput,
    previewUrl,
    setPreviewUrl,
    errorMessage,
    handleSelectFlag,
    handleFileChange,
    handleSaveImage,
    handleClearLogo,
  }
}
