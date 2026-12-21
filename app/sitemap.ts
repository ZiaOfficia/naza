import {pages} from "./content"
export default function sitemap(){
 return ["","privacy",...pages.map(p=>p[0])].map(path=>({url:"https://www.nazamarket.in/"+path}))
}
