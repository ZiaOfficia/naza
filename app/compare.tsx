"use client"
import {useState} from "react"
export default function Compare(){
 const [values,set]=useState(["","","",""])
 const total=(i:number)=>Number(values[i])+Number(values[i+1])
 const diff=total(0)-total(2)
 const money=(n:number)=>"₹"+n.toLocaleString("en-IN",{maximumFractionDigits:2})
 const valid=values.every(v=>v==="" || /^\d{1,8}(\.\d{1,2})?$/.test(v))
 return <section id="compare"><div><small>Shopping tool</small><h2>Compare two quotes</h2>
 <p>Use the same model and warranty for both shops. Enter the base price and any extra charges for tax, fitting or accessories. Leave extras blank if included.</p></div>
 <div>{["A","B"].map((name,i)=><fieldset key={name}><legend>Shop {name}</legend>
 {["Price","Extras"].map((label,j)=>{const k=i*2+j
 return <label key={label}>{label} (₹)<input type="number" min="0" step="0.01" placeholder="0" value={values[k]} onChange={e=>set(values.map((v,index)=>index===k?e.target.value:v))}/></label>})}
 <b>{valid && Number(values[i*2])>0?money(total(i*2)):"—"}</b></fieldset>)}
 <output aria-live="polite">{!valid?"Use positive amounts with up to two decimals.":!Number(values[0])||!Number(values[2])?"Enter both prices to see the difference.":Math.abs(diff)<0.005?"Both totals are equal.":"Shop "+(diff>0?"B":"A")+" costs "+money(Math.abs(diff))+" less."}</output>
 <button onClick={()=>set(["","","",""])}>Reset</button></div></section>
}
