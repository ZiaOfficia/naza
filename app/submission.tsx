"use client"
import { useState, useEffect } from "react"
import { shops } from "./shops"
const labels = [
  "Business name",
  "Building, floor and shop number",
  "Public business phone",
  "Public listing or website",
  "Products, hours or requested correction",
]
export default function Submission() {
  const [fields, set] = useState(["", "", "", "", ""])
  useEffect(() => {
    const s = shops.find(
      (x) => x.slug === new URLSearchParams(location.search).get("shop"),
    )
    if (s) set([s.name, s.address, s.phone, s.url, ""])
  }, [])
  const [error, report] = useState("")
  const body = labels.map((label, i) => label + ": " + fields[i]).join("\n")
  return (
    <section className="submission">
      <h2>Suggest or update a shop</h2>
      <p>
        Use public details only. For a price update, include the exact model,
        date, GST status and a public offer link. Send only photos you own and
        explicitly allow us to publish.
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (
            !fields[0].trim() ||
            !fields.slice(1).some((value) => value.trim())
          ) {
            report(
              "Include a business name and at least one listing detail or correction.",
            )
            return
          }
          report("")
          window.location.href =
            "mailto:info@nazamarket.in?subject=Shop%20listing&body=" +
            encodeURIComponent(body)
        }}
      >
        <p>Enter a business name and at least one other detail.</p>
        {labels.map((l, i) => {
          const props = { value: fields[i], maxLength: i === 4 ? 400 : 180 }
          const edit = (value: string) => {
            report("")
            set(fields.map((v, j) => (i === j ? value : v)))
          }
          return (
            <label key={l}>
              {l}
              {i === 4 ? (
                <textarea
                  {...props}
                  rows={4}
                  onChange={(e) => edit(e.target.value)}
                />
              ) : (
                <input
                  {...props}
                  required={i === 0}
                  type={i === 2 ? "tel" : "text"}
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
      <p>
        This opens your mail app. Review and send there. If it does not open,
        copy the details to the email below. Nothing is published automatically.
      </p>
    </section>
  )
}
