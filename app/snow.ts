import * as THREE from "three"

// A perspective point cloud. Each flake moves in world space, so the
// nearer crystals fall faster on screen without a separate animation.
export function snowfall(canvas: HTMLCanvasElement) {
  const gl=canvas.getContext("webgl2",{alpha:true,antialias:false,powerPreference:"low-power"})
  if(!gl) throw new Error("WebGL unavailable")
  const renderer=new THREE.WebGLRenderer({canvas,context:gl,alpha:true})
  const scene=new THREE.Scene()
  const camera=new THREE.PerspectiveCamera(50,1,0.1,40)
  camera.position.z=12
  const count=canvas.clientWidth<650?95:310
  const geometry=new THREE.BufferGeometry()
  const coords=new Float32Array(3*count)
  const seeds=new Float32Array(count)
  for(let i=0;i<count;i++){
    coords[3*i]=Math.random()
    coords[3*i+1]=Math.random()
    coords[3*i+2]=Math.random()*12-4
    seeds[i]=Math.random()
  }
  geometry.setAttribute("position",new THREE.BufferAttribute(coords,3))
  geometry.setAttribute("seed",new THREE.BufferAttribute(seeds,1))
  const uniforms={seconds:{value:0},ratio:{value:1},aspect:{value:1}}
  const material=new THREE.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,depthTest:false,
    vertexShader:`
      attribute float seed;
      uniform float seconds,ratio,aspect;
      varying float opacity,crystal,rotation;
      void main(){
        float depth=12.0-position.z;
        float span=depth*0.9326153;
        float drift=sin(seconds*0.76+seed*65.0)*0.26+seconds*0.14;
        float x=fract(position.x+drift/(span*aspect))-0.5;
        float y=fract(position.y-seconds*(0.42+seed*0.55)/span)-0.5;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(x*span*aspect,y*span,position.z,1.);
        crystal=step(0.91,seed);
        gl_PointSize=ratio*clamp((12.+seed*20.+crystal*56.)/depth,1.2,19.);
        opacity=(0.45+seed*0.46)*smoothstep(0.,0.04,0.5-abs(y));
        rotation=seconds*(seed-0.95)*14.+seed*20.;
      }`,
    fragmentShader:`
      varying float opacity,crystal,rotation;
      void main(){
        vec2 uv=2.*gl_PointCoord-1.;
        float radius=length(uv);
        float alpha=1.-smoothstep(0.25,1.,radius);
        if(crystal>0.5){
          float a=mod(atan(uv.y,uv.x)+rotation+0.523599,1.047198)-0.523599;
          vec2 p=radius*vec2(cos(a),abs(sin(a)));
          float branch=abs(p.x-0.42-p.y)*0.707;
          float d=min(p.y,max(branch,p.y-0.24));
          alpha=(1.-smoothstep(0.035,0.15,d))*(1.-smoothstep(0.78,1.,radius));
        }
        gl_FragColor=vec4(0.95,0.99,1.,opacity*alpha);
      }`
  })
  const snow=new THREE.Points(geometry,material)
  snow.frustumCulled=false
  scene.add(snow)
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    uniforms.ratio.value=Math.min(window.devicePixelRatio,1.6)
    renderer.setPixelRatio(uniforms.ratio.value)
    renderer.setSize(w,h,false)
    camera.aspect=uniforms.aspect.value=w/h
    camera.updateProjectionMatrix()
  }
  resize()
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  let frame=0,last=0
  function tick(now:number){
    frame=requestAnimationFrame(tick)
    if(now-last<32)return
    uniforms.seconds.value+=Math.min(0.08,(now-last)/1000)
    last=now
    renderer.render(scene,camera)
  }
  frame=requestAnimationFrame(tick)
  return ()=>{
    cancelAnimationFrame(frame)
    observer.disconnect()
    geometry.dispose()
    material.dispose()
    renderer.dispose()
  }
}

