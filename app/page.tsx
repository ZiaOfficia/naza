import Directory from "./directory"
import {Tools,Request} from "./tools"
import Ads from "./ads"
import {guides} from "./content"
import Compare from "./compare"
import {MapPin,Laptop,Wrench,Cpu} from "lucide-react"
export const metadata={description:"Plan a trip to Naza Market in Lalbagh, Lucknow. Compare computer quotes, check used laptops and prepare for repairs.",alternates:{canonical:"/"}}
export default function Home(){
 return <main><Ads/><section className="hero"><div><small>●　Lalbagh, Lucknow</small>
 <h1>Naza Market<br/><em>shop finder</em></h1>
 <p>Find computer shops in Lalbagh, call sellers directly and compare written quotes. We’re an independent online guide. All purchases happen with the seller.</p>
 <a href="#shops">Find a shop ↓</a></div>
 <div className="ticket"><small>Field notes　 /　 Lucknow</small><h2>Before you go</h2>
 {["Confirm stock by model number","Ask for a price including GST","Save the shop number and floor"].map(x=><label key={x}><input type="checkbox"/>{x}</label>)}
 <a href="/visit">Shop locations & directions ↗</a></div></section>
 <Directory/><Request/><section id="guides"><small>At the counter</small><h2>Shopping guides</h2><div className="cards">
 {guides.map(([slug,title,intro],i)=>{const Icon=[MapPin,Laptop,Wrench,Cpu][i%4]
 return <a href={"/"+slug} key={slug}><Icon size={30}/><h3>{title} →</h3><p>{intro}</p></a>})}</div></section>
 <Tools/><Compare/></main>
}
