import "./globals.css"
import "./market.css"
export const metadata = {
 metadataBase:new URL("https://www.nazamarket.in"),
 title:{default:"Naza Market Lucknow | Computer shopping & repair guides",template:"%s | Naza Market Lucknow"},
 icons:{icon:"/favicon.png"},verification:{google:"opDyShb6r74jYScQSNw-2H39RaMmuDefqOH241DcgFo"}
}
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="en"><head><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4770371506244609" crossOrigin="anonymous"/></head>
 <body><header><a href="/"><img src="/brand.png" alt="Naza Market home" width="176"/></a>
 <nav><a href="/#guides">Guides</a><a href="/visit">Plan a visit</a><a href="/#compare">Compare quotes ↗</a></nav></header>
 {children}
 <footer><strong>Naza Market · Lucknow</strong><a href="/about">About</a><a href="/contact">Contact & corrections</a><a href="/privacy">Privacy</a><a href="/terms">Terms & disclaimer</a></footer></body></html>
}
