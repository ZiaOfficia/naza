"use client"
import { useState } from "react"
const fields = [
  [
    "Budget",
    "CPU & board",
    "Graphics",
    "Memory & SSD",
    "Case & PSU",
    "Other costs",
  ],
  ["Diagnosis payable", "Parts", "Labour", "Other fees", "Credit"],
  ["Laptop A price", "A upgrades", "Laptop B price", "B upgrades"],
]
const titles = ["PC budget", "Repair estimate", "Laptop comparison"]
export const invalidAmount = (v: string) =>
  !!v && !/^\d{1,8}(\.\d{1,2})?$/.test(v)
export const money = (n: number) =>
  "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 })
export function Tools() {
  const [mode, choose] = useState(0)
  const [entries, update] = useState<string[][]>([[], [], []])
  const v = entries[mode]
  const set = (next: string[]) =>
    update(entries.map((arr, i) => (i === mode ? next : arr)))
  const invalid = v.some(invalidAmount)
  const [a, b, c, d, e, f] = Array.from({ length: 6 }, (_, i) =>
    Number(v[i] || 0),
  )
  const total = b + c + d + e + f
  const delta = Math.round((a + b - c - d) * 100) / 100
  const ready =
    mode === 0
      ? a > 0 && total > 0
      : mode === 1
        ? a + b + c + d > 0
        : a > 0 && c > 0
  return (
    <section id="tools">
      <small>Use your own quotes · INR</small>
      <h2>Shopping calculators</h2>
      <div className="switch">
        {titles.map((s, i) => (
          <button key={s} aria-pressed={mode === i} onClick={() => choose(i)}>
            {s}
          </button>
        ))}
      </div>
      <p>
        {
          [
            "Include the cooler, monitor, software, tax and assembly under other costs if needed.",
            "Use the written estimate. Enter a diagnostic credit only if the fee is already included above.",
            "Include the upgrades needed to match RAM and storage. Check screen, warranty and battery condition separately.",
          ][mode]
        }{" "}
        Enter rupees. Blank costs count as zero.
      </p>
      <div className="inputs">
        {fields[mode].map((s, i) => (
          <label key={s}>
            {s}
            <input
              aria-invalid={
                invalidAmount(v[i]) || (mode === 1 && i === 4 && e > a)
              }
              inputMode="decimal"
              placeholder="₹ 0"
              value={v[i] || ""}
              onChange={(ev) => {
                const next = [...v]
                next[i] = ev.target.value
                set(next)
              }}
            />
          </label>
        ))}
      </div>
      <output aria-live="polite">
        {invalid
          ? "Use up to 8 digits and 2 decimal places, without commas."
          : !ready
            ? "Enter amounts to calculate."
            : mode === 0
              ? "Parts: " +
                money(total) +
                " · " +
                money(Math.abs(a - total)) +
                (a >= total ? " remaining" : " over budget")
              : mode === 1
                ? e > a
                  ? "Credit exceeds diagnosis fee."
                  : "Estimated total: " + money(a + b + c + d - e)
                : "A: " +
                  money(a + b) +
                  " · B: " +
                  money(c + d) +
                  (Math.abs(delta) < 0.005
                    ? " · Same total"
                    : " · " +
                      (delta < 0 ? "A" : "B") +
                      " saves " +
                      money(Math.abs(delta)))}
      </output>
      <button disabled={!v.some(Boolean)} onClick={() => set([])}>
        Clear amounts
      </button>
    </section>
  )
}
export function Request() {
  const [item, set] = useState("")
  const [hi, toggle] = useState(false)
  const product = item.trim() || (hi ? "[मॉडल]" : "[model]")
  return (
    <section className="request">
      <small>Before you call</small>
      <h2>Ask for a written quote</h2>
      <div className="script">
        <label>
          Model or part number
          <input
            placeholder="Enter a model"
            maxLength={90}
            value={item}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <button onClick={() => toggle(!hi)}>
          {hi ? "English" : "हिन्दी में पढ़ें"}
        </button>
      </div>
      <p lang={hi ? "hi" : "en"}>
        {hi
          ? "नमस्ते, क्या " +
            product +
            " आज उपलब्ध है? कृपया GST सहित कुल कीमत, वारंटी, दुकान का नंबर और बंद होने का समय लिखकर भेजें। क्या यह नया सीलबंद है या डिस्प्ले पीस है?"
          : "Hello, do you have " +
            product +
            " today? Please send the total including GST, warranty details, shop number and closing time in writing. Is it sealed or a display unit?"}
      </p>
      <p>
        Read this aloud or copy it into your own message. Nothing is sent here.
      </p>
    </section>
  )
}
