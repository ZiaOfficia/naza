"use client"
import {useState,useEffect,useRef} from "react"
import {TreePine,MoonStar,Pause,Play} from "lucide-react"
import {seasonAt} from "./season"

const greetings={
 christmas:["Merry Christmas, Lucknow!",TreePine],
 rajab:["13 Rajab • Wiladat-e-Imam Ali (A.S.) Mubarak",MoonStar]
} as const
export default function Winter(){
 const [season,change]=useState<ReturnType<typeof seasonAt>>("regular")
 const [paused,pause]=useState(true)
 const [visible,show]=useState(false)
 const [fallback,setFallback]=useState(false)
 const canvas=useRef<HTMLCanvasElement>(null)
 const active=season!=="regular"
 useEffect(()=>{
   const update=()=>change(seasonAt(Date.now()))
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
     if(!cancelled&&canvas.current)dispose=snowfall(canvas.current)
   }).catch(()=>{if(!cancelled)setFallback(true)})
   return ()=>{cancelled=true;element?.removeEventListener("webglcontextlost",lost);dispose?.()}
 },[paused,visible,active,fallback])
 if(season==="regular")return null
 const greeting=season==="winter"?null:greetings[season]
 const Icon=greeting?.[1]
 const running=!paused&&visible
 return <div className={"season "+season}>
   {running&&(fallback?<div aria-hidden className="snow-lite"/>:<canvas ref={canvas} aria-hidden/>)}
   {greeting&&Icon&&<div className="greeting"><Icon aria-hidden size={19}/>{greeting[0]}</div>}
   <button className="motion" aria-label={paused?"Start snow":"Pause snow"} title={paused?"Start snow":"Pause snow"} onClick={()=>{
     try{localStorage.setItem("naza-pause",paused?"no":"yes")}catch{}
     pause(!paused)
   }}>{paused?<Play size={14} aria-hidden/>:<Pause size={14} aria-hidden/>}</button>
 </div>
}
