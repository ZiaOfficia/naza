import { pageMeta, Trail } from "../../seo"
import { shops, number, maps, directoryOnly } from "../../shops"
import { guides } from "../../content"
import { notFound } from "next/navigation"
export const dynamicParams = false
export function generateStaticParams() {
  return shops.map((s) => ({ id: s.slug }))
}
type Props = { params: Promise<{ id: string }> }
async function get({ params }: Props) {
  const { id } = await params
  return shops.find((s) => s.slug === id) ?? notFound()
}
export async function generateMetadata(p: Props) {
  const s = await get(p)
  return pageMeta(
    "/shops/" + s.slug,
    s.name + " · " + s.category,
    s.address + ". " + s.location,
  )
}
export default async function Profile(p: Props) {
  const s = await get(p)
  const others = shops
    .filter((o) => o.slug !== s.slug && o.group === s.group)
    .slice(0, 3)
  return (
    <main className="reader">
      <Trail title={s.name} path={"/shops/" + s.slug} />
      <article className="counter">
        <div className="counterInfo">
          <p className="rubric">
            {s.area} · {s.category}
          </p>
          <h1>{s.name}</h1>
          <p className="standfirst">{s.address}</p>
          <div className="actions">
            <a className="browse" href={"tel:" + number(s)}>
              Call {number(s)}
            </a>
            <a href={maps(s)}>Search Google Maps</a>
          </div>
          <p className="evidence">
            {directoryOnly(s)
              ? "Directory only. We could read the indexed record, but could not confirm it on a brand or seller page."
              : "Public seller or brand listing."}{" "}
            Checked online <time dateTime="2026-12-22">22 December 2026</time>{" "}
            via <a href={s.url}>{s.source}</a>. No phone or in-person
            confirmation.
          </p>
          <a href={"/contact?shop=" + s.slug}>
            Report a change to this listing
          </a>
        </div>
        <div className="counterNotes">
          <h2>Finding the counter</h2>
          <p>{s.location}</p>
          <h2>Before you call</h2>
          <p>{s.tip}</p>
          {s.slug === "easykart-india" && (
            <p>
              <a href="/online-or-local">
                Compare two advertised Lenovo V15 prices from this seller
              </a>
            </p>
          )}
          <aside>
            <a href={"/" + s.guide}>
              {guides.find((g) => g[0] === s.guide)?.[1]}
            </a>
            <p>
              <a href="/#compare">Compare written quotes</a>
            </p>
          </aside>
          {others.length > 0 && (
            <>
              <h2>Compare similar shops</h2>
              <ul className="nearby">
                {others.map((o) => (
                  <li key={o.slug}>
                    <a href={"/shops/" + o.slug}>{o.name}</a>
                    <br />
                    {o.category} · {o.address}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </article>
    </main>
  )
}
