"use client"
import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react"
import { parts, checked } from "./parts"
import "./prices.css"

type Quote = { id: string; price: number | null; time: number }
const date = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
})
export default function Prices() {
  const rail = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState([true, false])
  const [quotes, setQuotes] = useState<(Quote | null)[]>([])
  const [now, setNow] = useState(checked)
  useEffect(() => {
    const el = rail.current!
    const sync = () =>
      setEdges([
        el.scrollLeft < 2,
        el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
      ])
    const observer = new ResizeObserver(sync)
    observer.observe(el)
    el.addEventListener("scroll", sync)
    const controller = new AbortController()
    const refresh = () => {
      setNow(Date.now())
      fetch("/api/prices", { signal: controller.signal })
        .then((r) => (r.ok ? r.json() : []))
        .then((q) => {
          if (Array.isArray(q)) setQuotes(q)
        })
        .catch(() => {})
    }
    refresh()
    const timer = setInterval(refresh, 14400000)
    return () => {
      controller.abort()
      clearInterval(timer)
      observer.disconnect()
      el.removeEventListener("scroll", sync)
    }
  }, [])
  return (
    <section id="prices" className="wrap rates" aria-labelledby="rate-title">
      <div className="rate-head">
        <h2 id="rate-title">PC part prices</h2>
        {[-1, 1].map((d, i) => (
          <button
            key={d}
            type="button"
            disabled={edges[i]}
            aria-label={i ? "Next component" : "Previous component"}
            onClick={() => {
              const el = rail.current!
              el.scrollBy({
                left:
                  d *
                  (el.children[1].getBoundingClientRect().left -
                    el.children[0].getBoundingClientRect().left),
              })
            }}
          >
            {i ? <ArrowRight /> : <ArrowLeft />}
          </button>
        ))}
      </div>
      <p>
        Compare these online prices with a Naza Market quote. Ask the shop for
        the same model with GST and fitting included. Photos illustrate part
        types only. These models do not form a compatible build.
      </p>
      <div
        className="rate-rail"
        ref={rail}
        tabIndex={0}
        role="region"
        aria-label="Component prices"
      >
        {parts.map((p) => {
          const q = quotes.find((item) => item?.id === p.id)
          const time = q?.time ?? checked
          const price = q ? q.price : p.price
          const current = now - time < 7 * 86400000
          return (
            <article key={p.id}>
              <div className="rate-art">
                <Image
                  src={"/part-" + p.pic + ".webp"}
                  alt=""
                  fill
                  unoptimized
                />
                <span>{p.type}</span>
              </div>
              <h3>{p.name}</h3>
              <strong>
                {current && price
                  ? "₹" + price.toLocaleString("en-IN")
                  : "Check retailer"}
              </strong>
              <small>
                {current && !price
                  ? "Not listed in stock · "
                  : current
                    ? "Checked "
                    : "Last check "}
                {date.format(time)} IST
              </small>
              <p>{p.tip}</p>
              <a href={p.url + "?variant=" + p.id}>
                {p.store} <ArrowUpRight size={18} />
              </a>
            </article>
          )
        })}
      </div>
      <details>
        <summary>Price checks and photo credits</summary>
        <p>
          We check the linked retailer’s listing for the exact variant and
          refresh about every four hours on demand. If a check fails, a dated
          reference may appear for up to seven days. Confirm stock, delivery
          charges and the final price before buying.
        </p>
        <p>
          Photos illustrate component types, including older hardware. They do
          not show the listed models.{" "}
          <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a>{" "}
          photos by{" "}
          {parts
            .filter((p, i) => parts.findIndex((x) => x.pic === p.pic) === i)
            .map((p) => (
              <a key={p.pic} href={p.credit}>
                {p.creator}{" "}
              </a>
            ))}
        </p>
      </details>
    </section>
  )
}
