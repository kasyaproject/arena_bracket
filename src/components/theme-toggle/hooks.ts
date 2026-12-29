import { useCallback, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { applyThemeToDocument, useTheme } from '@/hooks/use-theme'
import type { ThemeMode } from '@/hooks/use-theme'
import type { ThemeTransitionDirection } from './types'

type ViewTransitionDocument = Document & {
  startViewTransition?: (updateCallback: () => void | Promise<void>) => {
    ready: Promise<void>
    finished: Promise<void>
  }
}

function getClipKeyframes(direction: ThemeTransitionDirection): [string, string] {
  switch (direction) {
    case 'ltr':
      return ['inset(0 100% 0 0)', 'inset(0 0 0 0)']
    case 'rtl':
      return ['inset(0 0 0 100%)', 'inset(0 0 0 0)']
    case 'ttb':
      return ['inset(0 0 100% 0)', 'inset(0 0 0 0)']
    case 'btt':
      return ['inset(100% 0 0 0)', 'inset(0 0 0 0)']
  }
}

export function useThemeToggle(direction: ThemeTransitionDirection = 'ltr') {
  const { theme, isDark, setTheme } = useTheme()
  const [visualDark, setVisualDark] = useState(isDark)
  const isTransitioningRef = useRef(false)

  const handleToggle = useCallback(async () => {
    if (isTransitioningRef.current) return

    const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark'
    const nextIsDark = nextTheme === 'dark'
    const doc = document as ViewTransitionDocument
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!doc.startViewTransition || prefersReducedMotion) {
      applyThemeToDocument(nextTheme)
      setTheme(nextTheme)
      setVisualDark(nextIsDark)
      return
    }

    isTransitioningRef.current = true
    try {
      const transition = doc.startViewTransition(() => {
        flushSync(() => {
          applyThemeToDocument(nextTheme)
          setTheme(nextTheme)
        })
      })

      await transition.ready

      // Trigger knob slide & icon rotation live on top of the wipe transition
      window.requestAnimationFrame(() => {
        setVisualDark(nextIsDark)
      })

      const [fromClip, toClip] = getClipKeyframes(direction)
      await document.documentElement.animate(
        { clipPath: [fromClip, toClip] },
        {
          duration: 700,
          easing: 'ease-in-out',
          pseudoElement: '::view-transition-new(root)',
        },
      ).finished
    } catch {
      applyThemeToDocument(nextTheme)
      setTheme(nextTheme)
      setVisualDark(nextIsDark)
    } finally {
      isTransitioningRef.current = false
    }
  }, [direction, setTheme, theme])

  return {
    theme,
    isDark: visualDark,
    handleToggle,
  }
}
