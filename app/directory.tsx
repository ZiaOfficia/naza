"use client"
import {useState} from "react"
import {shops,number,maps,directoryOnly} from "./shops"

const groups=Array.from(new Set(shops.map(s=>s.group))).sort()
export default function Directory(){
 const [search,setSearch]=useState("")
 const [group,setGroup]=useState("")
 const [area,setArea]=useState("")
 const [direct,setDirect]=useState(false)
 const [all,setAll]=useState(false)
 const matches=shops.filter(s=>(!direct||!directoryOnly(s))&&(!area||s.area===area)&&(!group||s.group===group)&&
 search.toLowerCase().trim().split(/\s+/).every(term=>[s.area,s.name,s.address,s.phone,s.category,s.source,s.group].join(" ").toLowerCase().includes(term)))
 const visible=all?matches:matches.slice(0,8)
 return <section id="shops"><small>Lucknow · Uttar Pradesh</small><h2>Find a shop or repair desk</h2>
 <p>22 market listings and 4 nearby options. Public sources checked 22 December 2026. We haven’t called these businesses. Confirm the name, location and availability before travelling.</p>
 <div className="shop-search"><label>Search<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Shop, brand or building"/></label>
 <label>Category<select value={group} onChange={e=>setGroup(e.target.value)}><option value="">All categories</option>{groups.map(g=><option key={g}>{g}</option>)}</select></label>
 <label>Location<select value={area} onChange={e=>setArea(e.target.value)}><option value="">All locations</option><option>Naza Market</option><option>Nearby · Lalbagh</option></select></label></div>
 <label><input type="checkbox" checked={direct} onChange={e=>setDirect(e.target.checked)}/> Only seller or brand sources</label>
 <div role="status">{matches.length} matches <button onClick={()=>{setSearch("");setArea("");setGroup("");setDirect(false);setAll(false)}}>Reset filters</button></div>
 {!matches.length&&<p>Try a different brand, category or building.</p>}
 <div className="stores">{visible.map(s=><div key={s.slug}><small>{s.area}</small><h3><a href={"/shops/"+s.slug}>{s.name} →</a></h3><strong>{s.category}</strong><p>{s.address}</p>
 <a className="call" href={"tel:"+number(s)}>Call {number(s)}</a>
 <a href={maps(s)} aria-label={"Search Google Maps for "+s.name}>Google Maps ↗</a>
 <a href={s.url}>{directoryOnly(s)?"Directory only":s.source} ↗</a></div>)}</div>
 {matches.length>8&&<button className="more" onClick={()=>setAll(!all)}>{all?"Show fewer":"Show all "+matches.length+" matches"}</button>}
 <a className="browse" href="/shops">Browse all shop profiles →</a>
 <p>For warranty repairs, confirm the service centre with the manufacturer. <a href="/contact">Suggest a shop or correct a listing →</a></p></section>
}
