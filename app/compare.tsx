"use client"
import { useState } from "react"
import { money, invalidAmount } from "./tools"
export default function Compare() {
  const [values, set] = useState(["", "", "", ""])
  const total = (i: number) => Number(values[i]) + Number(values[i + 1])
  const diff = total(0) - total(2)
  const valid = !values.some(invalidAmount)
  return (
    <section id="compare">
      <div>
        <small>Shopping tool</small>
        <h2>Compare two quotes</h2>
        <p>
          Use the same model and warranty for both shops. Enter the base price
          and any extra charges for tax, fitting or accessories. Leave extras
          blank if included.
        </p>
      </div>
      <div>
        {["A", "B"].map((name, i) => (
          <fieldset key={name}>
            <legend>Shop {name}</legend>
            {["Price", "Extras"].map((label, j) => {
              const k = i * 2 + j
              return (
                <label key={label}>
                  {label} (₹)
                  <input
                    inputMode="decimal"
                    aria-invalid={invalidAmount(values[k])}
                    placeholder="0"
                    value={values[k]}
                    onChange={(e) =>
                      set(
                        values.map((v, index) =>
                          index === k ? e.target.value : v,
                        ),
                      )
                    }
                  />
                </label>
              )
            })}
            <b>
              {valid && Number(values[i * 2]) > 0 ? money(total(i * 2)) : "—"}
            </b>
          </fieldset>
        ))}
        <output aria-live="polite">
          {!valid
            ? "Use up to 8 digits and 2 decimal places, without commas."
            : !Number(values[0]) || !Number(values[2])
              ? "Enter both prices to see the difference."
              : Math.abs(diff) < 0.005
                ? "Both totals are equal."
                : "Shop " +
                  (diff > 0 ? "B" : "A") +
                  " costs " +
                  money(Math.abs(diff)) +
                  " less."}
        </output>
        <button
          disabled={!values.some(Boolean)}
          onClick={() => set(["", "", "", ""])}
        >
          Reset
        </button>
      </div>
    </section>
  )
}
