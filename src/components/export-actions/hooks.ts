import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { exportBracketToPdf, exportBracketToPng } from '@/utils/export-bracket'

export function useExportActions(
  bracketRef: RefObject<HTMLDivElement | null>,
  tournamentName: string,
) {
  const menuRef = useRef<HTMLDivElement | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [exportingType, setExportingType] = useState<'png' | 'pdf' | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen) return

    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  async function handleExport(type: 'png' | 'pdf') {
    const target = bracketRef.current
    if (!target) return

    setIsOpen(false)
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
    menuRef,
    isOpen,
    toggleOpen: () => setIsOpen((prev) => !prev),
    exportingType,
    errorMessage,
    handleExportPng: () => handleExport('png'),
    handleExportPdf: () => handleExport('pdf'),
  }
}
