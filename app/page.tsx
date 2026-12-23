import Assembly from "./assembly"
import GuideFriends from "./guide-friends"
import "./friends.css"
import Directory from "./directory"
import { Tools, Request } from "./tools"
import { guides } from "./content"
import Compare from "./compare"
import { ChevronRight } from "lucide-react"
import { pageMeta, Schema } from "./seo"
export const metadata = pageMeta(
  "/",
  "Naza Market Lucknow | Computer Shops & Laptop Repair",
  "Find laptop dealers and repair shops in Naza Market, Lalbagh. Compare quotes, check listing sources and call shops directly before you travel.",
)
export default function Home() {
  return (
    <main>
      <Schema
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Naza Market",
          url: "https://www.nazamarket.in/",
        }}
      />
      <Directory />
      <section className="wrap guides" id="guides">
        <h2>Buying guides</h2>
        <p>
          Plan a trip to Lalbagh, compare a custom PC build or check a laptop
          repair quote.
        </p>
        <GuideFriends>
          {[
            [
              "Plan your visit",
              "visit",
              "market-shopping",
              "online-or-local",
              "hindi",
              "warranty",
            ],
            [
              "Choose a computer",
              "used-laptop",
              "refurbished",
              "student-laptop",
              "pc-build",
              "gaming-budgets",
            ],
            [
              "Repair and upgrade",
              "repair",
              "repair-costs",
              "upgrade",
              "parts-check",
              "accessories",
            ],
          ].map(([topic, ...ids]) => (
            <div key={topic} className="guide-card">
              <canvas
                className="guide-friend"
                width="320"
                height="264"
                aria-hidden="true"
              />
              <h3>{topic}</h3>
              {ids.map((id) => (
                <a key={id} href={"/" + id} lang={id === "hindi" ? "hi" : "en"}>
                  {guides.find((g) => g[0] === id)?.[1]}
                  <ChevronRight size={16} aria-hidden />
                </a>
              ))}
            </div>
          ))}
        </GuideFriends>
      </section>
      <section className="wrap questions">
        <h2>Before you call</h2>
        <div>
          <details>
            <summary>Can I buy directly from Naza Market?</summary>
            <p>
              This site is an independent directory. Each shop sets its own
              prices and handles payment, delivery and warranty claims. Call the
              seller to check stock before travelling.
            </p>
          </details>
          <details>
            <summary>How do I compare two laptop prices?</summary>
            <p>
              Ask both sellers for the full model code, memory, storage,
              warranty and total including GST. A different screen or processor
              can change the price even when the series name matches.{" "}
              <a href="/#compare">Compare two quotes</a>.
            </p>
          </details>
          <details>
            <summary>What should I ask a repair shop?</summary>
            <p>
              Describe the fault and ask about the diagnostic fee, parts, labour
              and repair warranty. Agree on a spending limit before leaving your
              device. <a href="/repair">Read the repair checklist</a>.
            </p>
          </details>
        </div>
      </section>
      <Assembly />
      <div className="workbench">
        <div className="wrap">
          <Tools />
          <Compare />
          <Request />
        </div>
      </div>
    </main>
  )
}
