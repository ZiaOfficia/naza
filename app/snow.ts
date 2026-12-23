import type { seasonAt } from "./season"
import * as THREE from "three"

// A perspective point cloud. Each flake moves in world space, so the
// nearer crystals fall faster on screen without a separate animation.
export function snowfall(
  canvas: HTMLCanvasElement,
  season: ReturnType<typeof seasonAt>,
) {
  const gold = season === "rajab"
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    powerPreference: "low-power",
  })
  if (!gl) throw new Error("WebGL unavailable")
  const renderer = new THREE.WebGLRenderer({ canvas, context: gl, alpha: true })
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 40)
  camera.position.z = 12
  const count = season === "regular" ? 0 : canvas.clientWidth < 650 ? 36 : 108
  const geometry = new THREE.BufferGeometry()
  const coords = new Float32Array(3 * count)
  const seeds = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    coords[3 * i] = Math.random()
    coords[3 * i + 1] = Math.random()
    coords[3 * i + 2] = Math.random() * 12 - 4
    seeds[i] = Math.random()
  }
  geometry.setAttribute("position", new THREE.BufferAttribute(coords, 3))
  geometry.setAttribute("seed", new THREE.BufferAttribute(seeds, 1))
  const uniforms = {
    gold: { value: gold ? 1 : 0 },
    seconds: { value: 0 },
    ratio: { value: 1 },
    aspect: { value: 1 },
  }
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    vertexShader: `
      attribute float seed;
      uniform float seconds,ratio,aspect,gold;
      varying float opacity,softness;
      void main(){
        float depth=12.0-position.z;
        float span=depth*0.9326153;
        float drift=sin(seconds*(0.36+seed*0.26)+seed*65.0)*0.38+seconds*0.11+0.14*sin(seconds*0.8+position.z);
        float x=fract(position.x+drift/(span*aspect))-0.5;
        float y=fract(position.y-(1.-1.4*gold)*seconds*(0.32+seed*0.48)/span)-0.5;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(x*span*aspect,y*span,position.z,1.);
        softness=smoothstep(0.35,1.,seed)*smoothstep(6.,11.,16.-depth);
        gl_PointSize=ratio*clamp((15.+seed*31.+softness*28.)/depth,1.25,12.);
        opacity=smoothstep(0.16,0.4,abs(x))*(0.45+seed*0.43-softness*0.48)*smoothstep(0.,0.05,0.5-abs(y));
      }`,
    fragmentShader: `
      uniform float gold;
      varying float opacity,softness;
      void main(){
        vec2 uv=2.*gl_PointCoord-1.;
        float radius=length(uv);
        float alpha=1.-smoothstep(0.28-0.28*softness,1.,radius);
        gl_FragColor=vec4(mix(vec3(0.92,0.98,1.),vec3(1.,0.82,0.43),gold),opacity*alpha);
      }`,
  })
  const snow = new THREE.Points(geometry, material)
  snow.frustumCulled = false
  if (count) scene.add(snow)

  // Octagonal hanging lanterns echo the warm street lamps in the skyline.
  // The anchor sits at the top edge, so each fixture swings around its cord.
  const frameFinish = new THREE.MeshLambertMaterial({
    color: gold ? 0xe1b56b : 0xae7436,
  })
  const glass = new THREE.MeshBasicMaterial({
    color: gold ? 0xffefaf : season === "christmas" ? 0xffbf78 : 0xffd18a,
  })
  scene.add(new THREE.HemisphereLight(0xffedc8, 0x2c4a63, 1.8))
  const sun = new THREE.DirectionalLight(0xffebc9, 2)
  sun.position.set(-3, 4, 3)
  scene.add(sun)
  const cord = new THREE.CylinderGeometry(0.015, 0.015, 3, 5)
  const shade = new THREE.CylinderGeometry(0.23, 0.18, 0.58, 8)
  const roof = new THREE.CylinderGeometry(0.055, 0.32, 0.26, 8)
  const finial = new THREE.CylinderGeometry(0.23, 0.045, 0.17, 8)
  const lamps = [-1, 1].map((side) => {
    const pivot = new THREE.Group()
    for (const [shape, y] of [
      [cord, -1.5],
      [roof, -3.1],
      [shade, -3.52],
      [finial, -3.88],
    ] as const) {
      const piece = new THREE.Mesh(shape, shape === shade ? glass : frameFinish)
      piece.position.y = y
      pivot.add(piece)
    }
    if (season !== "christmas") scene.add(pivot)
    return { pivot, side }
  })
  const target = new THREE.Vector2()
  function point(event: PointerEvent) {
    if (event.pointerType !== "mouse") return
    const rect = canvas.getBoundingClientRect()
    target.set(
      (event.clientX - rect.left) / rect.width - 0.5,
      (event.clientY - rect.top) / rect.height - 0.5,
    )
  }
  function reset() {
    target.set(0, 0)
  }
  const host = canvas.parentElement
  host?.addEventListener("pointermove", point)
  host?.addEventListener("pointerleave", reset)
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    uniforms.ratio.value = Math.min(window.devicePixelRatio, 1.4, 1920 / w)
    renderer.setPixelRatio(uniforms.ratio.value)
    renderer.setSize(w, h, false)
    camera.aspect = uniforms.aspect.value = w / h
    camera.updateProjectionMatrix()
    for (const { pivot, side } of lamps) {
      const z = side < 0 ? 1 : -0.7
      const span =
        2 * (camera.position.z - z) * Math.tan((camera.fov * Math.PI) / 360)
      pivot.position.set(
        side * span * camera.aspect * (w < 650 ? 0.45 : 0.407),
        span * 0.5,
        z,
      )
      pivot.scale.setScalar(
        span *
          Math.min(w < 650 ? 0.044 : 0.071, 28 / h) *
          (side < 0 ? 1 : 0.82),
      )
    }
  }
  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  let frame = 0,
    last = 0
  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    if (now - last < 32) return
    uniforms.seconds.value += Math.min(0.08, (now - last) / 1000)
    last = now
    camera.position.x += 0.06 * (target.x * 0.16 - camera.position.x)
    camera.position.y += 0.06 * (-target.y * 0.1 - camera.position.y)
    camera.lookAt(0, 0, 0)
    for (const { pivot, side } of lamps) {
      pivot.rotation.z =
        0.025 * Math.sin(uniforms.seconds.value * 0.85 + side) +
        camera.position.x * 0.4
    }
    renderer.render(scene, camera)
  }
  frame = requestAnimationFrame(tick)
  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    host?.removeEventListener("pointermove", point)
    host?.removeEventListener("pointerleave", reset)
    for (const resource of [cord, shade, roof, finial, frameFinish, glass])
      resource.dispose()
    geometry.dispose()
    material.dispose()
    renderer.dispose()
  }
}
