"use client"
import { useEffect, useRef, useState } from "react"
import { ArrowDown, ArrowLeft, ArrowRight } from "lucide-react"
import "./assembly.css"

const steps = [
  [
    "The case",
    "Start with the space on your desk. Ask which motherboard sizes fit and how much room the case leaves for a graphics card.",
  ],
  [
    "Motherboard",
    "The board connects the parts. Ask for the exact model so you can check its CPU socket, memory slots and Wi-Fi support.",
  ],
  [
    "CPU, RAM & SSD",
    "Check that the processor and memory match the board. Ask whether 16 GB means one stick or two, and get the SSD model in writing.",
  ],
  [
    "Cooling & power",
    "Check cooler clearance and ask for the power supply model. Make sure the quote includes the connectors your graphics card needs.",
  ],
  [
    "Graphics card",
    "Compare the exact GPU model and memory capacity. Check the card length against the case, including room for the front fans.",
  ],
  [
    "Ready to price",
    "Ask for a written total including assembly and GST. Compare the same parts and warranty terms across two shops.",
  ],
] as const
const last = steps.length - 1
const manualQuery = "(prefers-reduced-motion: reduce), (max-height: 580px)"
export default function Assembly() {
  const root = useRef<HTMLElement>(null),
    canvas = useRef<HTMLCanvasElement>(null)
  const [index, select] = useState(0)
  const [manual, mode] = useState(false)
  const current = useRef(0)
  useEffect(() => {
    const host = root.current!,
      el = canvas.current!
    const media = matchMedia(manualQuery)
    let closed = false,
      active = false,
      frame = 0,
      pending = false,
      failed = false
    let model: ReturnType<typeof import("./pc-model").makePC> | undefined
    function release() {
      el.removeAttribute("data-ready")
      model?.dispose()
      model = undefined
    }
    function fallback() {
      failed = true
      release()
    }
    function paint() {
      frame = 0
      if (!active || document.hidden || media.matches) return
      const rect = host.getBoundingClientRect()
      const distance = Math.max(
        1,
        rect.height - host.firstElementChild!.clientHeight,
      )
      const t = Math.min(1, Math.max(0, (-rect.top / distance) * 1.08))
      const step = Math.min(last, Math.floor(t * last + 0.5))
      if (current.current !== step) {
        current.current = step
        select(step)
      }
      if (model) {
        try {
          model.render(t)
          el.dataset.ready = ""
        } catch {
          fallback()
        }
      }
    }
    function request() {
      if (active && !frame && !media.matches)
        frame = requestAnimationFrame(paint)
    }
    function sync() {
      mode(media.matches)
      if (media.matches) {
        release()
        return
      }
      request()
      if (!active || pending || failed || model) return
      pending = true
      import("./pc-model")
        .then(({ makePC }) => {
          if (closed || media.matches || !active) return
          model = makePC(el)
          request()
        })
        .catch(fallback)
        .finally(() => {
          pending = false
        })
    }
    const view = new IntersectionObserver(
      ([entry]) => {
        active = entry.isIntersecting
        if (active) sync()
      },
      { rootMargin: "200px" },
    )
    view.observe(host)
    const resize = new ResizeObserver(request)
    resize.observe(el)
    el.addEventListener("webglcontextlost", fallback)
    media.addEventListener("change", sync)
    document.addEventListener("visibilitychange", request)
    window.addEventListener("scroll", request, { passive: true })
    sync()
    return () => {
      closed = true
      active = false
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", request)
      media.removeEventListener("change", sync)
      document.removeEventListener("visibilitychange", request)
      el.removeEventListener("webglcontextlost", fallback)
      view.disconnect()
      resize.disconnect()
      release()
    }
  }, [])
  function jump(to: number) {
    const host = root.current!
    if (manual) {
      current.current = to
      select(to)
      return
    }
    const rect = host.getBoundingClientRect()
    const distance = rect.height - host.firstElementChild!.clientHeight
    window.scrollTo({
      top: window.scrollY + rect.top + (distance * to) / last / 1.08,
      behavior: "smooth",
    })
  }
  return (
    <section ref={root} id="assembly" aria-labelledby="assembly-title">
      <div className="pc-pin">
        <div className="wrap pc-layout">
          <div className="pc-title">
            <h2 id="assembly-title">
              Build a PC<span>.</span>
            </h2>
            <p>
              {manual
                ? "Use the arrows to explore each part."
                : "Scroll to assemble. Scroll back to take it apart."}
            </p>
          </div>
          <div className="pc-display" aria-hidden="true">
            <img
              alt=""
              src={"/assembly-" + index + ".webp"}
              width="990"
              height="700"
              loading="lazy"
            />
            <canvas ref={canvas} />
          </div>
          <div className="pc-info">
            <div className="pc-rail" aria-hidden="true">
              {steps.map(([title], n) => (
                <i key={title} className={n <= index ? "filled" : ""} />
              ))}
            </div>
            <div className="pc-control">
              <button
                type="button"
                aria-label="Previous PC stage"
                aria-disabled={index === 0}
                onClick={() => index > 0 && jump(index - 1)}
              >
                <ArrowLeft aria-hidden size={21} />
              </button>
              <span>0{index + 1} / 06</span>
              <button
                type="button"
                aria-label="Next PC stage"
                aria-disabled={index === last}
                onClick={() => index < last && jump(index + 1)}
              >
                <ArrowRight aria-hidden size={21} />
              </button>
            </div>
            <div
              className="pc-description"
              aria-live="polite"
              aria-atomic="true"
            >
              <h3>{steps[index][0]}</h3>
              <p>{steps[index][1]}</p>
            </div>
            <div className="pc-links">
              <a href="#tools">
                PC budget calculator <ArrowDown size={17} aria-hidden />
              </a>
              <a href="/pc-build">Compare builds</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
