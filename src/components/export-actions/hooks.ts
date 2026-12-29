import { useState } from 'react'
import type { RefObject } from 'react'
import { exportBracketToPdf, exportBracketToPng } from '@/utils/export-bracket'

export function useExportActions(
  bracketRef: RefObject<HTMLDivElement | null>,
  tournamentName: string,
) {
  const [exportingType, setExportingType] = useState<'png' | 'pdf' | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleExport(type: 'png' | 'pdf') {
    const target = bracketRef.current
    if (!target) return

    setExportingType(type)
    setErrorMessage(null)
    try {
      if (type === 'png') {
        await exportBracketToPng(target, tournamentName)
      } else {
        await exportBracketToPdf(target, tournamentName)
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Gagal mengekspor bracket.',
      )
    } finally {
      setExportingType(null)
    }
  }

  return {
    exportingType,
    errorMessage,
    handleExportPng: () => handleExport('png'),
    handleExportPdf: () => handleExport('pdf'),
  }
}
