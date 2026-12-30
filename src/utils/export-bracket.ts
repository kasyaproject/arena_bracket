import { toPng } from 'html-to-image'
import { jsPDF } from 'jspdf'

function sanitizeFileName(name: string): string {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .slice(0, 60) || 'bracket'
  )
}

async function renderBracketDataUrl(element: HTMLElement, transparent: boolean) {
  const width = element.scrollWidth
  const height = element.scrollHeight
  const isLight = document.documentElement.dataset.theme === 'light'
  const isBilliard = document.documentElement.dataset.gameTheme === 'billiard'
  const backgroundColor = isBilliard
    ? isLight
      ? '#dceef8'
      : '#0b263a'
    : isLight
      ? '#f4f4f2'
      : '#0a0a0c'

  const dataUrl = await toPng(element, {
    backgroundColor: transparent ? undefined : backgroundColor,
    pixelRatio: 2,
    width,
    height,
    style: {
      width: `${width}px`,
      height: `${height}px`,
      ...(transparent
        ? {
            backgroundColor: 'transparent',
            backgroundImage: 'none',
            boxShadow: 'none',
            borderColor: 'transparent',
          }
        : {}),
    },
  })

  return { dataUrl, width, height, isLight, isBilliard }
}

export async function exportBracketToPng(
  element: HTMLElement,
  tournamentName: string,
): Promise<void> {
  const { dataUrl } = await renderBracketDataUrl(element, true)
  const link = document.createElement('a')
  link.download = `${sanitizeFileName(tournamentName)}-bracket.png`
  link.href = dataUrl
  link.click()
}

export async function exportBracketToPdf(
  element: HTMLElement,
  tournamentName: string,
): Promise<void> {
  const { dataUrl, width, height, isLight, isBilliard } = await renderBracketDataUrl(
    element,
    false,
  )
  const orientation = width >= height ? 'landscape' : 'portrait'
  const padding = 24
  const pdf = new jsPDF({
    orientation,
    unit: 'px',
    format: [width + padding * 2, height + padding * 2],
  })

  if (isBilliard) {
    if (isLight) {
      pdf.setFillColor(220, 238, 248)
    } else {
      pdf.setFillColor(11, 38, 58)
    }
  } else if (isLight) {
    pdf.setFillColor(244, 244, 242)
  } else {
    pdf.setFillColor(10, 10, 12)
  }
  pdf.rect(0, 0, width + padding * 2, height + padding * 2, 'F')
  pdf.addImage(dataUrl, 'PNG', padding, padding, width, height)
  pdf.save(`${sanitizeFileName(tournamentName)}-bracket.pdf`)
}
