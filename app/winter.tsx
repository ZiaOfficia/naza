"use client"
import { useState, useLayoutEffect, useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { createPortal } from "react-dom"
import { Pause, Play } from "lucide-react"
import NavPals from "./nav-pals"
import Workshop from "./workshop"
import { seasonAt } from "./season"

function Celebration({ occasion }: { occasion: "rajab" | "christmas" }) {
  return (
    <section
      className="celebration"
      aria-label={
        occasion === "rajab"
          ? "Wiladat of Imam Ali (A.S.)"
          : "Christmas greeting"
      }
    >
      {occasion === "rajab" ? (
        <div className="blessing">
          <div className="occasion">13 Rajab 1448 AH</div>
          <div lang="ar" dir="rtl" className="arabic">
            <span>مبارك لكم مولد أمير المؤمنين</span>
            <strong>الإمام علي بن أبي طالب</strong>
            <span>عليه السلام</span>
          </div>
          <p>Wiladat-e-Imam Ali (A.S.) Mubarak</p>
          <p>May his wisdom, courage and generosity inspire us all.</p>
        </div>
      ) : (
        <div className="blessing">
          <div className="occasion">From Naza Market, Lucknow</div>
          <div className="calligraphy">Merry Christmas</div>
          <p>
            May your home be filled with warmth, laughter
            <br />
            and the company of those you love.
          </p>
        </div>
      )}
    </section>
  )
}
export default function Winter() {
  const [season, change] = useState<ReturnType<typeof seasonAt>>("regular")
  const [paused, pause] = useState(true)
  const [visible, show] = useState(false)
  const [fallback, setFallback] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const path = usePathname()
  const [sky, setSky] = useState<HTMLElement | null>(null)
  useLayoutEffect(() => {
    setSky(document.getElementById("sky"))
  }, [path])
  useEffect(() => {
    const update = () => {
      const preview = location.hostname === "127.0.0.1" ? location.search : ""
      change(
        seasonAt(
          preview === "?rajab"
            ? Date.parse("2026-12-23T04:00Z")
            : preview === "?christmas"
              ? Date.parse("2026-12-25T04:00Z")
              : Date.now(),
        ),
      )
    }
    update()
    const timer = setInterval(update, 15000)
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    function preference() {
      let saved =
        seasonAt(Date.now()) !== "christmas" &&
        matchMedia("(pointer: coarse)").matches
      try {
        const value = localStorage.getItem("naza-pause")
        if (value !== null) saved = value === "yes"
      } catch {}
      pause(motion.matches || saved)
    }
    preference()
    motion.addEventListener("change", preference)
    document.addEventListener("visibilitychange", update)
    return () => {
      clearInterval(timer)
      motion.removeEventListener("change", preference)
      document.removeEventListener("visibilitychange", update)
    }
  }, [])
  useEffect(() => {
    if (!sky) return
    let within = false
    const check = () => show(within && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      within = entry.isIntersecting
      check()
    })
    observer.observe(sky)
    document.addEventListener("visibilitychange", check)
    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", check)
    }
  }, [sky])
  const running =
    season !== "christmas" && sky && !paused && visible && !fallback
  useEffect(() => {
    const element = canvas.current
    if (!element || !running) return
    const lost = () => setFallback(true)
    element.addEventListener("webglcontextlost", lost)
    let cancelled = false,
      dispose: (() => void) | undefined
    // Let the skyline and the directory paint before requesting Three.
    const timer = setTimeout(() => {
      import("./snow")
        .then(({ snowfall }) => {
          if (!cancelled) dispose = snowfall(element, season)
        })
        .catch(() => {
          if (!cancelled) lost()
        })
    }, 650)
    return () => {
      cancelled = true
      clearTimeout(timer)
      element.removeEventListener("webglcontextlost", lost)
      dispose?.()
    }
  }, [running, season, sky])
  const target = sky?.querySelector("#celebration")
  const festive = season === "christmas"
  const label =
    (paused ? "Start " : "Pause ") +
    (festive ? "Christmas animations" : "skyline animation")
  return (
    <div className={"season " + season}>
      {festive && <NavPals paused={paused} />}
      {sky && running && createPortal(<canvas ref={canvas} aria-hidden />, sky)}
      {target &&
        (season === "rajab" || season === "christmas") &&
        createPortal(
          season === "christmas" ? (
            <Workshop paused={paused} />
          ) : (
            <Celebration occasion={season} />
          ),
          target,
        )}
      <button
        type="button"
        className="motion"
        disabled={!festive && (!sky || fallback)}
        style={{
          visibility: !festive && (!sky || fallback) ? "hidden" : "visible",
        }}
        aria-label={label}
        title={label}
        onClick={() => {
          try {
            localStorage.setItem("naza-pause", paused ? "no" : "yes")
          } catch {}
          pause(!paused)
        }}
      >
        {paused ? (
          <Play size={14} aria-hidden />
        ) : (
          <Pause size={14} aria-hidden />
        )}
      </button>
    </div>
  )
}
