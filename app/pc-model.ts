import * as T from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { gsap } from "gsap"
type XYZ = [number, number, number]
export function makePC(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  })
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 4, -4, 0.1, 80)
  const rig = new T.Group()
  scene.add(rig)
  const white = 0xf7fbff,
    alloy = 0x9cb2ce,
    ink = 0x15213e,
    steel = 0x425875,
    blue = 0x2951fa,
    teal = 0x02eddf,
    gold = 0xffbd37,
    rose = 0xff4a94
  const materials = new Map<number, T.MeshStandardMaterial>()
  const cube = new T.BoxGeometry(),
    disc = new T.CylinderGeometry(1, 1, 1, 32)
  const timeline = gsap.timeline({ paused: true })
  function group(parent: T.Object3D, pos: XYZ) {
    const g = new T.Group()
    parent.add(g)
    g.position.set(...pos)
    return g
  }
  function mesh(
    parent: T.Object3D,
    geo: T.BufferGeometry,
    c: number,
    x: number,
    y: number,
    z: number,
  ) {
    if (!materials.has(c))
      materials.set(
        c,
        new T.MeshStandardMaterial({
          color: c,
          metalness: c === alloy ? 0.4 : 0.09,
          roughness: 0.39,
        }),
      )
    const o = new T.Mesh(geo, materials.get(c))
    parent.add(o)
    o.position.set(x, y, z)
    return o
  }
  function box(
    parent: T.Object3D,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
  ) {
    const m = mesh(
      parent,
      r ? new RoundedBoxGeometry(w, h, d, 3, r) : cube,
      c,
      x,
      y,
      z,
    )
    if (!r) m.scale.set(w, h, d)
    return m
  }
  function circle(
    parent: T.Object3D,
    c: number,
    x: number,
    y: number,
    z: number,
    r: number,
    d: number,
  ) {
    const m = mesh(parent, disc, c, x, y, z)
    m.rotation.x = Math.PI / 2
    m.scale.set(r, d, r)
    return m
  }
  // Components align in front of the chassis before sliding onto the tray.
  function part(start: XYZ, end: XYZ, at: number, tilt: number) {
    const o = group(rig, start)
    o.rotation.set(0.15, tilt, tilt * 0.45)
    timeline
      .to(
        o.position,
        { x: end[0], y: end[1], duration: 0.68, ease: "power2.inOut" },
        at,
      )
      .to(
        o.rotation,
        { x: 0, y: 0, z: 0, duration: 0.7, ease: "power2.inOut" },
        at,
      )
      .to(
        o.position,
        { z: end[2], duration: 0.48, ease: "power2.inOut" },
        at + 0.52,
      )
    return o
  }
  const blades: T.Group[] = []
  const bladeGeo = new T.SphereGeometry(1, 14, 9)
  function fan(parent: T.Object3D, pos: XYZ, size: number, c: number) {
    const f = group(parent, pos)
    f.scale.setScalar(size)
    box(f, ink, 0, 0, 0, 2, 2, 0.26, 0.15)
    circle(f, 0x0b1733, 0, 0, 0.14, 0.95, 0.045)
    mesh(f, new T.TorusGeometry(0.875, 0.071, 10, 60), c, 0, 0, 0.24)
    const spin = group(f, [0, 0, 0.2])
    blades.push(spin)
    for (let i = 0; i < 9; i++) {
      const pivot = group(spin, [0, 0, 0])
      pivot.rotation.z = (i * Math.PI * 2) / 9
      const blade = mesh(pivot, bladeGeo, 0x728bb9, 0.12, 0.48, 0)
      blade.scale.set(0.147, 0.366, 0.045)
      blade.rotation.set(0.34, 0.2, -0.47)
    }
    circle(f, steel, 0, 0, 0.24, 0.296, 0.14)
    circle(f, c, 0, 0, 0.32, 0.17, 0.03)
    for (const x of [-0.85, 0.85])
      for (const y of [-0.85, 0.85]) circle(f, alloy, x, y, 0.14, 0.046, 0.04)
    return f
  }
  const frame = group(rig, [0, 0, 0])
  box(frame, 0xb9cee7, 0, 0.02, -0.865, 3.54, 4.1, 0.15, 0.065)
  box(frame, steel, 0, 0, -0.774, 3.3, 3.82, 0.06)
  for (const side of [-1, 1]) {
    box(frame, white, 0, side * 2.01, 0, 3.68, 0.17, 1.96, 0.07)
    box(frame, white, side * 1.743, 0, 0.88, 0.16, 4, 0.15, 0.055)
    for (const z of [-0.73, 0.73])
      box(frame, ink, side * 1.44, -2.14, z, 0.4, 0.15, 0.31, 0.046)
  }
  box(frame, white, -1.74, 0, -0.04, 0.11, 3.97, 1.79, 0.035)
  box(frame, white, 1.73, 0, 0, 0.24, 4.06, 1.96, 0.105)
  box(frame, ink, 1.85, 0, 0, 0.05, 3.79, 1.36)
  for (let i = 0; i < 3; i++)
    fan(
      frame,
      [1.889, 1.212 - i * 1.212, 0],
      0.578,
      [rose, blue, teal][i],
    ).rotation.y = Math.PI / 2
  for (let i = 0; i < 19; i++)
    box(frame, steel, -1.38 + i * 0.112, 2.1, 0, 0.052, 0.012, 1.22)
  for (let i = 0; i < 2; i++)
    box(frame, ink, 1.05 + i * 0.19, 2.1, 0.43, 0.088, 0.017, 0.25)
  const power = circle(frame, teal, 1.48, 2.11, -0.32, 0.105, 0.02)
  power.rotation.x = 0
  box(frame, white, 0, -1.84, 0.85, 3.44, 0.27, 0.15)
  box(frame, blue, 0, -1.84, 0.932, 3.15, 0.052, 0.017)
  const board = part([-2.35, 0.93, 2.05], [-0.28, 0.49, -0.62], 0, 0.22)
  box(board, 0x143f57, 0, 0, 0, 2.52, 2.57, 0.109, 0.044)
  for (const x of [-1.14, 1.14])
    for (const y of [-1.14, 1.14]) circle(board, alloy, x, y, 0.07, 0.06, 0.044)
  for (let j = 0; j < 11; j++) {
    box(board, 0x49a6a6, 0.05, -1.12 + j * 0.044, 0.06, 1.67, 0.012, 0.01)
    box(board, alloy, -0.8 + j * 0.13, 1.1, 0.108, 0.084, 0.145, 0.09)
  }
  box(board, alloy, -1.02, 0.53, 0.17, 0.31, 1.04, 0.31, 0.04)
  box(board, ink, -0.18, 0.46, 0.114, 0.886, 0.87, 0.122, 0.048)
  box(board, alloy, -0.18, 0.46, 0.186, 0.741, 0.74, 0.04)
  for (let j = 0; j < 4; j++)
    box(board, ink, 0.44 + j * 0.16, 0.42, 0.17, 0.098, 1.38, 0.15)
  for (let j = 0; j < 2; j++)
    box(board, white, -0.19, -0.52 - j * 0.31, 0.143, 1.72, 0.085, 0.14)
  box(board, blue, 0.92, -0.73, 0.18, 0.41, 0.65, 0.19, 0.045)
  const chip = part([-1.43, 3.38, 1.7], [-0.46, 0.95, -0.36], 1, 0.21)
  box(chip, 0x0ba58d, 0, 0, 0, 0.715, 0.714, 0.117)
  box(chip, alloy, 0, 0, 0.068, 0.62, 0.62, 0.086, 0.04)
  box(chip, blue, 0, 0, 0.118, 0.32, 0.17, 0.02, 0.008)
  for (let i = 0; i < 2; i++) {
    const ram = part(
      [3.87 + i * 0.43, 2.25, 1.72],
      [0.16 + i * 0.32, 0.91, -0.265],
      1,
      0.14,
    )
    box(ram, ink, 0, 0, 0, 0.13, 1.31, 0.37, 0.035)
    box(ram, i ? rose : teal, 0, 0, 0.201, 0.125, 1.2, 0.059, 0.025)
    for (let j = 0; j < 6; j++)
      box(ram, steel, 0.069, -0.48 + j * 0.19, 0, 0.02, 0.095, 0.21)
  }
  const ssd = part([4.13, 0.82, 1.75], [-0.31, 0.25, -0.45], 1, 0.21)
  box(ssd, 0x243759, 0, 0, 0, 1.14, 0.236, 0.091)
  box(ssd, gold, 0.52, 0, 0.048, 0.083, 0.209, 0.02)
  for (let j = 0; j < 3; j++)
    box(ssd, alloy, -0.35 + j * 0.302, 0, 0.064, 0.245, 0.157, 0.065)
  const cooling = part([4.56, -0.35, 1.65], [-0.46, 0.95, 0.047], 2, 0.2)
  for (let i = 0; i < 9; i++)
    box(cooling, alloy, 0, 0, -0.291 + i * 0.053, 1.01, 1.01, 0.029)
  fan(cooling, [0, 0, 0.217], 0.56, teal)
  const supply = part([-2.28, -1.28, 2.05], [-0.814, -1.35, -0.03], 2, 0.19)
  box(supply, steel, 0, 0, 0, 1.44, 0.67, 1.27, 0.074)
  box(supply, ink, 0, 0, 0.638, 1.29, 0.52, 0.04)
  for (let i = 0; i < 7; i++)
    box(supply, alloy, -0.53 + i * 0.083, 0, 0.67, 0.033, 0.36, 0.03)
  box(supply, gold, 0.357, 0, 0.674, 0.314, 0.252, 0.035, 0.017)
  const gpu = part([0.69, -1.83, 2.03], [-0.175, -0.326, 0.151], 3, 0.325)
  gpu.scale.x = 0.9
  box(gpu, ink, 0, 0, 0, 2.94, 0.78, 1.08, 0.073)
  box(gpu, white, 0, 0.003, 0.516, 2.9, 0.824, 0.15, 0.067)
  for (let i = 0; i < 3; i++)
    fan(gpu, [(i - 1) * 0.86, 0, 0.615], 0.368, [blue, rose, teal][i])
  for (let i = 0; i < 15; i++)
    box(gpu, alloy, -1.15 + i * 0.155, 0.394, 0, 0.052, 0.014, 0.55)
  const wire = group(rig, [0.07, -1.39, 0.41])
  for (let i = 0; i < 4; i++) {
    const path = new T.CatmullRomCurve3([
      new T.Vector3(0, 0.063 * i, 0),
      new T.Vector3(0.72, 0.05 * i, 0.14),
      new T.Vector3(1.01 + i * 0.06, 0.32, 0.08),
      new T.Vector3(1.01 + i * 0.06, 0.83, -0.06),
    ])
    mesh(
      wire,
      new T.TubeGeometry(path, 22, 0.032, 7, false),
      i % 2 === 0 ? blue : alloy,
      0,
      0,
      0,
    )
  }
  wire.scale.setScalar(0.001)
  timeline.to(
    wire.scale,
    { x: 1, y: 1, z: 1, duration: 0.45, ease: "sine.out" },
    4,
  )
  const pane = box(rig, 0x9fdfff, 0, 0, 1.08, 3.5, 3.91, 0.06, 0.029)
  pane.material.transparent = true
  pane.material.opacity = 0
  pane.material.depthWrite = false
  timeline.to(pane.material, { opacity: 0.126, duration: 0.56 }, 4.44)
  for (const c of [teal, rose, blue]) {
    const mat = materials.get(c)!
    mat.emissive.setHex(c)
    mat.emissiveIntensity = 0.08
    timeline.to(mat, { emissiveIntensity: 0.6, duration: 0.53 }, 4.47)
  }
  scene.add(new T.HemisphereLight(0xffffff, 0xb5ceff, 1.97))
  const key = new T.DirectionalLight(0xffefd9, 2.35)
  key.position.set(4, 7, 6)
  scene.add(key)
  const rim = new T.DirectionalLight(0x8ccfff, 2.4)
  rim.position.set(-4, 2, -3)
  scene.add(rim)
  const pad = document.createElement("canvas")
  pad.width = pad.height = 128
  const ctx = pad.getContext("2d")!
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, "rgba(27,53,128,.36)")
  grad.addColorStop(1, "rgba(27,53,128,0)")
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 128)
  const tex = new T.CanvasTexture(pad)
  const shade = new T.Mesh(
    new T.PlaneGeometry(6.43, 4.26),
    new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  )
  shade.rotation.x = -Math.PI / 2
  shade.position.y = -2.24
  rig.add(shade)
  function render(progress: number) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const ratio = Math.min(devicePixelRatio, 1.8, 1450 / w)
    if (
      canvas.width !== Math.floor(w * ratio) ||
      canvas.height !== Math.floor(h * ratio)
    ) {
      renderer.setPixelRatio(ratio)
      renderer.setSize(w, h, false)
    }
    const t = T.MathUtils.clamp(progress, 0, 1)
    timeline.time(t * 5)
    rig.rotation.y = -0.54 + 0.28 * Math.sin(t * Math.PI) - 0.12 * t
    const zoom = T.MathUtils.smoothstep(t, 0.6, 1)
    const span = Math.max(7.15 - 1.18 * zoom, ((10.7 - 5.12 * zoom) * h) / w)
    camera.top = span / 2
    camera.bottom = -span / 2
    camera.right = (span * w) / h / 2
    camera.left = -camera.right
    camera.position.set(0, 4.9, 15)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
    blades.forEach(
      (b, i) => (b.rotation.z = t * 0.65 + Math.max(t - 0.82, 0) * 45 + i),
    )
    renderer.render(scene, camera)
  }
  return {
    render,
    dispose() {
      timeline.kill()
      const geometry = new Set<T.BufferGeometry>()
      scene.traverse((o) => {
        if (o instanceof T.Mesh) geometry.add(o.geometry)
      })
      geometry.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
      shade.material.dispose()
      tex.dispose()
      renderer.dispose()
    },
  }
}
