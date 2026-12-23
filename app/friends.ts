import * as T from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { gsap } from "gsap"

const navy = 0x201938,
  cream = 0xfff7df,
  coral = 0xff6575,
  blue = 0x3348ed

// Local coordinates use the card edge as y=0. The paws sit in front of it.
function character(index: number) {
  const scene = new T.Scene(),
    head = new T.Group(),
    hands = new T.Group(),
    lids: T.Group[] = []
  const globe = new T.SphereGeometry(1, 32, 22)
  const paints = new Map<number, T.MeshStandardMaterial>()
  function piece(
    parent: T.Object3D,
    geo: T.BufferGeometry,
    color: number,
    x: number,
    y: number,
    z: number,
  ) {
    if (!paints.has(color))
      paints.set(
        color,
        new T.MeshStandardMaterial({
          color,
          roughness: color === navy ? 0.21 : 0.49,
        }),
      )
    const m = new T.Mesh(geo, paints.get(color))
    m.position.set(x, y, z)
    parent.add(m)
    return m
  }
  function ball(
    parent: T.Object3D,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
  ) {
    const m = piece(parent, globe, c, x, y, z)
    m.scale.set(w, h, d)
    return m
  }
  function box(
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r: number,
  ) {
    return piece(head, new RoundedBoxGeometry(w, h, d, 4, r), c, x, y, z)
  }
  function arc(c: number, points: number[][], r: number) {
    const path = new T.CatmullRomCurve3(
      points.map(([x, y, z]) => new T.Vector3(x, y, z)),
    )
    return piece(head, new T.TubeGeometry(path, 24, r, 9, false), c, 0, 0, 0)
  }
  function eye(x: number, y: number, z: number, size: number, screen = false) {
    const group = new T.Group()
    group.position.set(x, y, z)
    head.add(group)
    lids.push(group)
    ball(
      group,
      screen ? 0x5fffff : navy,
      0,
      0,
      0,
      size,
      size * 1.28,
      size * 0.62,
    )
    ball(group, 0xffffff, -size * 0.29, size * 0.52, size * 0.52, size * 0.27)
    if (!screen)
      ball(group, 0xffefd6, size * 0.34, -size * 0.47, size * 0.55, size * 0.11)
  }
  const cat = index === 0,
    bot = index === 1
  const fur = cat ? 0xffa438 : bot ? blue : 0x31d8a4
  if (cat) {
    // Soft tabby ears, padded headphones and a cream muzzle.
    ball(head, fur, 0, 0, 0, 1.18, 0.94, 0.87)
    arc(
      blue,
      [
        [-1.18, 0, 0],
        [-1, 0.68, 0],
        [0, 1.12, 0],
        [1, 0.68, 0],
        [1.18, 0, 0],
      ],
      0.095,
    )
    for (const s of [-1, 1]) {
      // Rolled edges around a curved triangular ear and a recessed pink insert.
      const outline = new T.Shape()
      outline.moveTo(-0.34, -0.19)
      outline.quadraticCurveTo(-0.29, 0.12, -0.085, 0.41)
      outline.quadraticCurveTo(0, 0.52, 0.085, 0.41)
      outline.quadraticCurveTo(0.32, 0.09, 0.34, -0.19)
      outline.quadraticCurveTo(0, -0.31, -0.34, -0.19)
      const shell = new T.ExtrudeGeometry(outline, {
        depth: 0.14,
        bevelThickness: 0.092,
        bevelSize: 0.075,
        bevelSegments: 5,
        curveSegments: 12,
      })
      const ear = piece(head, shell, fur, s * 0.78, 0.72, 0.18)
      ear.rotation.z = -s * 0.46
      const inner = piece(head, shell, 0xff867e, s * 0.799, 0.753, 0.38)
      inner.rotation.z = ear.rotation.z
      inner.scale.set(0.61, 0.59, 0.47)
      ball(head, blue, s * 1.17, -0.04, 0, 0.26, 0.45, 0.4)
      ball(head, 0x82baff, s * 1.33, -0.04, 0, 0.13, 0.32, 0.31)
      eye(s * 0.49, 0.03, 0.785, 0.155)
      ball(head, coral, s * 0.77, -0.18, 0.646, 0.17, 0.085, 0.045)
      ball(head, cream, s * 0.16, -0.215, 0.826, 0.25, 0.19, 0.105)
      arc(
        0x6d3325,
        [
          [0, -0.2, 0.95],
          [s * 0.08, -0.27, 0.95],
          [s * 0.19, -0.22, 0.94],
        ],
        0.023,
      )
      for (const y of [-0.18, -0.32])
        arc(
          navy,
          [
            [s * 0.91, y, 0.64],
            [s * 1.2, y - 0.04, 0.67],
            [s * 1.38, y - 0.09, 0.65],
          ],
          0.018,
        )
    }
    ball(head, 0x5a2736, 0, -0.15, 0.96, 0.093, 0.065, 0.055)
    for (const x of [-0.24, 0, 0.24])
      ball(head, 0xe76b21, x, 0.68, 0.535, 0.067, x === 0 ? 0.24 : 0.17, 0.085)
  } else if (bot) {
    box(blue, 0, 0, 0, 2.54, 1.75, 1.48, 0.54)
    box(0xcddcff, 0, 0, 0.315, 2.42, 1.61, 1.04, 0.46)
    box(0x101e4c, 0, 0.01, 0.638, 2.18, 1.37, 0.56, 0.275)
    for (const s of [-1, 1]) {
      box(0x6377ff, 1.29 * s, 0, 0, 0.38, 0.77, 0.75, 0.18)
      for (const v of [-0.12, 0, 0.12])
        box(0x192d99, s * 1.336, v, 0.372, 0.116, 0.052, 0.043, 0.02)
      ball(
        head,
        0x97c3ff,
        s * 0.9,
        0.48,
        0.884,
        0.096,
        0.026,
        0.025,
      ).rotation.z = -s * 0.48
      eye(s * 0.49, 0.07, 0.932, 0.135, true)
      ball(head, coral, s * 0.74, -0.17, 0.935, 0.13, 0.052, 0.032)
    }
    arc(
      0x6afff5,
      [
        [-0.18, -0.13, 0.94],
        [0, -0.24, 0.94],
        [0.18, -0.13, 0.94],
      ],
      0.035,
    )
    arc(
      navy,
      [
        [0, 0.83, 0],
        [0.03, 1.02, 0],
        [0.19, 1.22, 0],
      ],
      0.047,
    )
    ball(head, 0xff5a41, 0.19, 1.27, 0, 0.19)
    ball(head, 0xffedb9, 0.13, 1.34, 0.16, 0.047)
  } else {
    // Tree frog with round workshop spectacles and a pair of sprouting leaves.
    ball(head, fur, 0, -0.05, 0, 1.24, 0.86, 0.78)
    ball(head, 0xceff9e, 0, -0.45, 0.38, 1.03, 0.53, 0.42)
    for (const s of [-1, 1]) {
      ball(head, fur, s * 0.59, 0.52, 0, 0.565, 0.57, 0.54)
      ball(head, cream, s * 0.59, 0.47, 0.45, 0.44, 0.44, 0.23)
      piece(
        head,
        new T.TorusGeometry(0.43, 0.052, 10, 44),
        0x293563,
        s * 0.59,
        0.47,
        0.604,
      )
      arc(
        0xffffff,
        [
          [s * 0.78, 0.771, 0.67],
          [s * 0.7, 0.811, 0.67],
          [s * 0.625, 0.829, 0.67],
        ],
        0.021,
      )
      ball(head, 0x097459, s * 0.101, 0.075, 0.786, 0.034, 0.043, 0.016)
      eye(s * 0.55, 0.46, 0.67, 0.166)
      ball(head, 0xff768f, s * 0.887, -0.112, 0.572, 0.166, 0.09, 0.052)
      const leaf = ball(
        head,
        s === 1 ? 0xb5ec24 : 0x7ac716,
        s * 0.17,
        1.129,
        0,
        0.133,
        0.31,
        0.104,
      )
      leaf.rotation.z = -s * 0.79
      arc(
        0x578a15,
        [
          [0, 0.974, 0.102],
          [s * 0.14, 1.125, 0.108],
          [s * 0.303, 1.248, 0.097],
        ],
        0.015,
      )
    }
    arc(
      navy,
      [
        [-0.18, 0.48, 0.63],
        [0, 0.53, 0.65],
        [0.18, 0.48, 0.63],
      ],
      0.048,
    )
    arc(
      navy,
      [
        [-0.34, -0.097, 0.764],
        [0, -0.265, 0.817],
        [0.34, -0.097, 0.764],
      ],
      0.032,
    )
  }
  for (const s of [-1, 1]) {
    const c = bot ? 0xb6d1ff : cat ? cream : fur
    ball(hands, c, s * 0.86, 0.027, 1.28, 0.284, 0.194, 0.18)
    for (const t of [-1, 0, 1])
      ball(
        hands,
        c,
        s * 0.86 + t * 0.145,
        -0.024,
        1.42,
        0.096,
        t === 0 ? 0.157 : 0.132,
        0.102,
      )
  }
  scene.add(head, hands, new T.HemisphereLight(0xfffcf6, 0xffd8fc, 1.72))
  const key = new T.DirectionalLight(0xffefd3, 2.02)
  key.position.set(-3, 5, 4)
  const rim = new T.DirectionalLight(0xc8eaff, 2.42)
  rim.position.set(3, 4, -3)
  scene.add(key, rim)
  return {
    scene,
    head,
    hands,
    lids,
    dispose() {
      const shapes = new Set<T.BufferGeometry>()
      scene.traverse((o) => {
        if (o instanceof T.Mesh) shapes.add(o.geometry)
      })
      shapes.forEach((g) => g.dispose())
      paints.forEach((m) => m.dispose())
    },
  }
}

export function mountFriends(root: HTMLElement) {
  const cards = Array.from(root.querySelectorAll<HTMLElement>(".guide-card"))
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  })
  const scale = Math.min(2.25, Math.max(1.5, devicePixelRatio))
  const w = Math.round(160 * scale),
    h = Math.round(132 * scale)
  renderer.setSize(w, h, false)
  renderer.autoClear = false
  const camera = new T.OrthographicCamera(-2, 2, 3, -0.3, 0.1, 40)
  camera.position.z = 9
  const dispose: (() => void)[] = []
  function lost() {
    root.querySelectorAll("canvas").forEach((el) => {
      el.getContext("2d")?.clearRect(0, 0, w, h)
      el.removeAttribute("data-ready")
    })
  }
  renderer.domElement.addEventListener("webglcontextlost", lost)
  const draws: Array<() => void> = []
  const restored = () => draws.forEach((draw) => draw())
  renderer.domElement.addEventListener("webglcontextrestored", restored)
  cards.forEach((card, i) => {
    const canvas = card.querySelector("canvas")!
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    canvas.width = w
    canvas.height = h
    const model = character(i)
    const pose = {
      height: 0.64,
      turn: 0,
      tilt: [-0.11, 0.07, 0.107][i],
      blink: 1,
    }
    let visible = false,
      entered = false,
      hot = false
    const draw = () => {
      if (!visible || document.hidden || renderer.getContext().isContextLost())
        return
      const { scene, head, hands, lids } = model
      head.position.y = pose.height
      head.rotation.set(-0.055, pose.turn, pose.tilt)
      lids.forEach((g) => (g.scale.y = pose.blink))
      renderer.clear()
      hands.visible = false
      head.visible = true
      const edge = Math.round(h / 11)
      renderer.setScissor(0, edge, w, h - edge)
      renderer.setScissorTest(true)
      renderer.render(scene, camera)
      renderer.setScissorTest(false)
      renderer.clearDepth()
      hands.visible = true
      head.visible = false
      renderer.render(scene, camera)
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(renderer.domElement, 0, 0)
      canvas.dataset.ready = ""
    }
    const motion = gsap.timeline({ paused: true, onUpdate: draw })
    function peek(active: boolean, delay = 0) {
      motion.pause().clear()
      const sign = i === 1 ? -1 : 1
      if (active) {
        motion
          .to(
            pose,
            {
              height: 1.06,
              turn: sign * 0.175,
              tilt: -sign * 0.14,
              duration: 0.52,
              ease: "back.out(1.65)",
            },
            delay,
          )
          .to(
            pose,
            { blink: 0.065, duration: 0.075, yoyo: true, repeat: 1 },
            delay + 0.55,
          )
      } else {
        motion.to(pose, {
          height: 0.64,
          turn: 0,
          tilt: [-0.11, 0.07, 0.107][i],
          blink: 1,
          duration: 0.43,
          ease: "power2.inOut",
        })
      }
      motion.play(0)
    }
    const enter = () => {
      if (!hot) {
        hot = true
        peek(true)
      }
    }
    const leave = () => {
      if (card.matches(":focus-within,:hover")) return
      hot = false
      peek(false)
    }
    const focusOut = (event: FocusEvent) => {
      if (!card.contains(event.relatedTarget as Node | null)) leave()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (!visible) {
        motion.pause()
        return
      }
      if (!entered) {
        entered = true
        pose.height = 0.08
        draw()
        const wait = innerWidth > 820 ? i * 0.16 : 0
        peek(true, wait)
        motion.to(
          pose,
          {
            height: 0.64,
            turn: 0,
            tilt: [-0.11, 0.07, 0.107][i],
            duration: 0.6,
            ease: "sine.inOut",
          },
          wait + 1.18,
        )
      } else {
        draw()
        peek(hot)
      }
    })
    observer.observe(canvas)
    card.addEventListener("pointerenter", enter)
    card.addEventListener("pointerleave", leave)
    card.addEventListener("focusin", enter)
    card.addEventListener("focusout", focusOut)
    const refresh = () => {
      if (!document.hidden) draw()
    }
    document.addEventListener("visibilitychange", refresh)
    draws.push(refresh)
    dispose.push(() => {
      motion.kill()
      observer.disconnect()
      model.dispose()
      document.removeEventListener("visibilitychange", refresh)

      card.removeEventListener("pointerenter", enter)
      card.removeEventListener("pointerleave", leave)
      card.removeEventListener("focusin", enter)
      card.removeEventListener("focusout", focusOut)
      ctx.clearRect(0, 0, w, h)
      canvas.removeAttribute("data-ready")
    })
  })
  return () => {
    dispose.forEach((fn) => fn())
    renderer.domElement.removeEventListener("webglcontextlost", lost)
    renderer.domElement.removeEventListener("webglcontextrestored", restored)
    renderer.dispose()
  }
}
