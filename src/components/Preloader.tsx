import { useState, useEffect } from 'react'

export default function Preloader({ onLoaded }: { onLoaded?: () => void }) {
  const [progress, setProgress] = useState(0)
  const [fadeOut, setFadeOut] = useState(false)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          setTimeout(() => setFadeOut(true), 320)
          setTimeout(() => {
            setHidden(true)
            if (onLoaded) onLoaded()
          }, 880)
          return 100
        }
        return prev + Math.floor(Math.random() * 18 + 12)
      })
    }, 110)

    return () => clearInterval(interval)
  }, [onLoaded])

  if (hidden) return null

  const clampedProgress = Math.min(progress, 100)

  return (
    <div
      className={`fixed inset-0 z-50 bg-[#eef2f6] flex flex-col items-center justify-center select-none transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        fadeOut ? 'opacity-0 -translate-y-2 pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
    >
      <div className="relative mb-6 flex flex-col items-center">
        {/* Stylized Cat Silhouette with subtle breathing */}
        <div className="w-16 h-12 relative mb-3 flex items-center justify-center preloader-cat">
          <svg viewBox="0 0 48 36" className="w-14 h-10 fill-[#161216]" aria-hidden="true">
            <path d="M6 8 L14 0 L18 8 L30 8 L34 0 L42 8 L44 26 L38 34 L10 34 L4 26 Z" />
            <circle cx="16" cy="18" r="2.5" fill="#eef2f6" />
            <circle cx="32" cy="18" r="2.5" fill="#eef2f6" />
            <polygon points="24,21 21,24 27,24" fill="#8A0000" />
          </svg>
        </div>

        {/* GPU-accelerated Progress Bar */}
        <div className="w-44 h-1 bg-black/10 rounded-full overflow-hidden mb-4">
          <div
            className="h-full w-full origin-left bg-[#161216] transition-transform duration-150 ease-out"
            style={{ transform: `scaleX(${clampedProgress / 100})` }}
          />
        </div>
      </div>

      <h3 className="text-xs font-mono tracking-[0.18em] text-[#161216] font-medium uppercase mb-1 tabular-nums">
        Loading Shrine [{String(clampedProgress).padStart(3, '0')}%]
      </h3>

      <h4 className="text-xs jp font-medium text-[#525252] tracking-wider">
        ちょっと待ってください...
      </h4>
    </div>
  )
}
