import { Button } from '@/components/button'
import { DatePicker } from '@/components/date-picker'
import { Input } from '@/components/input'
import { Modal } from '@/components/modal'
import { Select } from '@/components/select'
import { isGameAvailable } from '@/lib/game-profiles'
import type { TournamentTier } from '@/types'
import {
  PRIZE_CURRENCIES,
  formatNumberForCurrency,
  getCurrencyMeta,
} from '@/utils/prize-pool'
import type { PrizeCurrency } from '@/utils/prize-pool'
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
    prizeCurrency,
    setPrizeCurrency,
    prizePoolAmount,
    setPrizePoolRaw,
    isSubmitting,
    errorMessage,
    handleSubmit,
  } = useCreateTournamentModal(isOpen, defaultGameId, onClose)

  const showGameSelect = !defaultGameId

  const gameOptions = [
    {
      value: '',
      label: isLoadingGames ? 'Memuat daftar game...' : '-- Pilih Game / Cabang --',
      disabled: true,
    },
    ...games.map((item) => {
      const available = isGameAvailable(item.name)
      return {
        value: item.id,
        label: available
          ? `${item.name} (${item.category})`
          : `${item.name} (${item.category}) — Segera hadir`,
        disabled: !available,
      }
    }),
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

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-slate-200">
          Total Prizepool (Opsional)
        </label>
        <div className="grid grid-cols-[7.5rem_1fr] gap-2">
          <Select
            aria-label="Mata uang prizepool"
            value={prizeCurrency}
            onChange={(event) => setPrizeCurrency(event.target.value as PrizeCurrency)}
            options={PRIZE_CURRENCIES.map((c) => ({ value: c.code, label: c.label }))}
          />
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs font-semibold text-slate-400">
              {getCurrencyMeta(prizeCurrency).symbol}
            </span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="10.000.000"
              value={formatNumberForCurrency(prizePoolAmount, prizeCurrency)}
              onChange={(event) => setPrizePoolRaw(event.target.value)}
              className="h-10 w-full rounded-md border border-slate-700 bg-slate-900 pl-9 pr-3 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500/40"
            />
          </div>
        </div>
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-md border border-slate-800 bg-slate-950/60 p-3 transition-colors hover:border-slate-700">
        <input
          type="checkbox"
          checked={visibility === 'private'}
          onChange={(event) => setVisibility(event.target.checked ? 'private' : 'public')}
          className="mt-0.5 h-4 w-4 shrink-0 rounded-xs border-slate-600 accent-indigo-500"
        />
        <div className="min-w-0">
          <span className="block text-sm font-medium text-slate-100">
            Turnamen Privat
          </span>
          <span className="mt-0.5 block text-xs text-slate-400">
            Hanya yang memiliki link yang bisa melihat turnamen
          </span>
        </div>
      </label>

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
