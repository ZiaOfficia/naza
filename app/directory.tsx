"use client"
import {useState,useRef} from "react"
import {ArrowUpRight, Search, Phone, MapPin, Laptop, Cpu, Printer, Wrench, Cable, Monitor, Store, ChevronRight} from "lucide-react"
import {shops,number,maps,directoryOnly} from "./shops"
const categories=[["All shops",Store],["Laptops",Laptop],["Repairs",Wrench],["Gaming & PCs",Cpu],["Printing",Printer],["Computers",Monitor],["Accessories",Cable]] as const
export default function Directory({full=false}:{full?:boolean}){
 const [search,setSearch]=useState("")
 const [group,setGroup]=useState("All shops")
 const [area,setArea]=useState("")
 const [direct,setDirect]=useState(false)
 const [all,setAll]=useState(full)
 const results=useRef<HTMLDivElement>(null)
 const matches=shops.filter(s=>(!direct||!directoryOnly(s))&&(!area||s.area===area)&&(group==="All shops"||s.group===group)&&
 search.toLowerCase().trim().split(/\s+/).every(term=>[s.area,s.name,s.address,s.phone,s.category,s.source,s.group].join(" ").toLowerCase().includes(term)))
 const visible=all?matches:matches.slice(0,6)
 const filtered=!!(search||area||direct||group!=="All shops")
 return <section id="shops">
 <div id="celebration"/>
 <div className="lucknow">
  <p lang="hi">मुस्कुराइए, आप लखनऊ में हैं।</p>
  <p lang="ur" dir="rtl">مسکرائیے، آپ لکھنؤ میں ہیں۔</p>
  <p lang="en">Smile, you’re in Lucknow.</p>
 </div>
 <div className={"mast"+(full?" compact":"")}><div className="wrap lead"><div>
 <h1>{full?"Shop directory":"Shop laptops and electronics in Naza Market"}</h1>
 <p>{full?"Search 22 market listings and 4 nearby businesses in Lalbagh.":"Search 26 shops and repair desks in Lalbagh, Lucknow."}</p>
 <form role="search" onSubmit={e=>{e.preventDefault(); results.current?.focus();results.current?.scrollIntoView()}}>
 <Search size={22} aria-hidden/><input aria-label="Shop, brand or building" type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Shop, brand or building"/>
 <button>Search</button></form></div>
 </div></div>
 <div className="wrap listings">
 <div className="categories" role="group" aria-label="Filter by category">{categories.map(([name,Icon])=><button key={name} aria-pressed={group===name} onClick={()=>setGroup(group===name?"All shops":name)}><Icon size={18} aria-hidden/>{name}</button>)}</div>
 <div className="bar" ref={results} tabIndex={-1}><h2 aria-live="polite">{filtered?matches.length+(matches.length===1?" result":" results"):"Shops and services"}</h2>
 <label><input type="checkbox" checked={direct} onChange={e=>setDirect(e.target.checked)}/> Seller or brand sources only</label>
 <select aria-label="Filter by location" value={area} onChange={e=>setArea(e.target.value)}><option value="">All locations</option><option>Naza Market</option><option value="Nearby · Lalbagh">Nearby in Lalbagh</option></select>
 {filtered&&<button onClick={()=>{setSearch("");setArea("");setGroup("All shops");setDirect(false)}}>Reset</button>}</div>
 {!matches.length&&<p className="none">No shops match. Try removing a filter or searching for a building like Sangam Tower.</p>}
 <ul className="results">{visible.map(s=>{const Icon=categories.find(([key])=>key===s.group)?.[1]??Store
 return <li key={s.slug}><div className="symbol"><Icon size={24} aria-hidden/></div>
 <div className="identity"><h3><a href={"/shops/"+s.slug}>{s.name}<ChevronRight size={16} aria-hidden/></a></h3><p>{s.category}</p></div>
 <div className="address"><p>{s.address.replace(", Lucknow 226001","")+(s.area.startsWith("Nearby")?" (nearby)":"")}</p>
 <a className="source" href={s.url}>{directoryOnly(s)?"Directory only (BharatiBiz)":s.source+" listing"}<ArrowUpRight size={14} aria-hidden/></a></div>
 <div className="contact"><a href={maps(s)} aria-label={"Google Maps for "+s.name}><MapPin size={17} aria-hidden/>Map</a>
 <a className="call" href={"tel:"+number(s)} aria-label={"Call "+s.name+" "+number(s)}><Phone size={16} aria-hidden/>Call<span> {number(s)}</span></a></div></li>})}</ul>
 <div className="end">{!full&&matches.length>6&&<button className="more" onClick={()=>{if(all)results.current?.scrollIntoView();setAll(!all)}}>{all?"Show fewer":"Show all "+matches.length+" results"}</button>}
 {!full&&<a href="/shops">Full directory</a>}<a href="/contact">Suggest a shop</a></div>
 <p className="disclosure">Sources checked online on 22 December 2026. We haven’t called the shops. Directory records may be outdated. Confirm the address and hours before visiting. <a href="/editorial">How we check listings</a></p>
 </div></section>
}
