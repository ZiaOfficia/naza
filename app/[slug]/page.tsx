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
 return <main><article><a href="/">← Naza Market</a><h1>{title}</h1><p>{intro}</p>
 {body.map((line,i)=>i%2?<p key={line}>{line}</p>:<h2 key={line}>{line}</h2>)}
 {slug==="visit"&&<><h2>Shop locations in Lalbagh</h2>
 <p><a href="https://www.hpworldstores.in/hp-world-sagar-enterprises-laptop-store-lalbagh-lucknow-66680/Home">HP World · Sagar Enterprises ↗</a><br/>Inside Naza Market · No. 9, BN Ghai Lane, Lalbagh, Lucknow 226001.</p>
 <p><a href="https://www.dellretailstores.in/find/lucknow">Dell Exclusive Store · Lalbagh ↗</a><br/>Nearby option · Shop 10, B45/2, Basant Cinema Building, Lalbagh, Lucknow 226001.</p>
 <a href="https://www.google.com/maps/search/?api=1&query=Naza+Market+Lalbagh+Lucknow">Find Naza Market on Google Maps ↗</a></>}
 <p>{slug==="contact"?<a href="mailto:info@nazamarket.in">info@nazamarket.in</a>:<a href="/#compare">Compare shop quotes →</a>}</p></article></main>
}
