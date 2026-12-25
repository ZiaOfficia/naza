"use client"

import { useState } from "react"

const fields = ["Parts", "Labour", "Transport and other charges", "Inspection fee", "Inspection credit if repaired", "Already paid"]
const example = [["2800","600","200","400","400","400"],["2600","750","0","300","0","0"]]
const money = (amount: number) => "₹" + amount.toLocaleString("en-IN")

export default function QuoteCheck() {
  const [quotes, setQuotes] = useState(example)
  const totals = quotes.map(row => {
    const [parts, labour, extras, inspection, credit, paid] = row.map(Number)
    const total = parts + labour + extras + inspection - credit
    if (row.some(value => !/^\d{1,8}$/.test(value)) || credit > inspection || paid > total) return null
    return { total, due: total - paid }
  })
  const [a,b] = totals
  return <section aria-label="Compare two repair quotes">
    <h2>Which repair quote costs less?</h2>
    <p>Replace the sample figures with two written quotes in whole rupees including tax. Enter zero for unused charges. Include the inspection fee in the amount already paid if you paid it upfront. A credit reduces the price. A payment reduces the balance due.</p>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,240px),1fr))",gap:16}}>
      {quotes.map((row,i) => <fieldset key={i} style={{minWidth:0,padding:12,border:"1px solid currentColor"}}>
        <legend>Quote {i+1}</legend>
        {row.map((v,j)=><label key={j} style={{display:"block",marginBottom:10}}>{fields[j]}
          <input inputMode="numeric" maxLength={8} style={{display:"block",width:"100%",boxSizing:"border-box",fontSize:16,padding:6,color:"#152238",background:"white",border:"1px solid #687585"}} value={v}
            onChange={e=>setQuotes(quotes.map((q,k)=>k===i?q.map((x,l)=>l===j?e.target.value:x):q))}/>
        </label>)}
        <strong>{totals[i] ? money(totals[i].total)+" total · "+money(totals[i].due)+" due" : "Use whole amounts. Credit cannot exceed inspection and payment cannot exceed total."}</strong>
      </fieldset>)}
    </div>
    <p aria-live="polite">{a && b ? a.total===b.total ? "Both quotes cost the same." : "Quote "+(a.total<b.total?1:2)+" saves "+money(Math.abs(a.total-b.total))+" overall." : "Check both quotes before comparing."}</p>
    <button type="button" style={{textDecoration:"underline",cursor:"pointer"}} onClick={()=>setQuotes(example)}>Restore sample quotes</button>
    <p>Compare warranty length and part numbers before choosing. In the example, the cheaper part still leads to a higher final price because labour and the uncredited inspection add up. <a href="/repair">Check what to put on the handover receipt</a>.</p>
  </section>
}
