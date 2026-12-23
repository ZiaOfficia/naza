import * as T from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
const { sin, cos, PI } = Math
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export function model(scene: T.Scene) {
  const red = 0xcb0826,
    white = 0xfff4de,
    shoe = 0x171829,
    gold = 0xffaf29,
    skin = 0xf69365,
    teal = 0x087879,
    ink = 0x10152a
  const grain = new Uint8Array(128 * 128)
  for (let i = 0; i < grain.length; i++) grain[i] = Math.random() * 255
  const weave = new T.DataTexture(grain, 128, 128, T.RedFormat)
  weave.wrapS = weave.wrapT = T.RepeatWrapping
  weave.repeat.set(5, 4)
  weave.needsUpdate = true
  const mats = new Map<number, T.MeshStandardMaterial>()
  function mat(c: number) {
    let m = mats.get(c)
    if (!m) {
      m = new T.MeshStandardMaterial({
        color: c,
        roughness: c === gold ? 0.21 : c === shoe ? 0.34 : 0.69,
        metalness: c === gold ? 0.72 : 0.04,
      })
      if (c === red || c === white || c === 0xb20828) {
        m.bumpMap = weave
        m.bumpScale = c === white ? 0.027 : 0.014
      }
      mats.set(c, m)
    }
    return m
  }
  type Obj = T.Object3D
  const group = (p: Obj, x = 0, y = 0, z = 0) => {
    const g = new T.Group()
    p.add(g)
    g.position.set(x, y, z)
    return g
  }
  function mesh(
    p: Obj,
    geo: T.BufferGeometry,
    c: number,
    x: number,
    y: number,
    z: number,
  ) {
    const o = new T.Mesh(geo, mat(c))
    o.position.set(x, y, z)
    p.add(o)
    return o
  }
  const ball = (
    p: Obj,
    c: number,
    x: number,
    y: number,
    z: number,
    a: number,
    b = a,
    d = a,
    n = 24,
  ) => {
    const o = mesh(
      p,
      new T.SphereGeometry(1, n, Math.ceil(n * 0.68)),
      c,
      x,
      y,
      z,
    )
    o.scale.set(a, b, d)
    return o
  }
  const box = (
    p: Obj,
    c: number,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    d: number,
    r = 0.04,
  ) => mesh(p, new RoundedBoxGeometry(a, b, d, r > 0.06 ? 4 : 1, r), c, x, y, z)
  const line = (p: Obj, c: number, r: number, ...v: T.Vector3[]) =>
    mesh(
      p,
      new T.TubeGeometry(new T.CatmullRomCurve3(v), 26, r, 10),
      c,
      0,
      0,
      0,
    )
  function pack(p: Obj) {
    const by = new Map<T.Material, T.BufferGeometry[]>()
    for (const item of [...p.children])
      if (item instanceof T.Mesh) {
        item.updateMatrix()
        const g = item.geometry.index
          ? item.geometry.toNonIndexed()
          : item.geometry
        g.applyMatrix4(item.matrix)
        const a = by.get(item.material) || []
        a.push(g)
        by.set(item.material, a)
        p.remove(item)
        if (g !== item.geometry) item.geometry.dispose()
      }
    by.forEach((a, m) => {
      const o = new T.Mesh(mergeGeometries(a), m)
      p.add(o)
      a.forEach((g) => g.dispose())
    })
  }
  function fluff(p: Obj, x: number, y: number, z: number, r: number, n = 14) {
    ball(p, white, x, y, z, r, r, r, 14)
    for (let i = 0; i < n; i++) {
      const h = (i * 2) / n - 1,
        k = Math.sqrt(1 - h * h),
        t = i * 2.4
      ball(
        p,
        white,
        x + 0.81 * r * k * cos(t),
        y + 0.81 * r * h,
        z + 0.81 * r * k * sin(t),
        r * (0.24 + 0.11 * cos(i)),
        r * 0.32,
        r * 0.3,
        8,
      )
    }
  }
  const body = group(scene, 0, 0, 0),
    belly = group(body, 0, 1.39)
  ball(belly, red, 0, 0, 0, 1.02, 1.11, 0.86, 44)
  for (let i = 0; i < 36; i++)
    fluff(
      belly,
      0.94 * cos((i * PI) / 18),
      -0.56,
      0.75 * sin((i * PI) / 18),
      0.12,
      5,
    )
  ball(belly, shoe, 0, -0.22, 0, 1.045, 0.29, 0.89, 40)
  box(belly, gold, 0, -0.21, 0.898, 0.53, 0.36, 0.1, 0.06)
  box(belly, ink, 0, -0.21, 0.956, 0.35, 0.2, 0.04)
  for (const x of [-0.43, 0.43]) ball(belly, gold, x, 0.26, 0.78, 0.075)
  pack(belly)
  const legs = [-1, 1].map((s) => {
    const leg = group(scene, s * 0.67, 0.37, 0.72)
    ball(leg, red, 0, 0.32, -0.27, 0.42, 0.49, 0.47)
    box(leg, shoe, 0, 0, 0.15, 0.77, 0.65, 1.08, 0.28)
    box(leg, ink, 0, -0.24, 0.18, 0.82, 0.2, 1.13, 0.09)
    box(leg, gold, 0, 0.19, 0.55, 0.38, 0.14, 0.1)
    for (let i = 0; i < 14; i++)
      fluff(leg, 0.32 * cos(i * 0.45), 0.36, 0.3 * sin(i * 0.45), 0.103, 4)
    pack(leg)
    return leg
  })
  const head = group(body, 0, 3.04, 0.09)
  ball(head, skin, 0, 0, 0, 1.02, 0.98, 0.86, 44)
  const cheeks: T.Mesh[] = []
  for (const s of [-1, 1]) {
    ball(head, skin, s * 0.98, -0.07, 0, 0.19, 0.28, 0.16)
    ball(head, 0xe1644b, s * 1.056, -0.06, 0.103, 0.085, 0.17, 0.06)
    for (let i = 0; i < 6; i++)
      fluff(head, s * 0.89, 0.32 - i * 0.138, 0.16, 0.196)
    cheeks.push(ball(head, 0xf66756, s * 0.54, -0.22, 0.63, 0.33, 0.24, 0.18))
  }
  const beard = group(head, 0, -0.28, 0.26)
  ball(beard, white, 0, -0.28, 0.1, 0.93, 0.78, 0.51)
  for (let i = -6; i <= 6; i++) {
    const k = i / 6
    for (let j = 0; j < 3; j++) {
      const x = k * (0.86 - j * 0.11),
        y = 0.03 - j * 0.24 - (1 - k * k) * (0.24 + j * 0.103)
      fluff(
        beard,
        x,
        y,
        0.591 - k * k * 0.254 + j * 0.033 - (j === 0 ? 0.13 : 0),
        0.19 + 0.038 * cos(i * 5 + j),
        13,
      )
    }
  }
  pack(beard)
  const mouth = ball(head, 0x4b1321, 0, -0.56, 1, 0.15, 0.09, 0.052)
  const stache = [-1, 1].map((s) => {
    const m = group(head, 0, -0.305, 0.985)
    for (let i = 0; i < 10; i++) {
      let u = i / 10
      ball(
        m,
        white,
        s * (0.18 + u * 0.49),
        -0.086 - 0.08 * sin(u * PI) + u * u * 0.095,
        0.05,
        0.21 - u * 0.126,
        0.153 - u * u * 0.104,
        0.14 - u * 0.07,
        16,
      )
    }
    pack(m)
    return m
  })
  const glasses = group(head, 0, 0.115, 0.78)
  box(glasses, shoe, 0, 0, -0.084, 1.99, 0.23, 0.21)
  const eyes = [-1, 1].map((s) => {
    const x = 0.438 * s
    ball(glasses, ink, x, 0, 0, 0.503, 0.431, 0.23)
    ball(glasses, gold, x, 0, 0.07, 0.474, 0.401, 0.217)
    ball(glasses, 0x093552, x, 0, 0.122, 0.43, 0.358, 0.2)
    const eye = group(glasses, x, 0.01, 0.292)
    ball(eye, 0xfffbef, 0, 0, 0, 0.239, 0.242, 0.07)
    const pupil = group(eye)
    ball(pupil, 0x643222, 0, 0, 0.055, 0.136, 0.166, 0.049)
    ball(pupil, ink, 0, 0, 0.081, 0.106, 0.133, 0.04)
    ball(pupil, 0xffffff, -0.045, 0.064, 0.12, 0.039)
    const lens = ball(glasses, 0x48d9fa, x, 0, 0.24, 0.402, 0.332, 0.21)
    lens.material = new T.MeshPhysicalMaterial({
      color: 0x48ccfa,
      transparent: true,
      opacity: 0.19,
      roughness: 0.085,
      metalness: 0.5,
      clearcoat: 1,
      depthWrite: false,
    })
    line(
      glasses,
      0xbafaff,
      0.019,
      V(x - 0.28, 0.122, 0.37),
      V(x - 0.2, 0.214, 0.39),
      V(x - 0.08, 0.252, 0.38),
    )
    const brow = group(head, x, 0.434, 1.095)
    line(brow, white, 0.074, V(-0.29, 0, 0), V(0, 0.043, 0.035), V(0.29, 0, 0))
    ball(brow, white, 0, 0.02, 0, 0.31, 0.092, 0.072)
    pack(brow)
    return { eye, pupil, brow, lens, s }
  })
  ball(head, 0xff8054, 0, -0.202, 1.18, 0.245, 0.182, 0.18)
  const hat = group(head, 0, 0.61, 0)
  const profile = [
    [0, 1],
    [0.22, 0.95],
    [0.5, 0.78],
    [0.76, 0.54],
    [1, 0.35],
    [1.27, 0.21],
    [1.49, 0.06],
  ]
  const fabric = new T.LatheGeometry(
    profile.map(([y, r]) => new T.Vector2(r, y)),
    48,
  )
  const pos = fabric.attributes.position
  for (let i = 0; i < pos.count; i++) {
    let y = pos.getY(i),
      x = pos.getX(i)
    pos.setXYZ(
      i,
      x + 0.57 * y * y,
      y * 1.38 - 0.47 * y * y * y + 0.12 * x,
      pos.getZ(i) * 0.87,
    )
  }
  fabric.computeVertexNormals()
  mesh(hat, fabric, red, 0, 0, 0)
  for (let i = 0; i < 34; i++) {
    let a = (i * PI) / 17
    fluff(hat, 0.955 * cos(a), 0.12 + 0.104 * cos(a), 0.81 * sin(a), 0.187, 12)
  }
  pack(hat)
  const pom = group(hat, 1.24, 0.43, 0)
  fluff(pom, 0, 0, 0, 0.285, 60)
  pack(pom)
  pack(head)
  const arms = [-1, 1].map((s) => {
    const upper = group(scene),
      lower = group(scene),
      hand = group(scene)
    for (const segment of [upper, lower]) {
      ball(segment, red, 0, 0.5, 0, 0.265, 0.677, 0.265)
      pack(segment)
    }
    ball(hand, shoe, 0, 0, 0, 0.26, 0.255, 0.225)
    for (let i = -1; i < 3; i++)
      ball(hand, shoe, (i - 0.5) * 0.098, -0.108, 0.098, 0.089, 0.167, 0.107)
    ball(hand, shoe, -s * 0.188, 0.031, 0.126, 0.116, 0.164, 0.097)
    for (let i = 0; i < 12; i++)
      fluff(
        lower,
        0.211 * cos((i * PI) / 6),
        0.85,
        0.211 * sin((i * PI) / 6),
        0.101,
        5,
      )
    pack(hand)
    const finger = ball(hand, shoe, 0, 0, 0.16, 0.083, 0.089, 0.082)
    return { s, upper, lower, hand, finger, target: V(s * 1.12, 1, 0.83) }
  })
  const sack = group(scene, -2.08, 0, -0.04)
  const bag = mesh(
    sack,
    new T.LatheGeometry(
      [
        [0, 0.035],
        [0.59, 0.04],
        [0.85, 0.19],
        [0.944, 0.67],
        [0.81, 1.17],
        [0.595, 1.43],
        [0.76, 1.69],
        [0.63, 1.68],
        [0.54, 1.36],
        [0.36, 0.82],
        [0, 0.8],
      ].map(([x, y]) => new T.Vector2(x, y)),
      52,
    ),
    0xb20828,
    0,
    0,
    0,
  )
  const bp = bag.geometry.attributes.position
  for (let i = 0; i < bp.count; i++) {
    const a = Math.atan2(bp.getX(i), bp.getZ(i)),
      k = 1 + 0.064 * sin(9 * a)
    bp.setXYZ(
      i,
      k * bp.getX(i),
      bp.getY(i) * (1 + 0.03 * cos(a * 7)),
      k * bp.getZ(i),
    )
  }
  bag.geometry.computeVertexNormals()
  for (let i = 0; i < 35; i++) {
    const a = (i * PI) / 17.5
    fluff(
      sack,
      0.714 * cos(a),
      1.69 + 0.052 * sin(7 * a),
      0.714 * sin(a),
      0.083,
      3,
    )
  }
  mesh(
    sack,
    new T.TorusGeometry(0.633, 0.054, 10, 48),
    gold,
    0,
    1.423,
    0,
  ).rotation.x = PI / 2
  for (const s of [-1, 1]) {
    line(
      sack,
      gold,
      0.039,
      V(0, 1.42, 0.65),
      V(s * 0.38, 1.54, 0.64),
      V(s * 0.32, 1.28, 0.73),
      V(0, 1.42, 0.65),
      V(s * 0.235, 0.85, 0.956),
    )
    ball(sack, gold, s * 0.235, 0.85, 0.956, 0.098)
  }
  pack(sack)

  const names = [
    "keyboard",
    "mouse",
    "gpu",
    "memory",
    "fan",
    "ssd",
    "processor",
    "headphones",
    "laptop",
    "power",
    "cabinet",
    "monitor",
    "motherboard",
    "charger",
    "cable",
  ]
  function part(name: string, i: number) {
    const node = group(scene)
    const [w, h, d] = [
      [1.55, 0.52, 0.14],
      [0.34, 0.53, 0.28],
      [1.37, 0.57, 0.26],
      [1, 0.28, 0.09],
      [0.69, 0.69, 0.2],
      [0.73, 0.39, 0.11],
      [0.43, 0.43, 0.09],
      [0.83, 0.74, 0.31],
      [1.44, 1, 0.78],
      [0.74, 0.69, 0.63],
      [0.88, 1.36, 0.78],
      [1.57, 1.17, 0.43],
      [1, 1.21, 0.13],
      [0.47, 0.54, 0.32],
      [0.62, 0.63, 0.12],
    ][i]
    const rgb = group(node)
    function fan(x: number, y: number, z: number, r: number) {
      ball(node, ink, x, y, z, r, r, 0.039)
      mesh(
        node,
        new T.TorusGeometry(r, 0.022, 6, 32),
        0x3efcfa,
        x,
        y,
        z + 0.037,
      )
      for (let j = 0; j < 9; j++) {
        const a = (j * 2 * PI) / 9
        ball(
          node,
          0x505578,
          x + r * 0.535 * cos(a),
          y + r * 0.535 * sin(a),
          z + 0.04,
          r * 0.41,
          r * 0.144,
          0.014,
          10,
        ).rotation.z = a + 0.4
      }
      ball(node, gold, x, y, z + 0.067, 0.26 * r, 0.26 * r, 0.03)
    }
    function keys(y: number, z: number) {
      for (let a = 0; a < 4; a++)
        for (let b = 0; b < 13; b++)
          box(
            rgb,
            [0xfa4683, 0xffb334, 0x68fcc3, 0x27cfff, 0xb28aff][
              Math.floor(b / 3)
            ],
            (b - 6) * 0.104,
            y + (a - 1.5) * 0.103,
            z,
            0.089,
            0.084,
            0.043,
            0.012,
          )
    }
    function screen(y: number, z: number) {
      box(node, ink, 0, y, z, w, 0.88, 0.093)
      box(node, 0x094ea3, 0, y, z + 0.05, w - 0.106, 0.762, 0.025)
      for (let j = -4; j <= 4; j++)
        box(
          node,
          j < 0 ? 0x45fff4 : 0xff55af,
          j * 0.114,
          y + 0.075 * sin(j),
          z + 0.074,
          0.077,
          0.405 + 0.22 * cos(j),
          0.02,
        ).rotation.z = -0.33
    }
    if (name === "mouse") {
      ball(node, white, 0, 0, 0, 0.17, 0.256, 0.14)
      box(node, ink, 0, 0.132, 0.12, 0.048, 0.111, 0.05)
      box(node, teal, 0, -0.102, 0.128, 0.074, 0.061, 0.02)
    } else if (name === "headphones") {
      mesh(
        node,
        new T.TorusGeometry(0.328, 0.055, 10, 40, PI),
        shoe,
        0,
        -0.01,
        0,
      )
      for (const s of [-1, 1]) {
        box(node, teal, s * 0.33, -0.134, 0, 0.17, 0.39, 0.31, 0.08)
        ball(node, shoe, s * 0.24, -0.134, 0, 0.09, 0.21, 0.16)
      }
    } else if (name === "laptop" || name === "monitor") {
      screen(0.06, -d * 0.38)
      box(
        node,
        shoe,
        0,
        -h / 2 + 0.035,
        0,
        name === "monitor" ? 0.7 : w,
        0.066,
        d,
      )
      if (name === "monitor")
        box(node, shoe, 0, -0.417, -0.14, 0.12, 0.32, 0.09)
      else {
        keys(0, 0.08)
        rgb.rotation.x = -PI / 2
        rgb.position.y = -0.5
      }
    } else if (name === "cable") {
      for (let j = 0; j < 3; j++)
        mesh(
          node,
          new T.TorusGeometry(0.21 + j * 0.032, 0.016, 6, 36),
          shoe,
          0,
          0,
          0,
        )
      box(node, white, 0.237, 0.12, 0, 0.082, 0.17, 0.083)
      box(node, gold, 0.237, 0.238, 0, 0.067, 0.078, 0.053)
    } else {
      box(
        node,
        i === 12 ? teal : i === 6 ? gold : shoe,
        0,
        0,
        0,
        w,
        h,
        d,
        0.034,
      )
      const z = d / 2
      switch (name) {
        case "keyboard":
          keys(0, z)
          break
        case "gpu":
          for (let j = -1; j <= 1; j++) fan(j * 0.434, 0, z, 0.189)
          box(node, gold, -0.15, -0.293, 0, 0.73, 0.085, 0.022)
          break
        case "fan":
        case "power":
          fan(0, 0, z, 0.274)
          break
        case "cabinet":
          for (let j = -1; j <= 1; j++) fan(0.16, j * 0.418, z, 0.181)
          box(node, 0xde2964, -0.27, 0, z, 0.035, 1.21, 0.024)
          break
        case "processor":
          box(node, 0xc6d3df, 0, 0, z, 0.35, 0.35, 0.04)
          break
        case "ssd":
          box(node, white, 0, 0, z, 0.55, 0.25, 0.043)
          box(node, teal, 0, 0.03, z + 0.026, 0.41, 0.074, 0.02)
          break
        case "charger":
          for (const s of [-1, 1])
            box(node, gold, s * 0.11, 0.315, 0, 0.042, 0.13, 0.05)
          break
        case "motherboard":
          box(node, 0xbbc7dd, -0.11, 0.25, z, 0.389, 0.39, 0.1)
          for (let j = 0; j < 4; j++)
            box(node, ink, 0, -0.11 - j * 0.126, z, 0.84, 0.062, 0.091)
          for (let j = 0; j < 3; j++)
            box(node, gold, 0.237 + j * 0.089, 0.27, z, 0.054, 0.51, 0.05)
          break
        default:
          for (let j = 0; j < 8; j++)
            box(node, 0x476594, (j - 3.5) * 0.119, 0, z, 0.1, 0.17, 0.034)
          box(node, gold, 0, -0.13, z, 0.89, 0.042, 0.03)
      }
    }
    pack(node)
    pack(rgb)
    node.name = name
    return { node, rgb, name, w, h, d }
  }
  const parts = names.map(part)
  for (const [o, name] of [
    [head, "face"],
    [hat, "hat"],
    [glasses, "goggles"],
    [beard, "beard"],
    [sack, "sack"],
    [belly, "coat"],
  ] as const)
    o.name = name
  return {
    body,
    belly,
    legs,
    head,
    eyes,
    glasses,
    stache,
    mouth,
    beard,
    hat,
    pom,
    arms,
    sack,
    parts,
    weave,
    skin: mat(skin),
  }
}
