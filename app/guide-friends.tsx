"use client"

import { useEffect, useRef, type ReactNode } from "react"

export default function GuideFriends({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = root.current
    if (!node || !("IntersectionObserver" in window)) return
    const media = matchMedia("(prefers-reduced-motion: reduce)")
    let ready = false,
      closed = false,
      loading = false,
      dispose: (() => void) | undefined
    function update() {
      if (!node || closed) return
      if (media.matches) {
        dispose?.()
        dispose = undefined
        return
      }
      if (!ready || loading || dispose) return
      loading = true
      import("./friends")
        .then(({ mountFriends }) => {
          if (!closed && !media.matches) dispose = mountFriends(node)
        })
        .catch(() => {
          // Each canvas already has a static render of its model.
        })
        .finally(() => {
          loading = false
        })
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        ready = true
        observer.disconnect()
        update()
      },
      { rootMargin: "180px" },
    )
    observer.observe(node)
    media.addEventListener("change", update)
    return () => {
      closed = true
      observer.disconnect()
      media.removeEventListener("change", update)
      dispose?.()
    }
  }, [])
  return (
    <div ref={root} className="topics">
      {children}
    </div>
  )
}
