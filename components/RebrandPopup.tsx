'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { ArrowUpRight, X } from 'lucide-react'

const NEW_SITE_URL = 'https://storeandscale.com'
const STORAGE_KEY = 'rebrand-popup-dismissed'
const SHOW_DELAY_MS = 2000

// Keep the deposit/checkout flow uninterrupted.
const SUPPRESSED_PATHS = ['/secure-spot', '/thank-you']

function wasDismissed() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

function rememberDismissed() {
  try {
    window.localStorage.setItem(STORAGE_KEY, '1')
  } catch {
    // Storage blocked: popup just shows again next visit.
  }
}

export default function RebrandPopup() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const ctaRef = useRef<HTMLAnchorElement>(null)
  const suppressed = SUPPRESSED_PATHS.some((p) => pathname?.startsWith(p))

  useEffect(() => {
    if (suppressed || wasDismissed()) return
    const t = setTimeout(() => setOpen(true), SHOW_DELAY_MS)
    return () => clearTimeout(t)
  }, [suppressed])

  const close = () => {
    rememberDismissed()
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    ctaRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!open || suppressed) return null

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 px-4"
      onClick={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="rebrand-popup-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-[0_12px_48px_rgba(0,0,0,0.25)]"
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute right-3 top-3 rounded-lg p-2 transition-colors hover:bg-[#F8F7F4]"
        >
          <X className="h-5 w-5 text-[#6B6560]" />
        </button>

        <p className="text-[12px] font-semibold uppercase tracking-[1.5px] text-ias-brown-mid">
          Big news
        </p>
        <h2 id="rebrand-popup-title" className="mt-2 text-2xl font-bold text-[#1A1A1A]">
          We&apos;ve rebranded
        </h2>
        <p className="mt-3 text-[#6B6560] leading-relaxed">
          We have a new name and a new website. Come and take a look.
        </p>

        <a
          ref={ctaRef}
          href={NEW_SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={rememberDismissed}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-[6px] bg-ias-brown-dark px-6 py-3.5 font-semibold text-white transition-colors duration-200 hover:bg-ias-brown-mid"
        >
          Visit our new site
          <ArrowUpRight className="h-4 w-4" />
        </a>
        <button
          type="button"
          onClick={close}
          className="mt-3 text-sm font-semibold text-[#6B6560] underline-offset-2 hover:underline"
        >
          Maybe later
        </button>
      </div>
    </div>
  )
}
