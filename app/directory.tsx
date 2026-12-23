"use client"
import { useState, useRef } from "react"
import {
  ArrowUpRight,
  Search,
  Phone,
  MapPin,
  Laptop,
  Cpu,
  Printer,
  Wrench,
  Cable,
  Monitor,
  Store,
  ChevronRight,
} from "lucide-react"
import { shops, number, maps, directoryOnly } from "./shops"
const categories = [
  ["All shops", Store],
  ["Laptops", Laptop],
  ["Repairs", Wrench],
  ["Gaming & PCs", Cpu],
  ["Printing", Printer],
  ["Computers", Monitor],
  ["Accessories", Cable],
] as const
export default function Directory({ full = false }: { full?: boolean }) {
  const [search, setSearch] = useState("")
  const [group, setGroup] = useState("All shops")
  const [area, setArea] = useState("")
  const [direct, setDirect] = useState(false)
  const [all, setAll] = useState(full)
  const results = useRef<HTMLDivElement>(null)
  const query = search
    .toLowerCase()
    .trim()
    .replace(/laptops?\b/g, "laptop")
    .replace(/repairs?\b/g, "repair")
    .split(/\s+/)
  const matches = shops.filter(
    (s) =>
      (!direct || !directoryOnly(s)) &&
      (!area || s.area === area) &&
      (group === "All shops" || s.group === group) &&
      query.every((term) =>
        [s.area, s.name, s.address, s.phone, s.category, s.source, s.group]
          .join(" ")
          .toLowerCase()
          .includes(term),
      ),
  )
  const visible = all ? matches : matches.slice(0, 6)
  const filtered = !!(search || area || direct || group !== "All shops")
  return (
    <section id="shops">
      {!full && (
        <div id="sky">
          <div id="celebration" />
          <div className="lucknow">
            <picture>
              <source media="(max-width:720px)" srcSet="/lucknow-small.webp" />
              <img
                src="/lucknow.webp"
                width="2172"
                height="724"
                alt=""
                fetchPriority="high"
              />
            </picture>
            <p>
              Smile, you’re in <i>Lucknow.</i>
            </p>
            <div>
              <span lang="hi">मुस्कुराइए, आप लखनऊ में हैं।</span>
              <span lang="ur" dir="rtl">
                مسکرائیے، آپ لکھنؤ میں ہیں۔
              </span>
            </div>
          </div>
        </div>
      )}
      <div className="mast">
        <div className="wrap lead">
          <div>
            <h1>
              {full
                ? "Naza Market shop directory"
                : "Computer shops in Naza Market"}
            </h1>
            <p>22 shops in the market · 4 nearby in Lalbagh</p>
          </div>
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              results.current?.focus()
              results.current?.scrollIntoView()
            }}
          >
            <Search size={22} aria-hidden />
            <input
              id="lookup"
              aria-label="Shop, brand or building"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Shop, brand or building"
            />
            <button>Search</button>
          </form>
        </div>
      </div>
      <div className="wrap listings">
        <noscript>
          For all 26 listings without interactive filters,{" "}
          <a href="/shops">open the directory</a>.
        </noscript>
        <div
          className="categories"
          role="group"
          aria-label="Filter by category"
        >
          {categories.map(([name, Icon]) => (
            <button
              key={name}
              aria-pressed={group === name}
              onClick={() => setGroup(group === name ? "All shops" : name)}
            >
              <Icon size={18} aria-hidden />
              {name}
            </button>
          ))}
        </div>
        <div className="bar" ref={results} tabIndex={-1}>
          <h2 aria-live="polite">
            {filtered
              ? matches.length + (matches.length === 1 ? " result" : " results")
              : full
                ? "All 26 listings"
                : "Shop directory"}
          </h2>
          <label>
            <input
              type="checkbox"
              checked={direct}
              onChange={(e) => setDirect(e.target.checked)}
            />{" "}
            Seller or brand sources only
          </label>
          <select
            aria-label="Filter by location"
            value={area}
            onChange={(e) => setArea(e.target.value)}
          >
            <option value="">All locations</option>
            <option>Naza Market</option>
            <option value="Nearby · Lalbagh">Nearby in Lalbagh</option>
          </select>
          {filtered && (
            <button
              onClick={() => {
                setSearch("")
                setArea("")
                setGroup("All shops")
                setDirect(false)
                results.current?.focus()
              }}
            >
              Reset
            </button>
          )}
        </div>
        {!matches.length && (
          <p className="none">
            No shops match. Try removing a filter or searching for a building
            like Sangam Tower.
          </p>
        )}
        <ul className="results" aria-label="Matching shops">
          {visible.map((s) => {
            const Icon =
              categories.find(([key]) => key === s.group)?.[1] ?? Store
            return (
              <li key={s.slug}>
                <div className="symbol">
                  <Icon size={24} aria-hidden />
                </div>
                <div className="identity">
                  <h3>
                    <a href={"/shops/" + s.slug}>
                      {s.name}
                      <ChevronRight size={16} aria-hidden />
                    </a>
                  </h3>
                  <p>{s.category}</p>
                </div>
                <div className="address">
                  <p>
                    {s.address.replace(", Lucknow 226001", "") +
                      (s.area.startsWith("Nearby") ? " (nearby)" : "")}
                  </p>
                  <a className="source" href={s.url}>
                    {directoryOnly(s)
                      ? "BharatiBiz directory"
                      : s.source + " listing"}
                    <ArrowUpRight size={14} aria-hidden />
                  </a>
                </div>
                <div className="contact">
                  <a href={maps(s)} aria-label={"Map for " + s.name}>
                    <MapPin size={17} aria-hidden />
                    Map
                  </a>
                  <a
                    className="call"
                    href={"tel:" + number(s)}
                    aria-label={
                      (s.phone.startsWith("1800") ? "Helpline " : "Call ") +
                      number(s) +
                      " for " +
                      s.name
                    }
                  >
                    <Phone size={16} aria-hidden />
                    {s.phone.startsWith("1800") ? "Helpline" : "Call"}
                    <span> {number(s)}</span>
                  </a>
                </div>
              </li>
            )
          })}
        </ul>
        <div className="end">
          {!full && matches.length > 6 && (
            <button
              className="more"
              onClick={() => {
                if (all) {
                  results.current?.focus()
                  results.current?.scrollIntoView()
                }
                setAll(!all)
              }}
            >
              {all ? "Show fewer" : "Show all " + matches.length + " results"}
            </button>
          )}
          {!full && <a href="/shops">Full directory</a>}
          <a href="/contact">Suggest a shop</a>
        </div>
        <p className="disclosure">
          <strong>Independent directory.</strong> Sources checked online on 22
          December 2026. We haven’t called the shops. Directory records may be
          outdated. Confirm the address and hours before visiting.{" "}
          <a href="/editorial">How we check listings</a>
        </p>
      </div>
    </section>
  )
}
