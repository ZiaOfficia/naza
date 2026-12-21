import Ads from "../ads"
import {guides} from "../content"
import {pages} from "../content"
import {notFound} from "next/navigation"
export const dynamicParams=false
export function generateStaticParams(){return pages.map(([slug])=>({slug}))}
type Props={params:Promise<{slug:string}>}
async function find({params}:Props){
 const {slug}=await params
 return pages.find(p=>p[0]===slug)??notFound()
}
export async function generateMetadata(props:Props){
 const [slug,title,description]=await find(props)
 return {title,description,alternates:{canonical:"/"+slug}}
}
export default async function Page(props:Props){
 const [slug,title,intro,...body]=await find(props)
 const index=guides.findIndex(g=>g[0]===slug)
 const next=guides[(index+1)%guides.length]
 const hindi=slug==="hindi"
 const data={"@context":"https://schema.org","@type":"Article",headline:title,description:intro,mainEntityOfPage:"https://www.nazamarket.in/"+slug,inLanguage:hindi?"hi":"en",author:{"@type":"Organization",name:"Naza Market",url:"https://www.nazamarket.in/about"}}
 return <main>{index>=0&&<><Ads/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,"\\u003c")}}/></>}<article><a href="/">← Naza Market</a>{index>=0&&<p className="by"><a href="/about">Naza Market</a> · {index<4?"Updated":"Published"} 22 December 2026 · <a href="/editorial">Sources & corrections</a></p>}<div lang={hindi?"hi":"en"}><h1>{title}</h1><p>{intro}</p>
 {body.map((line,i)=>i%2?<p key={line}>{line}</p>:<h2 key={line}>{line}</h2>)}
 </div>
 {["used-laptop","refurbished"].includes(slug)&&<p><a href="https://learn.microsoft.com/en-us/windows-hardware/design/device-experiences/powercfg-command-line-options">Microsoft · Battery report command ↗</a></p>}
 {["warranty","parts-check","upgrade"].includes(slug)&&<p>Manufacturer support: <a href="https://support.hp.com/in-en/check-warranty">HP warranty lookup</a> · <a href="https://www.dell.com/support/home/en-in">Dell manuals and support</a></p>}
 {slug==="visit"&&<><h2>Shop locations in Lalbagh</h2>
 <p><a href="https://www.hpworldstores.in/hp-world-sagar-enterprises-laptop-store-lalbagh-lucknow-66680/Home">HP World · Sagar Enterprises ↗</a><br/>Inside Naza Market · No. 9, BN Ghai Lane, Lalbagh, Lucknow 226001.</p>
 <p><a href="https://www.dellretailstores.in/find/lucknow">Dell Exclusive Store · Lalbagh ↗</a><br/>Nearby option · Shop 10, B45/2, Basant Cinema Building, Lalbagh, Lucknow 226001.</p>
 <a href="https://www.google.com/maps/search/?api=1&query=Naza+Market+Lalbagh+Lucknow">Find Naza Market on Google Maps ↗</a><h2>Getting there and parking</h2><p>Set the actual shop as your destination before comparing public transport and cab routes. If driving, ask the shop for the nearest available parking entrance and charges. We have no confirmed dedicated parking. For a desktop pickup, agree on a loading point before bringing the vehicle around.</p></>}
 {index>=0&&<aside><a href="/#shops">Call a shop</a> · <a href="/#tools">Use calculators</a><p>Read next: <a href={"/"+next[0]}>{next[1]}</a></p></aside>}
 <p>{slug==="contact"?<a href="mailto:info@nazamarket.in">info@nazamarket.in</a>:<a href="/#compare">Compare shop quotes →</a>}</p></article></main>
}
