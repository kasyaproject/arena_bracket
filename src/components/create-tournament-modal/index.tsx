import { Button } from '@/components/button'
import { DatePicker } from '@/components/date-picker'
import { Input } from '@/components/input'
import { Modal } from '@/components/modal'
import { Select } from '@/components/select'
import type { TournamentTier, TournamentVisibility } from '@/types'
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
    visibility,
    setVisibility,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    isSubmitting,
    errorMessage,
    handleSubmit,
  } = useCreateTournamentModal(isOpen, defaultGameId, onClose)

  const showGameSelect = !defaultGameId && games.length > 1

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

      {showGameSelect ? (
        <Select
          label="Game / Cabang"
          value={selectedGameId}
          disabled={isLoadingGames}
          onChange={(event) => setSelectedGameId(event.target.value)}
          options={gameOptions}
          required
        />
      ) : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <DatePicker
          label="Tanggal Mulai"
          value={startDate}
          onChange={setStartDate}
        />
        <DatePicker
          label="Tanggal Berakhir"
          value={endDate}
          minDate={startDate || undefined}
          onChange={setEndDate}
        />
      </div>

      <Select
        label="Tier Turnamen"
        value={tier}
        onChange={(event) => setTier(event.target.value as TournamentTier)}
        options={TOURNAMENT_TIERS}
      />

      <Select
        label="Visibilitas"
        value={visibility}
        onChange={(event) => setVisibility(event.target.value as TournamentVisibility)}
        hint={
          visibility === 'private'
            ? 'Tidak tampil di tabel global — hanya yang memiliki link yang bisa melihat.'
            : 'Tampil di tabel turnamen global dan bisa dilihat semua orang.'
        }
        options={[
          { value: 'public', label: 'Publik (Tampil di Tabel Global)' },
          { value: 'private', label: 'Privat (Hanya Lewat Link)' },
        ]}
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
