import Directory from "./directory"
import {Tools,Request} from "./tools"
import {guides} from "./content"
import Compare from "./compare"
import {ChevronRight} from "lucide-react"
export const metadata={description:"Find Naza Market shops in Lalbagh, Lucknow by name, building or category. Call sellers, compare PC quotes and plan repairs.",alternates:{canonical:"/"}}
export default function Home(){
 return <main><Directory/>
 <section className="wrap guides" id="guides"><h2>Buying guides</h2>
 <div className="topics">{[
 ["Plan your visit","visit","market-shopping","online-or-local","hindi","warranty"],
 ["Choose a computer","used-laptop","refurbished","student-laptop","pc-build","gaming-budgets"],
 ["Repair and upgrade","repair","repair-costs","upgrade","parts-check","accessories"]
 ].map(([topic,...ids])=><div key={topic}><h3>{topic}</h3>{ids.map(id=><a key={id} href={"/"+id} lang={id==="hindi"?"hi":"en"}>{guides.find(g=>g[0]===id)?.[1]}<ChevronRight size={16} aria-hidden/></a>)}</div>)}</div></section>
 <div className="workbench"><div className="wrap"><Tools/><Compare/><Request/></div></div></main>
}
