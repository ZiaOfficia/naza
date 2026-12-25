"use client"
import { useState, useEffect } from "react"
import { shops } from "./shops"
const listings = [
  ["Basic listing", "Your shop name and a phone number customers can call."],
  ["Website listing", "Your shop name, phone number and a direct link to your website."],
  ["Fully managed shop", "We update your product listings and display your shop poster and current offer at the top of the homepage."],
]
const labels = [
  "Business name",
  "City, country and public shop address",
  "Public business phone",
  "Public listing or website",
  "Products, banner dates, hours or requested correction",
]
export default function Submission() {
  const [plan, choose] = useState(0)
  const [draft, setDraft] = useState(["", "", "", "", ""])
  const [updates, setUpdates] = useState(["", "", "", "", ""])
  const editing = plan === -1
  const fields = editing ? updates : draft
  const set = editing ? setUpdates : setDraft
  const fieldNames = editing ? [...labels.slice(0,4), "What should we change?"] : labels
  useEffect(() => {
    const s = shops.find(
      (x) => x.slug === new URLSearchParams(location.search).get("shop"),
    )
    if (s) { choose(-1); setUpdates([s.name, s.address, s.phone, s.url, ""]) }
  }, [])
  const [error, report] = useState("")
  const title = listings[plan]?.[0] ?? "Update an existing listing"
  const visible = (i: number) => plan < 0 || plan === 2 || i === 0 || i === 2 || (plan === 1 && i === 3)
  const body = [title, ...fieldNames.map((label, i) => visible(i) && fields[i].trim() ? label + ": " + fields[i].trim() : "").filter(Boolean)].join("\n")
  return (
    <section id="add-shop" className="submission" style={{scrollMarginTop: "9rem"}}>
      <h2>How would you like to list your shop?</h2>
      <div className="listing-mode" role="group" aria-label="Listing request">
        <button type="button" aria-pressed={!editing} onClick={() => { if (editing) choose(0); report("") }}>Add a new shop</button>
        <button type="button" aria-pressed={editing} onClick={() => { choose(-1); report("") }}>Update an existing listing</button>
      </div>
      {!editing && <>
      <fieldset className="shop-options">
        <legend>Choose a listing type</legend>
        <div className="plan-row">
        {listings.map(([name, description], i) => (
          <label key={name}>
            <input type="radio" name="listing" checked={plan === i} onChange={() => { choose(i); report("") }} />
            <strong>{name}</strong>
            <span>{description}</span>
          </label>
        ))}
        </div>

      </fieldset>
      <p>Need a website first? Our partner <a href="https://hibrands.in/">HiBrands</a> can build a <a href="https://hibrands.in/services/web-development">shop website</a> or a <a href="https://hibrands.in/services/landing-pages">landing page</a>.</p>
      </>}
      <h2>{title}</h2>
      {editing && <p>Enter your shop name and tell us what changed, such as a new phone number or opening hours. Your listing type stays the same.</p>}
      <p>Use public business details only. {plan === 2 && "Include the product names, offer prices and dates you want the banner to run. We’ll confirm availability and artwork before publishing. Only share images you have permission to publish."}</p>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (
            !fields[0].trim() ||
            (plan === -1 ? !fields.slice(1).some(value => value.trim()) : !fields[2].trim() || (plan === 1 && !fields[3].trim()))
          ) {
            report(
              "Include a business name and at least one listing detail or correction.",
            )
            return
          }
          report("")
          window.location.href =
            "mailto:info@nazamarket.in?subject=" + encodeURIComponent(title) + "&body=" +
            encodeURIComponent(body)
        }}
      >
        <p>Fields marked * are required.</p>
        {fieldNames.map((l, i) => {
          if (!visible(i)) return null
          const required = i === 0 || (plan >= 0 && i === 2) || (plan === 1 && i === 3)
          const props = { value: fields[i], maxLength: i === 4 ? 400 : 180 }
          const edit = (value: string) => {
            report("")
            set(fields.map((v, j) => (i === j ? value : v)))
          }
          return (
            <label key={l}>
              {i === 3 && plan === 1 ? "Website link (https://…)" : l}{required ? " *" : ""}
              {i === 4 ? (
                <textarea
                  {...props}
                  rows={4}
                  onChange={(e) => edit(e.target.value)}
                />
              ) : (
                <input
                  {...props}
                  required={required}
                  type={i === 2 ? "tel" : i === 3 && plan === 1 ? "url" : "text"}
                  pattern={
                    i === 2
                      ? "(?=(?:[^0-9]*[0-9]){7,15}[^0-9]*$)[0-9 +.\\-\\(\\)]*"
                      : undefined
                  }
                  title={
                    i === 2
                      ? "Use 7 to 15 digits, including the area code."
                      : undefined
                  }
                  onChange={(e) => edit(e.target.value)}
                />
              )}
            </label>
          )
        })}
        <p role="alert">{error}</p>
        <button type="submit" className="browse">
          Open email draft ↗
        </button>
      </form>
      <p><a href={"https://wa.me/919369125602?text=" + encodeURIComponent(editing ? "Hello Naza Market, I need to correct my existing shop listing." : "Hello Naza Market, I’m interested in: " + title)}>{editing ? "Request a correction" : "Ask about this option"} on WhatsApp ↗</a></p>
      <p>
        “Open email draft” opens your mail app. Review and send there. If it does not open,
        copy the details to the email below. Nothing is published automatically.
      </p>
    </section>
  )
}
