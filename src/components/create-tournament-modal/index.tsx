import { Button } from '@/components/button'
import { Input } from '@/components/input'
import { Modal } from '@/components/modal'
import { Select } from '@/components/select'
import type { TournamentTier } from '@/types'
import { TOURNAMENT_TIERS } from '@/utils/tier'
import { useCreateTournamentModal } from './hooks'
import type { CreateTournamentModalProps } from './types'

function CreateTournamentForm({
  isOpen,
  defaultGameId,
  onClose,
}: CreateTournamentModalProps) {
  const {
    games,
    isLoadingGames,
    name,
    setName,
    selectedGameId,
    setSelectedGameId,
    tier,
    setTier,
    isSubmitting,
    errorMessage,
    handleSubmit,
  } = useCreateTournamentModal(isOpen, defaultGameId, onClose)

  const gameOptions = [
    {
      value: '',
      label: isLoadingGames ? 'Memuat daftar game...' : '-- Pilih Game / Cabang --',
    },
    ...games.map((item) => ({
      value: item.id,
      label: `${item.name} (${item.category})`,
    })),
  ]

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Nama Turnamen"
        placeholder="Contoh: Piala Komunitas Season 3"
        value={name}
        onChange={(event) => setName(event.target.value)}
        required
        autoFocus
      />

      <Select
        label="Game / Cabang"
        value={selectedGameId}
        disabled={isLoadingGames}
        onChange={(event) => setSelectedGameId(event.target.value)}
        options={gameOptions}
        required
      />

      <Select
        label="Tier Turnamen"
        value={tier}
        onChange={(event) => setTier(event.target.value as TournamentTier)}
        options={TOURNAMENT_TIERS}
      />

      {errorMessage ? (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
          {errorMessage}
        </div>
      ) : null}

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
          Batal
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          Lanjut Atur Bracket
        </Button>
      </div>
    </form>
  )
}

export function CreateTournamentModal({
  isOpen,
  defaultGameId,
  onClose,
}: CreateTournamentModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      title="Buat Turnamen Baru"
      description="Pengaturan skor, peserta, dan bracket diatur langsung di halaman berikutnya."
      onClose={onClose}
    >
      {isOpen ? (
        <CreateTournamentForm
          key={defaultGameId ?? 'any'}
          isOpen={isOpen}
          defaultGameId={defaultGameId}
          onClose={onClose}
        />
      ) : null}
    </Modal>
  )
}
