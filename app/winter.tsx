"use client"
import {useState,useEffect,useRef} from "react"
import {Snowflake,TreePine,MoonStar,Pause,Play} from "lucide-react"
import {seasonAt} from "./season"

const greetings={
 winter:["Winter in Lucknow",Snowflake],
 christmas:["Merry Christmas, Lucknow!",TreePine],
 rajab:["13 Rajab • Wiladat-e-Imam Ali (A.S.) Mubarak",MoonStar]
} as const
export default function Winter(){
 const [season,change]=useState<ReturnType<typeof seasonAt>>("regular")
 const [paused,pause]=useState(true)
 const [visible,show]=useState(false)
 const [fallback,setFallback]=useState(false)
 const box=useRef<HTMLDivElement>(null)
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
   if(!active||!box.current)return
   let inView=false
   const check=()=>show(inView&&!document.hidden)
   const observer=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;check()})
   observer.observe(box.current)
   document.addEventListener("visibilitychange",check)
   return ()=>{observer.disconnect();document.removeEventListener("visibilitychange",check)}
 },[active])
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
 const [message,Icon]=greetings[season]
 const running=!paused&&visible
 return <div ref={box} className={"season "+season}>
   {running&&(fallback?<div aria-hidden className="snow-lite"/>:<canvas ref={canvas} aria-hidden/>)}
   <div className="wrap greeting"><div><Icon aria-hidden size={20}/><span>{message}</span></div>
   <button onClick={()=>{
     try{localStorage.setItem("naza-pause",paused?"no":"yes")}catch{}
     pause(!paused)
   }}>{paused?<Play size={14} aria-hidden/>:<Pause size={14} aria-hidden/>}{paused?"Start snow":"Pause snow"}</button></div>
 </div>
}
