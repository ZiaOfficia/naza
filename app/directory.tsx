const shops=[
 ["Naza Market","HP World","Sagar Enterprises · No. 9, BN Ghai Lane, beside Star Yamaha Showroom, Lalbagh, Lucknow 226001","8657588381","https://www.hpworldstores.in/hp-world-sagar-enterprises-laptop-store-lalbagh-lucknow-66680/Home"],
 ["Nearby · Lalbagh","Dell Exclusive Store","Shop 10, B45/2, Basant Cinema Building, Lalbagh, Hazratganj, Lucknow 226001","8047016991","https://www.dellretailstores.in/find/lucknow"]
]
export default function Directory(){
 return <section id="shops"><small>Lucknow · Uttar Pradesh</small><h2>Call a computer shop</h2>
 <p>Public numbers from brand directories, checked 22 December 2026. We haven’t called these shops. Confirm the seller’s identity, stock and hours before travelling.</p>
 <div className="stores">{shops.map(([area,name,address,phone,url])=><div key={name}><small>{area}</small><h3>{name}</h3><p>{address}</p>
 <a className="call" href={"tel:+91"+phone}>Call +91 {phone.slice(0,5)} {phone.slice(5)}</a>
 <a href={"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(name+" "+address)}>Map ↗</a>
 <a href={url}>Brand listing ↗</a></div>)}</div>
 <p>These are retail listings. For warranty repairs, ask the brand for its service centre. <a href="/contact">Suggest a shop or correct a listing →</a></p></section>
}
