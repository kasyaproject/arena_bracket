import { Button } from '@/components/button'
import { Input } from '@/components/input'
import { Modal } from '@/components/modal'
import { ParticipantAvatar } from '@/components/participant-avatar'
import type { Participant } from '@/types'
import { cn } from '@/utils/cn'
import { toFlagLogoValue } from '@/utils/country-flags'
import { useParticipantLogoModal } from './hooks'
import type { ParticipantLogoModalProps } from './types'

function ParticipantLogoModalBody({
  participant,
  isSaving,
  onSaveLogo,
  onClose,
}: {
  participant: Participant
  isSaving: boolean
  onSaveLogo: (participantId: string, logoUrl: string | null) => Promise<void>
  onClose: () => void
}) {
  const {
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
  } = useParticipantLogoModal({ participant, onSaveLogo, onClose })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('flag')}
            className={cn(
              'rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors',
              activeTab === 'flag'
                ? 'border-indigo-400/70 bg-indigo-500/20 text-indigo-200'
                : 'border-slate-700 bg-slate-950/60 text-slate-400 hover:text-white',
            )}
          >
            Bendera Negara
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('image')}
            className={cn(
              'rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors',
              activeTab === 'image'
                ? 'border-indigo-400/70 bg-indigo-500/20 text-indigo-200'
                : 'border-slate-700 bg-slate-950/60 text-slate-400 hover:text-white',
            )}
          >
            Gambar / Logo Tim
          </button>
        </div>

        {participant.logoUrl ? (
          <Button
            variant="ghost"
            size="sm"
            disabled={isSaving}
            onClick={handleClearLogo}
            className="text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
          >
            Hapus Logo
          </Button>
        ) : null}
      </div>

      {activeTab === 'flag' ? (
        <div className="space-y-3">
          <Input
            placeholder="Cari negara (misal Indonesia, Jepang, USA)..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />

          <div className="grid max-h-64 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
            {filteredFlags.map((flag) => {
              const isSelected = participant.logoUrl === toFlagLogoValue(flag.code)
              return (
                <button
                  key={flag.code}
                  type="button"
                  disabled={isSaving}
                  onClick={() => handleSelectFlag(flag.code)}
                  className={cn(
                    'flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors',
                    isSelected
                      ? 'border-indigo-400 bg-indigo-500/20 text-white'
                      : 'border-slate-800 bg-slate-950/60 text-slate-200 hover:border-slate-700 hover:bg-slate-800/80',
                  )}
                >
                  <img
                    src={flag.svg}
                    alt={flag.name}
                    className="h-4 w-6 shrink-0 rounded-[3px] object-cover ring-1 ring-white/15"
                  />
                  <span className="truncate text-xs font-medium">{flag.name}</span>
                </button>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-900">
              {previewUrl ? (
                <ParticipantAvatar name={participant.name} logoUrl={previewUrl} size="md" />
              ) : (
                <span className="text-xs text-slate-500">Logo</span>
              )}
            </div>
            <div className="flex-1 space-y-1.5">
              <label className="inline-flex cursor-pointer items-center rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-700">
                Upload File Gambar
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              <p className="text-[11px] text-slate-400">
                PNG, JPG, WebP, atau SVG (otomatis dikompres ke 128×128).
              </p>
            </div>
          </div>

          <Input
            label="Atau Tempel URL Gambar"
            placeholder="https://example.com/logo-tim.png"
            value={imageUrlInput.startsWith('data:') ? '' : imageUrlInput}
            onChange={(event) => {
              setImageUrlInput(event.target.value)
              setPreviewUrl(event.target.value.trim() || null)
            }}
          />

          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose} disabled={isSaving}>
              Batal
            </Button>
            <Button isLoading={isSaving} onClick={handleSaveImage}>
              Simpan Logo
            </Button>
          </div>
        </div>
      )}

      {errorMessage ? (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
          {errorMessage}
        </div>
      ) : null}
    </div>
  )
}

export function ParticipantLogoModal({
  participant,
  isSaving,
  onClose,
  onSaveLogo,
}: ParticipantLogoModalProps) {
  return (
    <Modal
      isOpen={Boolean(participant)}
      size="lg"
      title={participant ? `Logo / Bendera — ${participant.name}` : 'Logo / Bendera'}
      description="Pilih bendera negara atau upload logo tim / organisasi."
      onClose={onClose}
    >
      {participant ? (
        <ParticipantLogoModalBody
          key={participant.id}
          participant={participant}
          isSaving={isSaving}
          onSaveLogo={onSaveLogo}
          onClose={onClose}
        />
      ) : null}
    </Modal>
  )
}
