import { useState, useEffect } from 'react'
import type { GyroStatus } from './Scene'
import PortfolioTypographyHero from './PortfolioTypographyHero'
import { getLenis } from '../utils/lenis'

interface UIOverlayProps {
  gyroStatus: GyroStatus
  onContinue?: () => void
  isTransitioning?: boolean
  isLoaded?: boolean
}

export default function UIOverlay({
  gyroStatus,
  onContinue,
  isTransitioning,
  isLoaded = false,
}: UIOverlayProps) {
  const [hideScrollHint, setHideScrollHint] = useState(false)

  useEffect(() => {
    const checkScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight
      if (total <= 0) return
      const prog = window.scrollY / total
      setHideScrollHint(prog > 0.82)
    }

    const lenis = getLenis()
    if (lenis) {
      lenis.on('scroll', checkScroll)
    }
    window.addEventListener('scroll', checkScroll, { passive: true })
    checkScroll()

    return () => {
      window.removeEventListener('scroll', checkScroll)
      if (lenis) {
        lenis.off('scroll', checkScroll)
      }
    }
  }, [])

  return (
    <div
      className={`relative z-10 w-full pointer-events-none transition-opacity duration-300 ${
        isTransitioning ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Mobile touch-drag fallback hint when gyro is denied or unsupported */}
      {(gyroStatus === 'denied' || gyroStatus === 'unsupported') && (
        <div className="fixed bottom-14 left-4 sm:left-8 z-50 pointer-events-none md:hidden">
          <div className="px-3 py-1.5 rounded-lg bg-[#161216]/85 backdrop-blur-md border border-white/15 text-[11px] font-mono text-[#eef2f6] flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#8A0000]" />
            <span>Drag to look around</span>
          </div>
        </div>
      )}

      {/* ============================ SAKURA SHRINE WALK ======================= */}
      <div id="scroll-container" className="text-[#161216]">
        {/* Pinned Premium Animated PORTFOLIO Typography Hero Section */}
        <PortfolioTypographyHero isLoaded={isLoaded} onContinue={onContinue} />

        {/* Bottom-Left Refined Scroll Cue (fades cleanly when Click to Continue arrives) */}
        <div
          className={`fixed bottom-5 sm:bottom-7 left-4 sm:left-8 md:left-14 z-30 pointer-events-none pb-safe flex items-center gap-3 font-mono text-[11px] font-medium tracking-[0.16em] uppercase text-[#161216]/80 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            hideScrollHint ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'
          }`}
        >
          <span>Scroll to walk</span>
          <span className="relative w-10 h-[1.5px] bg-black/15 overflow-hidden block">
            <i className="scroll-cue-bar absolute inset-0 bg-[#8A0000] block" />
          </span>
        </div>
      </div>
    </div>
  )
}
