import { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { PORTFOLIO_VECTORS, getLetterLayout } from './portfolioVectors'

gsap.registerPlugin(ScrollTrigger)

interface PortfolioTypographyHeroProps {
  isLoaded: boolean
  onContinue?: () => void
}

export default function PortfolioTypographyHero({
  isLoaded,
  onContinue,
}: PortfolioTypographyHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const exitWrappersRef = useRef<(HTMLDivElement | null)[]>([])
  const entranceWrappersRef = useRef<(HTMLDivElement | null)[]>([])
  const parallaxWrappersRef = useRef<(HTMLDivElement | null)[]>([])
  const strokePathsRef = useRef<(SVGPathElement | null)[]>([])
  const continueContainerRef = useRef<HTMLDivElement>(null)
  const continueBtnRef = useRef<HTMLButtonElement>(null)
  const reducedMotion = useReducedMotion()

  const entranceTimelineRef = useRef<gsap.core.Timeline | null>(null)
  const exitTimelineRef = useRef<gsap.core.Timeline | null>(null)
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null)

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const [pressedIdx, setPressedIdx] = useState<number | null>(null)

  // Track responsive screen mode (mobile portrait vs desktop/landscape)
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    return window.innerWidth < 768 || (window.innerWidth < 1024 && window.innerHeight > window.innerWidth)
  })

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768 || (window.innerWidth < 1024 && window.innerHeight > window.innerWidth)
      setIsMobile((prev) => (prev !== mobile ? mobile : prev))
      ScrollTrigger.refresh()
    }
    window.addEventListener('resize', handleResize, { passive: true })
    window.addEventListener('orientationchange', handleResize, { passive: true })
    return () => {
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('orientationchange', handleResize)
    }
  }, [])

  // Subtle depth-weighted cursor parallax across the 9 letters (desktop only)
  useEffect(() => {
    if (!isLoaded || reducedMotion || isMobile) return

    const parallaxEls = parallaxWrappersRef.current.filter(Boolean) as HTMLDivElement[]
    if (parallaxEls.length === 0) return

    const xTo = parallaxEls.map((el) =>
      gsap.quickTo(el, 'x', { duration: 0.75, ease: 'power3.out' })
    )
    const yTo = parallaxEls.map((el) =>
      gsap.quickTo(el, 'y', { duration: 0.75, ease: 'power3.out' })
    )

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const nx = (e.clientX / window.innerWidth - 0.5) * 2
      const ny = (e.clientY / window.innerHeight - 0.5) * 2

      parallaxEls.forEach((_, idx) => {
        // Foreground letters (P, O, R) shift slightly more than distant corridor letters
        const depth = 1 - idx * 0.075
        xTo[idx](nx * 11 * depth)
        yTo[idx](ny * 8 * depth)
      })
    }

    const onPointerLeave = () => {
      parallaxEls.forEach((_, idx) => {
        xTo[idx](0)
        yTo[idx](0)
      })
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('mouseleave', onPointerLeave)
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('mouseleave', onPointerLeave)
    }
  }, [isLoaded, reducedMotion, isMobile])

  useEffect(() => {
    if (!isLoaded || !containerRef.current) return

    const entranceWrappers = entranceWrappersRef.current.filter(Boolean) as HTMLDivElement[]
    const exitWrappers = exitWrappersRef.current.filter(Boolean) as HTMLDivElement[]
    const strokePaths = strokePathsRef.current.filter(Boolean) as SVGPathElement[]
    const continueBtn = continueBtnRef.current
    const continueContainer = continueContainerRef.current

    if (reducedMotion) {
      gsap.set(entranceWrappers, { y: 0, opacity: 1 })
      gsap.set(exitWrappers, { y: 0, opacity: 1 })
      gsap.set(strokePaths, { strokeDashoffset: 0 })
      if (continueBtn && continueContainer) {
        gsap.set(continueContainer, { pointerEvents: 'none' })
        gsap.set(continueBtn, { opacity: 1, y: 0, pointerEvents: 'auto' })
      }
      return
    }

    // 1. Initial State Setup
    gsap.set(entranceWrappers, {
      y: () => window.innerHeight * 0.92,
      opacity: 0,
    })
    gsap.set(exitWrappers, { y: 0 })
    gsap.set(strokePaths, {
      strokeDasharray: 1000,
      strokeDashoffset: 1000,
    })

    if (continueContainer && continueBtn) {
      gsap.set(continueContainer, { pointerEvents: 'none' })
      gsap.set(continueBtn, {
        opacity: 0,
        y: () => window.innerHeight * 0.7,
        pointerEvents: 'none',
      })
    }

    // 2. Entrance Animation Timeline: P -> O -> R -> T -> F -> O -> L -> I -> O
    // Combines smooth upward rise with calligraphic ink-draw stroke sweep
    const entranceTl = gsap.timeline({
      delay: 0.15,
      onComplete: () => {
        ScrollTrigger.refresh()
      },
    })
    entranceTimelineRef.current = entranceTl

    entranceWrappers.forEach((wrapper, index) => {
      const startTime = index * (isMobile ? 0.085 : 0.11)
      const strokePath = strokePathsRef.current[index]

      entranceTl.fromTo(
        wrapper,
        {
          y: () => window.innerHeight * 0.92,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: isMobile ? 0.85 : 1.05,
          ease: 'power3.out',
        },
        startTime
      )

      if (strokePath) {
        entranceTl.fromTo(
          strokePath,
          { strokeDashoffset: 1000 },
          {
            strokeDashoffset: 0,
            duration: isMobile ? 0.95 : 1.2,
            ease: 'power2.out',
          },
          startTime + 0.06
        )
      }
    })

    // 3. Scroll-Driven Sequential Exit Animation (GSAP ScrollTrigger Pinned)
    const exitTl = gsap.timeline({
      paused: true,
      defaults: { ease: 'none' },
    })
    exitTimelineRef.current = exitTl

    exitWrappers.forEach((wrapper) => {
      if (!wrapper) return
      const getLetterExitDistance = () => {
        const rect = wrapper.getBoundingClientRect()
        if (rect && rect.bottom > 0) {
          return -(rect.bottom + 50)
        }
        return -(window.innerHeight * 0.9)
      }

      exitTl.to(wrapper, {
        y: getLetterExitDistance,
        duration: 1.0,
      })
    })

    // 4. "CLICK TO CONTINUE" Final Reveal: Smooth Rise Up From Bottom
    if (continueContainer && continueBtn) {
      exitTl.fromTo(
        continueBtn,
        {
          y: () => window.innerHeight * 0.7,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 1.5,
          ease: 'power1.out',
          onUpdate: function () {
            const prog = this.progress()
            continueBtn.style.pointerEvents = prog > 0.05 ? 'auto' : 'none'
          },
          onReverseComplete: () => {
            continueBtn.style.pointerEvents = 'none'
          },
        },
        '+=0.1'
      )

      exitTl.to({}, { duration: 1.0 })
    }

    const scrollRunway = isMobile ? 3200 : 4800
    const st = ScrollTrigger.create({
      trigger: containerRef.current,
      start: 'top top',
      end: `+=${scrollRunway}`,
      pin: true,
      pinSpacing: true,
      scrub: isMobile ? 0.65 : 0.8,
      animation: exitTl,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    })
    scrollTriggerRef.current = st

    return () => {
      entranceTl.kill()
      exitTl.kill()
      st.kill()
    }
  }, [isLoaded, reducedMotion, isMobile])

  return (
    <div
      ref={containerRef}
      id="portfolio-hero"
      className="relative w-full h-screen overflow-hidden select-none pointer-events-none"
      style={{ zIndex: 25 }}
    >
      <div className="absolute inset-0 w-full h-full pointer-events-none">
        {PORTFOLIO_VECTORS.map((item, index) => {
          const layout = getLetterLayout(item, isMobile)
          const isHovered = hoveredIdx === index
          const isPressed = pressedIdx === index

          return (
            <div
              key={item.id}
              className="absolute will-change-transform pointer-events-none"
              style={{
                left: `${layout.leftPct}%`,
                top: `${layout.topPct}%`,
                width: `${layout.widthPct}%`,
                height: `${layout.heightPct}%`,
              }}
            >
              {/* ScrollTrigger exit wrapper */}
              <div
                ref={(el) => {
                  exitWrappersRef.current[index] = el
                }}
                className="w-full h-full will-change-transform pointer-events-none"
              >
                {/* GSAP entrance wrapper */}
                <div
                  ref={(el) => {
                    entranceWrappersRef.current[index] = el
                  }}
                  className="w-full h-full will-change-transform pointer-events-none"
                  style={{
                    transform: 'translateY(92vh)',
                    opacity: 0,
                  }}
                >
                  {/* Depth-weighted cursor parallax wrapper */}
                  <div
                    ref={(el) => {
                      parallaxWrappersRef.current[index] = el
                    }}
                    className="w-full h-full will-change-transform pointer-events-none"
                  >
                    {/* Visual glyph layer lifts cleanly while hit-target stays stationary */}
                    <svg
                      viewBox={item.viewBox}
                      className="portfolio-letter-svg w-full h-full overflow-visible select-none"
                    >
                      <defs>
                        <clipPath id={`ink-clip-${item.id}`}>
                          <path d={item.d} fillRule="evenodd" />
                        </clipPath>
                      </defs>

                      {/* Animated visual glyph group */}
                      <g
                        className="portfolio-letter-visual"
                        style={{
                          transform: isPressed
                            ? 'translateY(1px) scale(0.95)'
                            : isHovered
                              ? 'translateY(-4px)'
                              : 'translateY(0)',
                          transformOrigin: 'center center',
                        }}
                      >
                        {/* Liquid-ink fill sweep rising from bottom on hover */}
                        <rect
                          x="-6"
                          y="-6"
                          width={item.width + 12}
                          height={item.height + 12}
                          fill="#8A0000"
                          clipPath={`url(#ink-clip-${item.id})`}
                          className="portfolio-letter-ink"
                          style={{
                            clipPath: isHovered
                              ? 'inset(0% 0% 0% 0%)'
                              : 'inset(100% 0% 0% 0%)',
                          }}
                        />

                        {/* Primary calligraphic #8A0000 outline with ink-draw entrance */}
                        <path
                          ref={(el) => {
                            strokePathsRef.current[index] = el
                          }}
                          d={item.d}
                          pathLength={1000}
                          fillRule="evenodd"
                          className="portfolio-letter-outline"
                        />
                      </g>

                      {/* Stationary invisible hit-target path: never moves on hover so pointer stays locked */}
                      <path
                        d={item.d}
                        fillRule="evenodd"
                        fill="transparent"
                        stroke="transparent"
                        strokeWidth={6}
                        className="portfolio-letter-hit"
                        onPointerEnter={() => setHoveredIdx(index)}
                        onPointerLeave={() => {
                          setHoveredIdx((prev) => (prev === index ? null : prev))
                          setPressedIdx((prev) => (prev === index ? null : prev))
                        }}
                        onPointerDown={() => setPressedIdx(index)}
                        onPointerUp={() => setPressedIdx(null)}
                        onPointerCancel={() => {
                          setHoveredIdx(null)
                          setPressedIdx(null)
                        }}
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* "Click to continue" Milestone Reveal */}
      <div
        ref={continueContainerRef}
        className="absolute inset-0 flex items-center justify-center select-none pointer-events-none w-full h-full z-30"
      >
        <button
          ref={continueBtnRef}
          id="continue-btn"
          type="button"
          onClick={onContinue}
          className="continue-hero-btn pointer-events-none opacity-0 cursor-pointer text-center inline-flex items-center justify-center py-3 px-6 sm:py-4 sm:px-8 rounded-2xl transition-transform duration-200 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8A0000] will-change-transform max-w-[95vw]"
        >
          <h2
            className="continue-hero-title whitespace-nowrap text-xl sm:text-3xl md:text-5xl lg:text-7xl xl:text-8xl 2xl:text-9xl font-bold font-movement uppercase tracking-wider text-center"
          >
            Click to continue
          </h2>
        </button>
      </div>
    </div>
  )
}
