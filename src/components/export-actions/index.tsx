import { Button } from '@/components/button'
import { useExportActions } from './hooks'
import type { ExportActionsProps } from './types'

export function ExportActions({ bracketRef, tournamentName }: ExportActionsProps) {
  const { exportingType, errorMessage, handleExportPng, handleExportPdf } = useExportActions(
    bracketRef,
    tournamentName,
  )

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="secondary"
        size="sm"
        isLoading={exportingType === 'png'}
        disabled={exportingType !== null}
        onClick={handleExportPng}
      >
        Export PNG
      </Button>
      <Button
        variant="secondary"
        size="sm"
        isLoading={exportingType === 'pdf'}
        disabled={exportingType !== null}
        onClick={handleExportPdf}
      >
        Export PDF
      </Button>
      {errorMessage ? <span className="text-xs text-rose-400">{errorMessage}</span> : null}
    </div>
  )
}
