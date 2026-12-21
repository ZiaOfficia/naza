import {shops,number,maps,directoryOnly} from "../shops"
export const metadata={title:"Computer shops and repair desks in Lalbagh",description:"Browse Lucknow computer retailers and repair desks by location. Compare contact sources, addresses and questions to ask.",alternates:{canonical:"/shops"}}
export default function List(){
 return <main className="listing"><a className="browse" href="/#shops">← Filter by category and source</a><h1>Shop directory</h1>
 <p>Use the building and floor along with the shop number. For example, shop 3 appears twice. DK Computer specifies Hi Tech Plaza and J M D Infotech gives Naza Computer as its landmark. Maps links run a search and may show several results.</p>
 <p>Checked online 22 December 2026. Directory-only records may be outdated. Call before visiting.</p>
 {["Naza Market","Nearby · Lalbagh"].map(area=><section key={area}><h2>{area}</h2><div className="stores">{shops.filter(s=>s.area===area).sort((a,b)=>a.name.localeCompare(b.name)).map(s=><div key={s.slug}><small>{s.category}</small><h3><a href={"/shops/"+s.slug}>{s.name} →</a></h3><p>{s.address}</p><a href={"tel:"+number(s)}>Call {number(s)}</a><a href={maps(s)}>Google Maps ↗</a><p>{directoryOnly(s)?"Directory only · ":""}<a href={s.url}>{s.source} listing ↗</a></p></div>)}</div></section>)}</main>
}
