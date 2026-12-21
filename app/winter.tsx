"use client"
import {useState,useEffect,useRef} from "react"
import {createPortal} from "react-dom"
import {Pause,Play} from "lucide-react"
import {seasonAt} from "./season"

function Celebration({occasion}:{occasion:"rajab"|"christmas"}){
 return <section className="celebration" aria-label={occasion==="rajab"?"Wiladat of Imam Ali (A.S.)":"Christmas greeting"}>
 {occasion==="rajab"?<div className="blessing">
 <div className="occasion">13 Rajab 1448 AH</div>
 <div lang="ar" dir="rtl" className="arabic"><span>مبارك لكم مولد أمير المؤمنين</span><strong>الإمام علي بن أبي طالب</strong><span>عليه السلام</span></div>
 <p>Wiladat-e-Imam Ali (A.S.) Mubarak</p>
 <p>May his wisdom, courage and generosity inspire us all.</p>
 </div>:<div className="blessing">
 <div className="occasion">From Naza Market, Lucknow</div>
 <div className="calligraphy">Merry Christmas</div>
 <p>May your home be filled with warmth, laughter<br/>and the company of those you love.</p>
 </div>}
 </section>
}
export default function Winter(){
 const [season,change]=useState<ReturnType<typeof seasonAt>>("regular")
 const [paused,pause]=useState(true)
 const [visible,show]=useState(false)
 const [fallback,setFallback]=useState(false)
 const canvas=useRef<HTMLCanvasElement>(null)
 const active=season!=="regular"
 useEffect(()=>{
   const update=()=>{
     const preview=location.hostname==="127.0.0.1"?location.search:""
     change(seasonAt(preview==="?rajab"?Date.parse("2026-12-23T04:00Z"):preview==="?christmas"?Date.parse("2026-12-25T04:00Z"):Date.now()))
   }
   update()
   const timer=setInterval(update,15000)
   const motion=matchMedia("(prefers-reduced-motion: reduce)")
   function preference(){
     let saved=false
     try{saved=localStorage.getItem("naza-pause")==="yes"}catch{}
     pause(motion.matches||saved)
   }
   preference()
   motion.addEventListener("change",preference)
   document.addEventListener("visibilitychange",update)
   return ()=>{clearInterval(timer);motion.removeEventListener("change",preference);document.removeEventListener("visibilitychange",update)}
 },[])
 useEffect(()=>{
   const check=()=>show(!document.hidden)
   check()
   document.addEventListener("visibilitychange",check)
   return ()=>document.removeEventListener("visibilitychange",check)
 },[])
 useEffect(()=>{
   if(!active||fallback||paused||!visible)return
   const element=canvas.current
   const lost=()=>setFallback(true)
   element?.addEventListener("webglcontextlost",lost)
   let cancelled=false,dispose:(()=>void)|undefined
   import("./snow").then(({snowfall})=>{
     if(!cancelled&&canvas.current)dispose=snowfall(canvas.current,season==="rajab")
   }).catch(()=>{if(!cancelled)setFallback(true)})
   return ()=>{cancelled=true;element?.removeEventListener("webglcontextlost",lost);dispose?.()}
 },[paused,visible,active,fallback,season])
 if(season==="regular")return null
 const target=document.getElementById("celebration")
 const light=season==="rajab"?"lights":"snow"
 const running=!paused&&visible
 return <div className={"season "+season}>
   {running&&(fallback?<div aria-hidden className="snow-lite"/>:<canvas ref={canvas} aria-hidden/>)}
   {target&&season!=="winter"&&createPortal(<Celebration occasion={season}/>,target)}
   <button className="motion" aria-label={(paused?"Start ":"Pause ")+light} title={(paused?"Start ":"Pause ")+light} onClick={()=>{
     try{localStorage.setItem("naza-pause",paused?"no":"yes")}catch{}
     pause(!paused)
   }}>{paused?<Play size={14} aria-hidden/>:<Pause size={14} aria-hidden/>}</button>
 </div>
}
