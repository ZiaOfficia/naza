"use client"
import {useState,useEffect} from "react"
import {shops} from "./shops"
const labels=["Business name","Building, floor and shop number","Public business phone","Public listing or website","Products, hours or requested correction"]
export default function Submission(){
 const [fields,set]=useState(["","","","",""])
 useEffect(()=>{
  const s=shops.find(x=>x.slug===new URLSearchParams(location.search).get("shop"))
  if(s)set([s.name,s.address,s.phone,s.url,""])
 },[])
 const body=labels.map((label,i)=>label+": "+fields[i]).join("\n")
 return <section className="submission"><h2>Suggest or update a shop</h2>
 <p>Use public details only. For a price update, include the exact model, date, GST status and a public offer link. Send only photos you own and explicitly allow us to publish.</p>
 {labels.map((l,i)=><label key={l}>{l}<input value={fields[i]} maxLength={i===4?400:180} onChange={e=>set(fields.map((v,j)=>i===j?e.target.value:v))}/></label>)}
 <a className="browse" href={"mailto:info@nazamarket.in?subject=Shop%20listing&body="+encodeURIComponent(body)}>Open email draft ↗</a>
 <p>This opens your mail app. Review and send there. If it does not open, copy the details to the email below. Nothing is published automatically.</p></section>
}
