"use client"
import {useState} from "react"
const shops=[
 ["Naza Market","HP World","Sagar Enterprises · No. 9, BN Ghai Lane, beside Star Yamaha Showroom, Lalbagh, Lucknow 226001","8657588381","https://www.hpworldstores.in/hp-world-sagar-enterprises-laptop-store-lalbagh-lucknow-66680/Home","Laptops","HP"],
 ["Naza Market","Laptop Mart","Shop A1, Lower Ground Floor, Sangam Tower, Naza Market, Lalbagh, Hazratganj, Lucknow 226001","9335043696","https://laptop-mart.grexa.site/contact","Used computers","Laptop Mart"],
 ["Naza Market","EQ Sense","Shop 4, Ground Floor, Naza Market, 34 Lalbagh, Lucknow 226001","7570020500","https://www.benq.com/en-in/where-to-buy/india/north/lucknow.html","ZOWIE gaming gear","BenQ"],
 ["Naza Market","Infoshoppe Enterprises","Shop 7, Shree Chambers, Naza Market, Lalbagh, Hazratganj, Lucknow 226001","9619022519","https://pixmazone.in.canon/location/uttar-pradesh/lucknow","PIXMA printers","Canon"],
 ["Naza Market","J M D Infotech","Shop 3, Ground Floor, near Naza Computer, Naza Market, Lucknow 226001","7838111276","https://epsoncertifiedpartner.epson.co.in/epson-certified-channel-partner-j-m-d-infotech-printing-equipment-and-supplies-naza-market-lucknow-322839/Home","Printers & supplies","Epson"],
 ["Naza Market","DK Computer","Shop 3, Ground Floor, Hi Tech Plaza, near Basant Cinema, Naza Market, 34 Lalbagh, Lucknow 226001","9839524313","https://www.brother.in/en/contents/consumable-retailers","Printer supplies","Brother"],
 ["Naza Market","Hema Enterprises","Shop 2, near Eastern Book Company, Naza Market, 34 Lalbagh, Lucknow 226001","9415754563","https://www.brother.in/en/contents/consumable-retailers","Printer supplies","Brother"],
 ["Nearby · Lalbagh","Dell Exclusive Store","Shop 10, B45/2, Basant Cinema Building, Lalbagh, Hazratganj, Lucknow 226001","8047016991","https://www.dellretailstores.in/find/lucknow","Laptops","Dell"]
]
export default function Directory(){
 const [search,setSearch]=useState("")
 const matches=shops.filter(([area,name,address,phone,,category,source])=>
   search.toLowerCase().trim().split(/\s+/).every(term=>[area,name,address,phone,category,source].join(" ").toLowerCase().includes(term)))
 return <section id="shops"><small>Lucknow · Uttar Pradesh</small><h2>Call a computer shop</h2>
 <p>Public numbers from brand directories and seller websites, checked 22 December 2026. We haven’t called these shops. Confirm the seller’s identity, stock and hours before travelling.</p>
 <div className="shop-search"><label>Search shops<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Try gaming, printer or Sangam Tower"/></label>
 <span role="status">{matches.length} of {shops.length} shops</span>{search&&<button onClick={()=>setSearch("")}>Clear search</button>}</div>
 {!matches.length&&<p>No matching shops. Try a brand or building name.</p>}
 <div className="stores">{matches.map(([area,name,address,phone,url,category,source])=><div key={name}><small>{area}</small><h3>{name}</h3><strong>{category}</strong><p>{address}</p>
 <a className="call" href={"tel:+91"+phone}>Call +91 {phone.slice(0,5)} {phone.slice(5)}</a>
 <a href={"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(name+" "+address)} aria-label={"Search Google Maps for "+name}>Google Maps ↗</a>
 <a href={url}>{source} listing ↗</a></div>)}</div>
 <p>These are retail listings. For warranty repairs, ask the brand for its service centre. <a href="/contact">Suggest a shop or correct a listing →</a></p></section>
}
