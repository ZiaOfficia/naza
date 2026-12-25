import QuoteCheck from "../quote-check"
import ProductContact from "../product-contact"
import { pageMeta, Schema, Trail } from "../seo"
import { notes } from "../fieldnotes"
import { shops } from "../shops"
import Submission from "../submission"
import Ads from "../ads"
import { guides } from "../content"
import { pages } from "../content"
import { notFound } from "next/navigation"
export const dynamicParams = false
export function generateStaticParams() {
  return pages.map(([slug]) => ({ slug }))
}
type Props = { params: Promise<{ slug: string }> }
async function find({ params }: Props) {
  const { slug } = await params
  return pages.find((p) => p[0] === slug) ?? notFound()
}
export async function generateMetadata(props: Props) {
  const [slug, title, description] = await find(props)
  return pageMeta(
    "/" + slug,
    title,
    description,
    guides.some((g) => g[0] === slug),
  )
}
export default async function Page(props: Props) {
  const [slug, title, intro, ...body] = await find(props)
  const index = guides.findIndex((g) => g[0] === slug)
  const next = guides[(index + 1) % guides.length]
  const note = notes[slug]
  const hindi = slug === "hindi"
  const data = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: intro,
    mainEntityOfPage: "https://www.nazamarket.in/" + slug,
    inLanguage: hindi ? "hi" : "en",
    author: {
      "@type": "Organization",
      name: "Naza Market",
      url: "https://www.nazamarket.in/about",
    },
  }
  const nextTopic: Record<string, string> = {
    repair: "repair-costs",
    "repair-costs": "warranty",
    "pc-build": "parts-check",
    refurbished: "used-laptop",
    "used-laptop": "warranty",
    "parts-check": "warranty",
    visit: "market-shopping",
    "market-shopping": "online-or-local",
    "gaming-budgets": "pc-build",
    "student-laptop": "refurbished",
    upgrade: "parts-check",
    accessories: "warranty",
  }
  const related = guides.find((g) => g[0] === nextTopic[slug]) ?? next
  return (
    <main className="reader">
      <Trail path={"/" + slug} title={title} />
      {slug === "repair-costs" && <QuoteCheck />}
        {(slug === "repair" || slug === "upgrade") && <p><a href="/repair-costs">Compare two repair quotes including labour, inspection credits and deposits</a></p>}
        {index >= 0 && (
        <>
          <Ads />
          <Schema data={data} />
        </>
      )}
      <article>
        {index >= 0 && (
          <p className="rubric">
            <a href="/about">Naza Market</a> ·{" "}
            {index < 4 ? "Updated" : "Published"}{" "}
            <time dateTime="2026-12-22">22 December 2026</time> ·{" "}
            <a href="/editorial">Sources & corrections</a>
          </p>
        )}
        <div lang={hindi ? "hi" : "en"}>
          <h1>{title}</h1>
          <p className="standfirst">{intro}</p>
          {slug === "visit" && (
            <section className="checklist">
              <h2>Before you go</h2>
              {[
                "Confirm stock by model number",
                "Ask for a price including GST",
                "Save the shop number and floor",
              ].map((x) => (
                <label key={x}>
                  <input type="checkbox" /> {x}
                </label>
              ))}
            </section>
          )}
          {body.map((line, i) =>
            i % 2 ? <p key={line}>{line}</p> : <h2 key={line}>{line}</h2>,
          )}
          {slug === "online-or-local" && (
            <>
              <h2>Two Lenovo V15 listings in Lucknow</h2>
              <p>
                On 22 December 2026,{" "}
                <a href="https://easykartindia.com/computer-shop-lucknow">
                  EasyKart’s Lucknow page
                </a>{" "}
                advertised the Ryzen 3 model 82C70017IH at ₹31,000 and the Ryzen
                5 model 82C7003PIH at ₹38,499. These were online asking prices
                from one seller. Stock, condition and the final counter price
                were not confirmed.
              </p>
              <p>
                The ₹7,499 difference also buys a change from 4 GB to 8 GB of
                listed memory and from an HD to a Full HD screen. Ask how much
                it would cost to bring the lower-priced model to 8 GB and
                confirm the exact drive, operating system support and warranty.
                Matching the memory alone still leaves a different display and
                processor.{" "}
                <a href="/shops/easykart-india">Contact the Lucknow seller</a>.
              </p>
            </>
          )}
          {note && (
            <>
              <h2>{note.title}</h2>
              <p>{note.p}</p>
              <p>{note.q}</p>
              <h2>{hindi ? "संबंधित दुकानें" : "Related local listings"}</h2>
              <ul lang="en" className="nearby">
                {note.shops.map((id) => {
                  const shop = shops.find((s) => s.slug === id)!
                  return (
                    <li key={id}>
                      <a href={"/shops/" + id}>{shop.name}</a> / {shop.category}
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </div>
        {slug === "contact" && <><ProductContact /><Submission /></>}
        {["used-laptop", "refurbished"].includes(slug) && (
          <p>
            <a href="https://learn.microsoft.com/en-us/windows-hardware/design/device-experiences/powercfg-command-line-options">
              Microsoft / Battery report command
            </a>
          </p>
        )}
        {["warranty", "parts-check", "upgrade"].includes(slug) && (
          <p>
            Manufacturer support:{" "}
            <a href="https://support.hp.com/in-en/check-warranty">
              HP warranty lookup
            </a>{" "}
            /{" "}
            <a href="https://www.dell.com/support/home/en-in">
              Dell manuals and support
            </a>
          </p>
        )}
        {slug === "visit" && (
          <>
            <h2>Shop locations in Lalbagh</h2>
            <p>
              <a href="https://www.hpworldstores.in/hp-world-sagar-enterprises-laptop-store-lalbagh-lucknow-66680/Home">
                HP World / Sagar Enterprises
              </a>
              <br />
              Inside Naza Market / No. 9, BN Ghai Lane, Lalbagh, Lucknow 226001.
            </p>
            <p>
              <a href="https://www.dellretailstores.in/find/lucknow">
                Dell Exclusive Store / Lalbagh
              </a>
              <br />
              Nearby option / Shop 10, B45/2, Basant Cinema Building, Lalbagh,
              Lucknow 226001.
            </p>
            <a href="https://www.google.com/maps/search/?api=1&query=Naza+Market+Lalbagh+Lucknow">
              Find Naza Market on Google Maps
            </a>
            <h2>Getting there and parking</h2>
            <p>
              Set the actual shop as your destination before comparing public
              transport and cab routes. If driving, ask the shop for the nearest
              available parking entrance and charges. We have no confirmed
              dedicated parking. For a desktop pickup, agree on a loading point
              before bringing the vehicle around.
            </p>
          </>
        )}
        {index >= 0 && (
          <aside>
            <a href="/shops">Browse shops</a> /{" "}
            <a href="/#prices">Check PC prices</a>
            <p>
              Read next: <a href={"/" + related[0]}>{related[1]}</a>
            </p>
          </aside>
        )}
        <p>
          {slug === "contact" ? (
            <a href="mailto:info@nazamarket.in">info@nazamarket.in</a>
          ) : (
            <a href="/shops">Browse shops</a>
          )}
        </p>
      </article>
    </main>
  )
}
