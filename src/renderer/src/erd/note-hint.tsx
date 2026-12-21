import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { NoteIcon } from './icons'

type NoteHintProps = {
  note: string
  className: string
}

/**
 * A note icon that shows the whole note, line breaks and all, while hovered.
 *
 * The popover is portalled out to the themed root and placed by the icon's
 * screen position: inside the card it would be clipped by the card's rounded
 * overflow and scaled with the canvas zoom.
 */
export function NoteHint({ note, className }: NoteHintProps) {
  const trigger = useRef<HTMLSpanElement>(null)
  const popover = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null)

  const close = (): void => {
    setOpen(false)
    setPosition(null)
  }

  useLayoutEffect(() => {
    if (!open || trigger.current === null || popover.current === null) {
      return
    }

    const anchor = trigger.current.getBoundingClientRect()
    const box = popover.current.getBoundingClientRect()
    const margin = 8
    const fitsBelow = anchor.bottom + 6 + box.height <= window.innerHeight - margin

    setPosition({
      top: fitsBelow ? anchor.bottom + 6 : Math.max(margin, anchor.top - 6 - box.height),
      left: Math.max(
        margin,
        Math.min(anchor.left + anchor.width / 2 - box.width / 2, window.innerWidth - margin - box.width),
      ),
    })
  }, [open])

  useEffect(() => {
    if (!open) {
      return
    }

    // Zooming or panning moves the icon out from under a popover placed once.
    window.addEventListener('wheel', close, { capture: true, passive: true })

    return () => window.removeEventListener('wheel', close, { capture: true })
  }, [open])

  return (
    <span
      className={className}
      onPointerDown={close}
      onPointerEnter={() => setOpen(true)}
      onPointerLeave={close}
      ref={trigger}
      // Empty, so the row's own native tooltip does not appear over the popover.
      title=""
    >
      <NoteIcon />
      {open
        ? createPortal(
            <div
              className="erd-note-popover"
              ref={popover}
              style={position ?? { visibility: 'hidden' }}
            >
              {note}
            </div>,
            trigger.current?.closest('[data-app]') ?? document.body,
          )
        : null}
    </span>
  )
}
