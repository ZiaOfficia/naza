"use client"
import { useEffect, useRef } from "react"

export default function NavPals({ paused }: { paused: boolean }) {
  const pair = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = pair.current!,
      top = el.closest<HTMLElement>(".top")!
    const sprites = Array.from(el.children)
    let animations: Animation[] = [],
      stopped = false
    function layout() {
      if (stopped) return
      animations.forEach((a) => a.cancel())
      const bounds = top.getBoundingClientRect()
      const spots: { x: number; y: number }[] = []
      for (const link of top.querySelectorAll<HTMLElement>("a,button")) {
        const box = link.getBoundingClientRect()
        if (!box.width) continue
        const y = Math.max(0, box.top - bounds.top - 24)
        if (!link.closest("nav")) {
          spots.push({ x: box.left - bounds.left + box.width / 2, y })
          continue
        }
        const nodes = document.createTreeWalker(link, NodeFilter.SHOW_TEXT)
        while (nodes.nextNode()) {
          const node = nodes.currentNode
          for (const word of (node.textContent || "").matchAll(/\S+/g)) {
            const range = document.createRange()
            range.setStart(node, word.index)
            range.setEnd(node, word.index + word[0].length)
            const rect = range.getBoundingClientRect()
            if (rect.width)
              spots.push({ x: rect.left - bounds.left + rect.width / 2, y })
          }
        }
      }
      if (!spots.length) return
      spots.sort((a, b) => a.y - b.y || a.x - b.x)
      const path = [...spots, ...spots.slice(1, -1).reverse()]
      animations = sprites.map((sprite, index) => {
        const keys: Keyframe[] = []
        path.forEach((spot, i) => {
          const next = path[(i + 1) % path.length],
            dir = next.x >= spot.x ? 1 : -1
          const hide = i % 4 === 2
          function pose(
            time: number,
            u: number,
            jump: number,
            tilt: number,
            cut = 0,
          ) {
            const x = spot.x + (next.x - spot.x) * u + (index ? 10 : -10) - 12
            const y = spot.y + (next.y - spot.y) * u + jump
            keys.push({
              offset: (i + time) / path.length,
              transform:
                "translate(" +
                x +
                "px," +
                y +
                "px) scaleX(" +
                dir +
                ") rotate(" +
                tilt +
                "deg)",
              clipPath: "inset(0 0 " + cut + "% 0)",
              easing: "ease-in-out",
            })
          }
          pose(0, 0, 0, 0)
          pose(0.17, 0, hide ? 14 : 1, hide ? 14 : -5, hide ? 68 : 0)
          pose(0.36, 0, hide ? 20 : 0, 0, hide ? 100 : 0)
          pose(0.51, 0, hide ? 9 : 2, 10, hide ? 47 : 0)
          // Hide behind the trim when switching between mobile rows.
          const cross = Math.abs(spot.y - next.y) > 20
          pose(0.64, 0.05, -3, -10, cross ? 100 : 0)
          pose(0.8, 0.5, -10, 0, cross ? 100 : 0)
          pose(0.94, 0.98, -2, 9, cross ? 100 : 0)
        })
        keys.push({ ...keys[0], offset: 1 })
        const a = sprite.animate(keys, {
          duration: path.length * 1180,
          delay: index * 165,
          iterations: Infinity,
          fill: "both",
        })
        if (paused) a.pause()
        return a
      })
    }
    const observer = new ResizeObserver(layout)
    observer.observe(top)
    observer.observe(top.querySelector("nav")!)
    document.fonts.ready.then(layout)
    return () => {
      stopped = true
      observer.disconnect()
      animations.forEach((a) => a.cancel())
    }
  }, [paused])
  return (
    <div className="nav-pals" ref={pair} aria-hidden="true">
      <svg viewBox="0 0 32 32">
        <path fill="#173043" d="M7 26h8v5H5q-2-4 2-5m12 0h7l3 5H18z" />
        <path fill="#cf1739" d="M6 26Q2 15 15 15t12 11Q16 30 6 26" />
        <path stroke="#173043" strokeWidth="3" d="M6 24h19" />
        <path fill="#ffbb25" d="M14 22h5v4h-5z" />
        <circle cx="16" cy="15" r="11" fill="#fff" stroke="#b5d1db" />
        <ellipse cx="17" cy="14" rx="9" ry="6" fill="#ffb482" />
        <path d="M5 11Q7 -5 26 4l3 6-6-3 2 4" fill="#df1736" />
        <path
          d="M5 11Q15 8 26 11"
          stroke="white"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="29" cy="10" r="3" fill="white" />
        <g fill="#143248">
          <circle cx="13" cy="14" r="1.6" />
          <circle cx="22" cy="14" r="1.6" />
        </g>
        <path d="M9 19Q17 13 25 19Q22 23 17 19Q14 23 9 19" fill="white" />
        <circle cx="17" cy="17" r="2.3" fill="#f26347" />
      </svg>
      <svg viewBox="0 0 32 32">
        <path
          d="M12 12 7 6V2M8 7 3 5m18 7 5-6V2m-1 5 5-2"
          stroke="#754126"
          strokeWidth="2.6"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M10 23 8 30m12-7 2 7" stroke="#583122" strokeWidth="4" />
        <ellipse cx="14" cy="23" rx="8" ry="6" fill="#a95426" />
        <path d="M11 13Q0 5 3 14l7 3m12-4q11-8 8 1l-7 3" fill="#bc6434" />
        <path d="M9 21q5 4 14 0" fill="none" stroke="#008461" strokeWidth="4" />
        <ellipse cx="17" cy="15" rx="10" ry="8" fill="#d88447" />
        <ellipse cx="19" cy="19" rx="7" ry="4" fill="#ffe0ad" />
        <circle cx="13" cy="14" r="1.7" />
        <circle cx="23" cy="14" r="1.7" />
        <circle cx="20" cy="18" r="3.5" fill="#ee123b" />
        <circle cx="21" cy="17" r="1" fill="white" />
      </svg>
    </div>
  )
}
