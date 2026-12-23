"use client"
import { useRef, useState, useEffect } from "react"
import { Snowflake, Volume2, VolumeX, ArrowUpRight } from "lucide-react"
import "./workshop.css"
import { snowbank } from "./snowbank"

export default function Workshop({ paused }: { paused: boolean }) {
  const snow = useRef<HTMLCanvasElement>(null)
  useEffect(() => snowbank(snow.current!, paused), [paused])
  const canvas = useRef<HTMLCanvasElement>(null)
  const api = useRef<ReturnType<typeof import("./santa").mount> | null>(null)
  const [sound, toggle] = useState(false),
    [ready, show] = useState(false),
    [used, tap] = useState(false)
  useEffect(() => {
    const el = canvas.current!
    let disposed = false
    const fail = () => {
      show(false)
      api.current?.dispose()
      api.current = null
    }
    el.addEventListener("webglcontextlost", fail)
    import("./santa")
      .then(({ mount }) => {
        if (disposed) return
        api.current = mount(el, () => tap(true))
        show(true)
      })
      .catch(fail)
    return () => {
      disposed = true
      el.removeEventListener("webglcontextlost", fail)
      api.current?.dispose()
      api.current = null
    }
  }, [])
  useEffect(() => {
    api.current?.pause(paused)
  }, [paused, ready])
  return (
    <section className="noel" aria-label="Christmas greeting">
      <canvas ref={snow} className="bank" aria-hidden="true" />
      <div className="wrap workshop">
        <div className="wish">
          <div className="north">
            <span>✦</span> From Naza Market, Lucknow
          </div>
          <h2>
            Merry
            <br />
            <em>Christmas</em>
          </h2>
          <p>
            May your home be filled with warmth, laughter and the company of
            those you love.
          </p>
          <div className="giftlinks">
            <a href="#shops">
              Browse shops <ArrowUpRight size={18} />
            </a>
            <a href="#assembly">Build a PC</a>
          </div>
        </div>
        <div className="stage" data-ready={ready}>
          {!ready && (
            <Snowflake className="frost-loading" size={70} aria-hidden />
          )}
          <canvas
            ref={canvas}
            tabIndex={ready ? 0 : -1}
            role="button"
            aria-label="Play with Santa"
            aria-describedby={ready ? "santa-guide" : undefined}
          />
          {ready && (
            <>
              <span className="psst" style={{ opacity: used ? 0 : 1 }}>
                {paused ? "Animation paused" : "Grab my gear… if you dare!"}
              </span>
              <button
                type="button"
                className="chime"
                aria-label="Workshop sound"
                aria-pressed={sound}
                onClick={() => {
                  api.current?.audio(!sound)
                  toggle(!sound)
                }}
              >
                {sound ? <Volume2 size={19} /> : <VolumeX size={19} />}
              </button>
            </>
          )}
        </div>
        <div className="snow-play" aria-hidden="true" />
        {ready && (
          <div className="play-guide" id="santa-guide">
            <strong>Play with Santa</strong>
            <div>
              {paused ? (
                <span>Press Play in the top menu to start the animation.</span>
              ) : (
                <span>
                  Grab Santa’s keyboard, mouse or graphics card and drag it
                  away. Can you keep it from him? Tap Santa five times to make
                  the parts fly!
                </span>
              )}
              <small>
                Watch the snow pile up, then swipe or move your mouse through
                it. Try tapping his hat or goggles, too. To play by keyboard,
                Tab to Santa and press Enter or Space.
              </small>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
