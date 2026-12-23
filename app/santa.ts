import * as T from "three"
import * as C from "cannon-es"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"
import { model, V } from "./santa-model"
const { sin, cos, PI, max, min } = Math
const smooth = (x: number) => T.MathUtils.smoothstep(x, 0, 1)
export function mount(canvas: HTMLCanvasElement, used: () => void) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  })
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-4, 4, 5, -1, 0.1, 50)
  camera.position.set(0, 5.45, 13)
  camera.lookAt(0, 2.26, 0)
  const env = new RoomEnvironment(),
    generator = new T.PMREMGenerator(renderer),
    target = generator.fromScene(env, 0.04)
  env.dispose()
  generator.dispose()
  scene.environment = target.texture
  scene.environmentIntensity = 0.44
  const key = new T.DirectionalLight(0xffe9c9, 1.64)
  key.position.set(-4, 6, 5)
  const rim = new T.DirectionalLight(0x91edff, 2.21)
  rim.position.set(4, 5, -4)
  const glow = new T.PointLight(0xff9943, 2.3, 4)
  glow.position.set(-2, 2.14, 0.2)
  scene.add(key, rim, glow, new T.HemisphereLight(0xfffbf3, 0xf7b0af, 0.73))
  const m = model(scene)
  const image = document.createElement("canvas")
  image.width = image.height = 96
  const ctx = image.getContext("2d")!,
    grad = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
  grad.addColorStop(0, "#201231")
  grad.addColorStop(0.54, "#28214880")
  grad.addColorStop(1, "#28214800")
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 96, 96)
  const texture = new T.CanvasTexture(image)
  function shadow(x: number, z: number, w: number, h: number) {
    const o = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      }),
    )
    o.rotation.x = -PI / 2
    o.position.set(x, 0, z)
    scene.add(o)
    return o
  }
  shadow(0, 0.25, 4.3, 3.3)
  shadow(-2, 0, 2.75, 2.67)
  for (const s of [-1, 1]) shadow(0.68 * s, 0.8, 1.54, 1.65)
  const puff = document.createElement("canvas")
  puff.width = puff.height = 64
  const brush = puff.getContext("2d")!
  brush.fillStyle = "#fff"
  brush.beginPath()
  brush.arc(32, 32, 30, 0, PI * 2)
  brush.fill()
  const mist = new T.CanvasTexture(puff)
  const steam = Array.from({ length: 10 }, () => {
    const s = new T.Sprite(
      new T.SpriteMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
        color: 0xffffff,
      }),
    )
    s.material.map = mist
    scene.add(s)
    return s
  })
  const world = new C.World({
    gravity: new C.Vec3(0, -14, 0),
    allowSleep: true,
  })
  world.defaultContactMaterial.restitution = 0.33
  world.defaultContactMaterial.friction = 0.55
  function wall(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    world.addBody(
      new C.Body({
        shape: new C.Box(new C.Vec3(w, h, d)),
        position: new C.Vec3(x, y, z),
      }),
    )
  }
  wall(0, -0.5, 0, 6, 0.5, 6)
  wall(0, 2, -1.72, 5, 3, 0.2)
  wall(0, 2, 3.14, 5, 3, 0.2)
  for (const side of [-1, 1]) wall(side * 3.65, 2, 0, 0.2, 3, 5)
  wall(0, 1, 0, 0.94, 1, 0.77)
  wall(-2, 0.68, 0, 0.76, 0.68, 0.67)
  let audioCtx: AudioContext | undefined,
    enabled = false
  function tone(
    hz: number,
    dur = 0.1,
    vol = 0.05,
    end = hz,
    wave: OscillatorType = "sine",
  ) {
    if (!enabled || !audioCtx || document.hidden) return
    const c = audioCtx,
      t = c.currentTime,
      o = c.createOscillator(),
      g = c.createGain()
    o.type = wave
    o.frequency.value = hz
    o.frequency.exponentialRampToValueAtTime(end, t + dur)
    g.gain.value = 0.0001
    g.gain.linearRampToValueAtTime(vol, t + 0.011)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g)
    g.connect(c.destination)
    o.start()
    o.stop(t + dur)
  }
  const audio = (on: boolean) => {
    enabled = on
    if (on) {
      audioCtx ??= new AudioContext()
      void audioCtx.resume()
      tone(1046, 0.65)
      tone(1568, 0.55)
    } else void audioCtx?.suspend()
  }
  const parts = m.parts.map((p, i) => {
    const b = new C.Body({
      mass: max(0.22, p.w * p.h * 1.1),
      shape: new C.Box(new C.Vec3(p.w / 2, p.h / 2, p.d / 2)),
      angularDamping: 0.36,
      linearDamping: 0.16,
    })
    b.addEventListener("collide", (e: { contact: C.ContactEquation }) => {
      if (Math.abs(e.contact.getImpactVelocityAlongNormal()) > 2.3)
        tone(166, 0.125, 0.035, 42, "triangle")
    })
    const home = [
      V(0.06, 0.14, 2.04),
      V(1.18, 0.16, 2.15),
      V(2.12, 0.38, 1.12),
      V(-1.61, 0.12, 2.07),
      V(2.83, 0.46, 0.22),
      V(-2.69, 0.13, 1.57),
      V(-1.05, 0.14, 2.21),
      V(1.49, 0.42, 0.06),
      V(2, 0.57, -0.64),
      V(2.95, 0.4, 1.74),
      V(2.93, 0.73, -0.88),
      V(-2.61, 0.65, -0.97),
      V(-1.78, 0.72, -1),
      V(-3.12, 0.36, 0.59),
      V(2.12, 0.11, 2.36),
    ][i]
    const rot = new T.Euler(
      [0, 1, 3, 5, 6, 14].includes(i) ? -1.19 : -0.16,
      i % 2 ? -0.29 : 0.16,
      i === 2 ? -0.12 : 0,
    )
    p.node.position.copy(home)
    p.node.rotation.copy(rot)
    const shade = shadow(home.x, home.z, p.w * 1.67, max(0.72, p.d * 2))
    return {
      ...p,
      home,
      rot,
      b,
      shade,
      stored: i > 4 && i !== 10,
      loose: false,
    }
  })
  type Part = (typeof parts)[number]
  const bag = V(-2.06, 1.19, 0.12),
    held = V(-0.75, 1.96, 1.43)
  function store(p: Part) {
    if (p.b.world) world.removeBody(p.b)
    p.node.position.copy(bag)
    p.stored = true
    p.loose = false
    p.node.visible = false
    p.shade.visible = false
  }
  parts.filter((p) => p.stored).forEach(store)
  for (const [i, x] of [
    [3, -2.31],
    [4, -1.84],
  ]) {
    const extra = parts[i].node.clone()
    extra.position.set(x, 1.81, -0.16)
    extra.rotation.set(-0.13, 0, i === 3 ? 1.94 : -0.37)
    m.sack.parent!.add(extra)
  }
  let t = 0,
    level = 0,
    last = -20,
    start = 0,
    state = "SEARCHING_IN_BAG",
    special = "",
    selected: Part | undefined,
    drag: Part | undefined
  let current = parts[0],
    from = V(),
    cycle = 0,
    turn = 0,
    shake = 0,
    paused = false,
    visible = true,
    frame = 0,
    prior = 0,
    quality = 1
  const mouse = new T.Vector2(),
    ray = new T.Raycaster(),
    events = new AbortController(),
    opts = { signal: events.signal }
  function choose() {
    const pool = parts.filter((p) => p.stored)
    return (
      pool[Math.floor(Math.random() * pool.length)] ||
      parts[turn++ % parts.length]
    )
  }
  current = choose()
  function release(p: Part) {
    const { b, node } = p
    if (b.world) world.removeBody(b)
    b.position.set(node.position.x, node.position.y, node.position.z)
    b.quaternion.copy(
      new C.Quaternion(
        node.quaternion.x,
        node.quaternion.y,
        node.quaternion.z,
        node.quaternion.w,
      ),
    )
    b.velocity.set(
      (Math.random() - 0.5) * 9,
      3.3 + Math.random() * 3,
      1 + Math.random() * 4,
    )
    b.angularVelocity.set(
      Math.random() * 7,
      5 * Math.random(),
      -6 + Math.random() * 12,
    )
    b.wakeUp()
    world.addBody(b)
    p.loose = true
    p.stored = false
    shake = 0.115
    tone(250, 0.18, 0.055, 67, "triangle")
  }
  function take(p: Part) {
    if (p.b.world) world.removeBody(p.b)
    p.loose = true
    p.stored = false
    p.node.visible = true
    p.shade.visible = true
    from.copy(p.node.position)
  }
  const up = V(0, 1, 0)
  function arm(a: (typeof m.arms)[number], goal: T.Vector3, dt: number) {
    a.target.lerp(goal, 1 - Math.exp(-dt * 16))
    const base = V(0.74 * a.s, 1.967, 0).applyMatrix4(m.body.matrixWorld)
    const dir = a.target.clone().sub(base),
      len = dir.length()
    dir.normalize()
    const normal = V(a.s, -1, -0.64)
    normal.addScaledVector(dir, -normal.dot(dir)).normalize()
    const joint = base
      .clone()
      .lerp(a.target, 0.5)
      .addScaledVector(normal, Math.sqrt(max(0.045, 0.72 - (len * len) / 4)))
    function bone(o: T.Group, x: T.Vector3, y: T.Vector3) {
      const v = y.clone().sub(x)
      o.position.copy(x)
      o.scale.y = v.length()
      o.quaternion.setFromUnitVectors(up, v.normalize())
    }
    bone(a.upper, base, joint)
    bone(a.lower, joint, a.target)
    a.hand.position.copy(a.target)
  }
  function mark(next: string) {
    state = next
    canvas.dataset.state = next
    canvas.dataset.anger = String(level)
  }
  function tick(dt: number) {
    t += dt
    const age = t - last,
      breathe = sin(2.24 * t),
      anger = level && age < 6 ? min(1, level * 0.215) : 0
    let left = V(-1.09, 1.07, 0.875),
      right = V(1.09, 1.07, 0.875),
      lean = 0,
      look = mouse.x * 0.18,
      nod = -mouse.y * 0.1,
      lift = 0,
      hat = 0,
      adjust = 0,
      point = 0,
      stomp = 0,
      huff = 0
    const hands = (p: Part) => {
      const v = p.node.position
      left = v.clone().add(V(-p.w * 0.39, -0.07, 0.07))
      right = v.clone().add(V(p.w * 0.39, -0.07, 0.07))
      if (v.x < -1.21) {
        left = v.clone()
        right = V(-0.52, 1.34, 0.91)
      }
      if (v.x > 1.21) {
        right = v.clone()
        left = V(0.51, 1.23, 0.94)
      }
    }
    const move = (
      p: Part,
      a: T.Vector3,
      b: T.Vector3,
      u: number,
      arc = 0.32,
    ) => {
      const k = smooth(u)
      p.node.position.lerpVectors(a, b, k)
      p.node.position.y += arc * sin(PI * k)
      p.node.rotation.set(-0.11, 0.32 * sin(4 * t), 0.09 * sin(2 * t))
      hands(p)
    }
    if (level === 0) {
      const u = t - start,
        p = current,
        heavy = p.w * p.h > 0.78
      if (u < 1.56) {
        mark("SEARCHING_IN_BAG")
        lean = 0.33 * smooth(u * 3)
        look = -0.59
        nod = 0.48
        left.set(-2.06 + 0.21 * sin(12 * t), 1.32 + 0.16 * sin(t * 11), 0.14)
        right.set(-0.56, 1.44, 0.88)
        if (Math.floor(u * 6) !== Math.floor((u - dt) * 6))
          tone(92 + Math.random() * 112, 0.13, 0.018, 64, "triangle")
      } else if (u < 3) {
        mark("PULLING_OUT_COMPONENT")
        if (p.stored) {
          take(p)
          tone(610, 0.25)
        }
        const k = (u - 1.56) / 1.44
        lean = 0.34 * (1 - k)
        nod = 0.36
        look = -0.43
        move(p, bag, held, k, 1.01)
        if (heavy) {
          p.node.position.y += 0.066 * sin(k * 27)
          nod += 0.102 * sin(k * 27)
          hands(p)
        }
      } else if (u < 5.34) {
        mark("INSPECTING_COMPONENT")
        const k = u - 3
        p.node.position.copy(held)
        p.node.position.y += 0.109 * sin(k * 3)
        p.node.rotation.y = 0.79 * sin(k * 3)
        p.node.rotation.z = 0.12 * cos(k * 3)
        nod = 0.54
        look = -0.32
        hands(p)
        adjust = sin(PI * smooth((k - 1.17) / 1.12))
        if (heavy) right.lerp(V(0.38, 3.65, 1.06), adjust)
      } else if (u < 6.93) {
        mark("PLACING_COMPONENT")
        move(p, held, p.home, (u - 5.34) / 1.59, 0.45)
        lean = -p.home.x * 0.115
        look = -lean * 1.5
        nod = 0.55
        p.node.quaternion.slerp(
          new T.Quaternion().setFromEuler(p.rot),
          smooth((u - 6) / 0.93),
        )
      } else {
        mark("ORGANIZING_COMPONENTS")
        if (u - dt < 6.93) tone(185, 0.14, 0.04, 53)
        p.node.position.copy(p.home)
        p.node.rotation.copy(p.rot)
        p.loose = false
        nod = 0.36
        lean = 0.07 * sin(t * 3)
        if (cycle % 3 === 2) {
          huff = sin(PI * smooth((u - 7) / 2))
          right.lerp(V(1.69, 3.24, 0.25), huff)
          left.lerp(V(-1.69, 3.24, 0.25), huff)
          nod -= 0.68 * huff
        }
        if (u > (cycle % 3 === 2 ? 9.3 : 7.64)) {
          cycle++
          start = t
          current = choose()
          if (!current.stored) {
            take(current)
            from.copy(current.home)
            mark("CLEANING_UP")
            level = 1
            last = t - 9
            start = t
            selected = current
            special = "repack"
          }
        }
      }
    } else if (age < 6 || drag) {
      const k = sin(PI * smooth(age / 1.58))
      mark(
        ["", "CURIOUS", "ANNOYED", "FRUSTRATED", "ANGRY", "CHAOS_MODE"][
          min(5, level)
        ],
      )
      if (level === 2) adjust = k
      if (level === 3) {
        look += 0.36 * sin(13 * age) * k
        if (age < 1) {
          left.set(0.54, 1.57, 1.13)
          right.set(-0.52, 1.41, 1.16)
        } else {
          point = 1
          right.set(0.51, 1.92, 1.83)
        }
      }
      if (level === 4) {
        stomp = max(0, sin(min(PI * 4, age * 10)))
        huff = 0.42
        left.x = -1.43
        right.x = 1.43
      }
      if (
        anger > 0.7 &&
        age < 2 &&
        Math.floor(age * 6) !== Math.floor((age - dt) * 6)
      )
        tone(113 + 29 * sin(t * 24), 0.195, 0.041, 72, "triangle")
      if (level >= 5) {
        lift = 0.54 * smooth(age * 4)
        lean = 0.105 * sin(10 * t)
        huff = 0.86
        const speed = max(0.43, 1.08 - 0.1 * (level - 5))
        if (!selected && !drag) {
          const pool = parts.filter((p) => !p.stored && !p.loose)
          selected =
            pool[Math.floor(Math.random() * pool.length)] ||
            parts
              .filter((p) => p.loose)
              .sort((a, b) => a.node.position.y - b.node.position.y)[0] ||
            choose()
          take(selected)
          start = t
        }
        if (selected && !drag) {
          const p = selected,
            k = (t - start) / speed
          const side = from.x < 0 ? -1 : 1
          move(p, from, V(side * 1.17, 2.88, 1.42), k, 0.16)
          lean = -side * 0.31 * (1 - k)
          if (k >= 1) {
            release(p)
            selected = undefined
          }
        }
      }
      if (age < 1.58) {
        if (special === "hat") hat = k
        if (special === "goggles") adjust = k
        if (special === "beard") {
          right.lerp(V(0.28, 2.32, 1.15), k)
          nod = -0.22 * k
        }
        if (special === "sack") {
          left.lerp(V(-2.48, 1.26, 0.68), k)
          right.lerp(V(-1.46, 1.18, 0.82), k)
          lean = 0.41 * k
          look = -0.41 * k
        }
        if (selected && level < 5 && !drag) {
          move(
            selected,
            from,
            selected.name === "gpu" ? V(0, 1.86, 2.36) : held,
            min(1, age * 2),
          )
          look = -0.22
          nod = 0.32
        }
      } else if (selected && level < 5 && !drag) {
        move(
          selected,
          selected.name === "gpu" ? V(0, 1.86, 2.36) : held,
          selected.home,
          (age - 1.58) / 1.12,
        )
        if (age > 2.7) {
          selected.loose = false
          selected.node.rotation.copy(selected.rot)
          selected = undefined
        }
      }
      if (drag) {
        hands(drag)
        look = drag.node.position.x * 0.22
        lean = -look * 0.56
        nod = 0.33
      }
    } else if (age < 8.67) {
      if (state !== "COOLING_DOWN") {
        tone(168, 0.83, 0.06, 62, "triangle")
        selected = undefined
        start = t
      }
      mark("COOLING_DOWN")
      const u = age - 6
      lift = level >= 5 ? 0.54 * (1 - smooth(u / 2)) : 0
      huff = sin(u * 1.2)
      look = 0.36 * sin(u * 3)
      right.set(0.95, 1.28, 0.47)
      left.set(-0.95, 1.28, 0.47)
      right.lerp(
        V(1.09, 3.46 + 0.112 * sin(t * 16), 0.45),
        sin(PI * smooth((u - 1) / 1.6)),
      )
    } else {
      const pending = parts.find((p) => p.loose)
      if (pending) {
        if (state !== "CLEANING_UP" || selected !== pending) {
          start = t
          selected = pending
          take(pending)
        }
        mark("CLEANING_UP")
        const display = parts.indexOf(pending) < 5 && special !== "repack"
        const k = (t - start) / 1.28
        lean = -from.x * 0.115 * (1 - k) + 0.32 * k
        nod = 0.51
        look = -lean
        if (k < 0.24) {
          hands(pending)
        } else
          move(
            pending,
            from,
            display ? pending.home : bag,
            (k - 0.24) / 0.76,
            1.48,
          )
        if (k >= 1) {
          if (display) {
            pending.node.rotation.copy(pending.rot)
            pending.loose = false
          } else store(pending)
          selected = undefined
          start = t
          tone(196, 0.16, 0.03, 86)
        }
      } else {
        if (state !== "RETURN_TO_IDLE") start = t
        mark("RETURN_TO_IDLE")
        adjust = sin(PI * smooth(t - start))
        if (t - start >= 1.05) {
          level = 0
          current = choose()
          start = t
          special = ""
        }
      }
    }

    if (adjust > 0) right.lerp(V(0.81, 3.27, 1.23), adjust)
    const ease = 1 - Math.exp(-dt * 9)
    lean *= 0.78
    m.body.rotation.z += (lean - m.body.rotation.z) * ease
    m.body.position.y +=
      (lift + 0.027 * breathe - 0.08 * stomp - m.body.position.y) * ease
    m.body.updateMatrixWorld()
    m.head.rotation.y += (look - m.head.rotation.y) * ease
    m.head.rotation.x += (nod - m.head.rotation.x) * ease
    m.head.rotation.z = -0.42 * m.body.rotation.z + 0.044 * sin(2 * t)
    m.hat.rotation.z = 0.053 * sin(3.1 * t) - 0.22 * hat - 0.18 * lean
    m.hat.position.y = 0.61 - 0.65 * hat
    m.pom.position.y = 0.43 + 0.073 * sin(5 * t) + 0.15 * lean
    m.belly.scale.y = 1 + 0.026 * breathe + 0.041 * huff
    m.beard.rotation.x = 0.04 * sin(4 * t) + 0.092 * lean
    m.glasses.position.y = 0.115 + 0.083 * adjust
    m.skin.color.setHex(0xf69365).lerp(new T.Color(0xff3727), anger * 0.74)
    for (const { eye, pupil, brow, lens, s } of m.eyes) {
      eye.scale.y = max(
        0.04,
        1 -
          12 * max(0, 0.081 - Math.abs((t % 3.58) - 1.72)) -
          0.23 * anger -
          0.68 * huff,
      )
      pupil.position.set(0.074 * mouse.x, 0.062 * mouse.y - 0.049 * nod, 0)
      brow.rotation.z = s * (anger * 0.55 + 0.07 * sin(t * 3))
      brow.position.y =
        0.425 -
        0.098 * anger +
        (level === 1 && s === 1 ? 0.147 : 0) +
        adjust * 0.041
      lens.material.color.setHex(0x48ccfa).lerp(new T.Color(0xff1306), anger)
      lens.material.opacity = 0.17 + 0.16 * anger
    }
    m.stache.forEach(
      (o, i) =>
        (o.rotation.z = (i ? 1 : -1) * (0.044 * breathe + 0.14 * anger)),
    )
    m.mouth.position.z = 1.063
    m.mouth.scale.y = 0.061 + 0.138 * huff + 0.049 * anger * sin(t * 14)
    m.legs.forEach((o, i) => {
      o.position.y = 0.37 + (i ? 0.39 * stomp : 0)
      o.rotation.y = (i ? 1 : -1) * 0.33
      o.position.z = 0.72 - 0.46 * lift
    })
    arm(m.arms[0], left, dt)
    arm(m.arms[1], right, dt)
    m.arms[1].finger.scale.z = 0.08 + point * 0.32
    m.arms.forEach((a) => a.hand.scale.setScalar(1 + anger * 0.12))
    steam.forEach((o, i) => {
      const f = (t * 1.4 + i * 0.19) % 1
      o.visible = anger > 0.8
      o.position.set(
        (i % 2 ? 1 : -1) * (1.06 + 0.52 * f),
        3.37 + f + lift,
        0.06,
      )
      o.scale.setScalar(0.19 + 0.34 * f)
      o.material.opacity = (1 - f) * 0.76
    })
    world.step(1 / 90, dt, 20)
    for (const p of parts) {
      if (p.b.world) {
        const b = p.b
        p.node.position.copy(b.position)
        p.node.quaternion.copy(b.quaternion)
        if (
          b.position.y < -0.16 ||
          Math.abs(b.position.x) > 4 ||
          Math.abs(b.position.z) > 4
        ) {
          b.position.set(1.86, 1.2, 1.28)
          b.velocity.setZero()
        }
      }
      if (!p.stored) {
        p.shade.position.set(p.node.position.x, 0.001, p.node.position.z)
        p.shade.material.opacity = 0.4 / (1 + 2 * p.node.position.y)
      }
    }
    if (special === "keyboard" && age < 2)
      for (const o of parts[0].rgb.children) {
        if (o instanceof T.Mesh) {
          if (!o.userData.unique) {
            o.material = o.material.clone()
            o.userData.unique = true
          }
          o.material.emissive.setHSL(
            (t * 2 + o.id * 0.18) % 1,
            1,
            0.43 * (1 - age / 2),
          )
        }
      }
    shake *= Math.exp(-dt * 13)
    camera.position.x = shake * sin(83 * t)
  }
  const size = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(min(devicePixelRatio, quality * 1.6))
    renderer.setSize(w, h, false)
    const half = max(3.13, (3.7 * h) / w)
    camera.top = half
    camera.bottom = -half
    camera.right = (half * w) / h
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
  const ro = new ResizeObserver(size)
  ro.observe(canvas)
  function loop(now: number) {
    frame = 0
    if (!visible || document.hidden) return
    const dt = prior ? min(0.2, (now - prior) / 1000) : 0.017
    prior = now
    if (!paused) {
      tick(dt)
      if (t > 2 && dt > 0.049 && quality > 0.55) {
        quality -= 0.16
        size()
      }
    }
    renderer.render(scene, camera)
    if (!paused) frame = requestAnimationFrame(loop)
  }
  function wake() {
    prior = 0
    if (!frame) frame = requestAnimationFrame(loop)
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) wake()
  })
  observer.observe(canvas)
  document.addEventListener("visibilitychange", wake, opts)
  function coords(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect()
    mouse.set(
      T.MathUtils.clamp(((e.clientX - rect.left) * 2) / rect.width - 1, -1, 1),
      T.MathUtils.clamp(1 - ((e.clientY - rect.top) * 2) / rect.height, -1, 1),
    )
  }
  function hit(e: PointerEvent) {
    coords(e)
    ray.setFromCamera(mouse, camera)
    for (const { object } of ray.intersectObjects(scene.children, true)) {
      if (
        !(object instanceof T.Mesh) ||
        object.material instanceof T.MeshBasicMaterial
      )
        continue
      let o: T.Object3D | null = object,
        name = "",
        ok = true
      while (o) {
        if (!name && o.name) name = o.name
        if (!o.visible) ok = false
        o = o.parent
      }
      if (ok) return name || "coat"
    }
    return ""
  }
  function react(name: string) {
    if (!name) return
    used()
    if (level === 0 && !current.stored && state !== "ORGANIZING_COMPONENTS")
      current.loose = true
    level = min(10, level + 1)
    last = start = t
    special = name
    canvas.dataset.action = name
    for (const o of parts[0].rgb.children)
      if (o instanceof T.Mesh) o.material.emissive.set(0)
    selected = undefined
    const p = parts.find((p) => p.name === name)
    if (p && ["mouse", "gpu"].includes(name)) {
      selected = p
      take(p)
    }
    tone(
      name === "keyboard" ? 1470 : 174 - level * 7,
      name === "keyboard" ? 0.074 : 0.35,
      0.064,
      level > 2 ? 66 : 232,
      "triangle",
    )
    if (paused) {
      tick(0.05)
      renderer.render(scene, camera)
    }
  }
  let down: PointerEvent | undefined,
    focus = ""
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (!e.isPrimary) return
      focus = hit(e)
      down = e
      canvas.setPointerCapture(e.pointerId)
    },
    opts,
  )
  canvas.closest(".workshop")!.addEventListener(
    "pointermove",
    (event) => {
      const e = event as PointerEvent
      coords(e)
      if (!down || !focus || down.pointerId !== e.pointerId) return
      if (
        !drag &&
        Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) > 7
      ) {
        const p = parts.find((p) => p.name === focus)
        if (p) {
          react(focus)
          drag = p
          selected = undefined
          take(p)
        }
      }
      if (drag) {
        drag.node.position.set(
          T.MathUtils.clamp(mouse.x * camera.right, -2.88, 2.88),
          T.MathUtils.clamp(2.69 + mouse.y * camera.top, 0.35, 3.61),
          1.97,
        )
        if (paused) renderer.render(scene, camera)
      }
    },
    opts,
  )
  function finish(e: PointerEvent) {
    if (!down || down.pointerId !== e.pointerId) return
    if (drag) {
      last = t
      selected = drag
      from.copy(drag.node.position)
      start = t
      drag = undefined
    } else if (e.type === "pointerup") react(focus)
    down = undefined
  }
  canvas.addEventListener("pointerup", finish, opts)
  canvas.addEventListener("pointercancel", finish, opts)
  canvas.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault()
        react("coat")
      }
    },
    opts,
  )
  tick(0.09)
  size()
  wake()
  return {
    audio,
    pause(value: boolean) {
      paused = value
      wake()
    },
    dispose() {
      cancelAnimationFrame(frame)
      events.abort()
      observer.disconnect()
      ro.disconnect()
      void audioCtx?.close()
      scene.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Sprite) {
          o.geometry.dispose()
          o.material.dispose()
        }
      })
      m.weave.dispose()
      mist.dispose()
      target.dispose()
      texture.dispose()
      renderer.dispose()
    },
  }
}
