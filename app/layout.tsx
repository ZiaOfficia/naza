import Winter from "./winter"
import "./globals.css"
import "./market.css"
import "./winter.css"
import { Languages, MapPin } from "lucide-react"
export const metadata = {
 metadataBase:new URL("https://www.nazamarket.in"),
 title:{default:"Naza Market Lucknow | Computer shops, repairs & buying guides",template:"%s | Naza Market Lucknow"},
 icons:{icon:"/favicon.png"},verification:{google:"opDyShb6r74jYScQSNw-2H39RaMmuDefqOH241DcgFo"}
}
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="en"><head><meta name="google-adsense-account" content="ca-pub-4770371506244609"/></head>
 <body><a className="skip" href="#content">Skip to content</a>
 <header><div className="wrap top"><a href="/"><img src="/brand.png" alt="Naza Market home" width="1000" height="390"/></a>
 <nav aria-label="Primary"><a href="/shops">Shop directory</a><a href="/#guides">Buying guides</a><a href="/#tools">Tools</a><a href="/visit">Plan a visit</a></nav>
 <div className="utilities"><Winter/><a className="hi" href="/hindi" lang="hi"><Languages size={19} aria-hidden/> हिन्दी</a></div></div></header>
 <div id="content" tabIndex={-1}>{children}</div>
 <footer><div className="wrap"><div><strong>Naza Market</strong><p>Independent guide to computer shops and repairs in Lucknow. Contact sellers directly for purchases and service.</p><a href="/visit"><MapPin size={17} aria-hidden/> Lalbagh, Lucknow</a></div>
 <div><a href="/shops">All shops</a><a href="/contact">Suggest a shop</a><a href="/contact">Contact & corrections</a></div>
 <div><a href="/about">About</a><a href="/editorial">Editorial policy</a><a href="/privacy">Privacy</a><a href="/terms">Terms & disclaimer</a></div></div></footer></body></html>
}
