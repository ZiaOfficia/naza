import {pages} from "./content"
import {shops} from "./shops"
export default function sitemap(){
 return ["","privacy","shops",...shops.map(s=>"shops/"+s.slug),...pages.map(p=>p[0])].map(path=>({url:"https://www.nazamarket.in/"+path}))
}
