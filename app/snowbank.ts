// The snow surface is a row of heights in CSS pixels. A sweep moves powder
// out of the trough and throws a little of it back into the air.
export function snowbank(canvas: HTMLCanvasElement, paused: boolean) {
  const ctx = canvas.getContext("2d")!,
    host = canvas.parentElement!
  const backdrop = document.createElement("canvas"),
    g = backdrop.getContext("2d")!
  const { sin, cos, random, min, max, PI } = Math
  const heights = new Float32Array(241).fill(13)
  let width = 0,
    height = 0,
    frame = 0,
    prev = 0,
    visible = false,
    base = 0
  const flakes = Array.from({ length: 230 }, () => ({
    x: random(),
    y: random(),
    r: 0.65 + random() * 2.3,
  }))
  const spray: { x: number; y: number; vx: number; vy: number }[] = []
  function scenery() {
    let seed = 126
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    function dot(x: number, y: number, r: number, c: string) {
      g.fillStyle = c
      g.beginPath()
      g.arc(x, y, r, 0, PI * 2)
      g.fill()
    }
    // Frosted pines in two layers around the edges of the workshop.
    for (let layer = 0; layer < 2; layer++) {
      for (let i = 0; i < 36; i++) {
        const x = rand() * width,
          h =
            (0.35 + rand() * 0.65) *
            (layer ? 146 : 213) *
            (width < 600 ? 0.67 : 1)
        const y = base - 12 + layer * 13
        g.globalAlpha = layer ? 0.53 : 0.33
        for (let j = 0; j < 6; j++) {
          const v = y - h + j * h * 0.125,
            r = h * (0.086 + j * 0.022)
          g.fillStyle = layer ? "#5ba4a8" : "#8bc1c9"
          g.beginPath()
          g.moveTo(x, v)
          g.lineTo(x - r, v + h * 0.32)
          g.quadraticCurveTo(x, v + h * 0.255, x + r, v + h * 0.32)
          g.fill()
          g.fillStyle = "#fcffff"
          g.beginPath()
          g.moveTo(x, v)
          g.lineTo(x - r * 0.75, v + h * 0.24)
          g.lineTo(x, v + h * 0.19)
          g.lineTo(x + r * 0.75, v + h * 0.24)
          g.fill()
        }
      }
    }
    g.globalAlpha = 1
    const loops = width < 600 ? 2 : 4
    const line = (x: number) =>
      -5 + 23 * Math.abs(sin((x / width) * loops * PI))
    g.strokeStyle = "#285c58"
    g.lineWidth = 1.6
    g.beginPath()
    for (let x = 0; x <= width; x += 2) g.lineTo(x, line(x))
    g.stroke()
    const count = Math.floor(width / 35)
    for (let i = 0; i < count; i++) {
      const x = ((i + 0.5) * width) / count,
        y = line(x)
      const color = ["#ef2941", "#ffc245", "#119579", "#ff8944"][i % 4]
      g.fillStyle = "#285c58"
      g.fillRect(x - 2, y, 4, 6)
      g.shadowColor = color
      g.shadowBlur = 11
      dot(x, y + 9, 4.6, color)
      g.shadowBlur = 0
      dot(x - 1, y + 7.5, 1.4, "white")
    }
  }
  function paint(dt: number, now: number) {
    ctx.clearRect(0, 0, width, height)
    ctx.drawImage(backdrop, 0, 0, width, height)
    for (const f of flakes.slice(0, min(230, Math.ceil(width * 0.23)))) {
      f.y += (dt * (27 + f.r * 22)) / base
      if (f.y > 1) {
        f.y = 0
        f.x = random()
      }
      const x = f.x * width + 12 * sin(now * 0.001 + f.r * 7),
        y = f.y * base
      ctx.fillStyle = "rgba(255,255,255,.88)"
      ctx.beginPath()
      ctx.arc(x, y, f.r, 0, 2 * PI)
      ctx.fill()
    }
    heights.forEach((h, i) => {
      const limit = 50 + 11 * sin(i * 0.079) + 7 * cos(i * 0.166)
      heights[i] = min(
        limit,
        h + dt * (1.48 + 0.47 * sin(i * 0.12 + now * 0.001)),
      )
    })
    for (let j = 0; j < 2; j++) {
      ctx.beginPath()
      ctx.moveTo(0, base)
      heights.forEach((h, i) => ctx.lineTo((width * i) / 240, base - h + j * 8))
      ctx.lineTo(width, base)
      ctx.closePath()
      const fade = ctx.createLinearGradient(0, base - 60, 0, base)
      fade.addColorStop(0, "#fff")
      fade.addColorStop(1, j ? "#daedfa" : "#a0cced")
      ctx.fillStyle = fade
      ctx.fill()
    }
    for (let i = spray.length - 1; i >= 0; i--) {
      const p = spray[i]
      p.vy += 435 * dt
      p.x += dt * p.vx
      p.y += dt * p.vy
      if (p.y > base) {
        spray.splice(i, 1)
        continue
      }
      ctx.fillStyle = "white"
      ctx.beginPath()
      ctx.arc(p.x, p.y, 2.8, 0, 2 * PI)
      ctx.fill()
    }
  }
  function sweep(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect(),
      x = e.clientX - rect.left,
      y = e.clientY - rect.top
    if (y < base - 80 || y > base || paused) return
    const index = Math.round((x / width) * 240)
    if (y < base - heights[index] - 17) return
    heights.forEach((h, i) => {
      const d = Math.abs(x - (width * i) / 240) / 43
      if (d < 1) heights[i] = min(h, 3 + h * d * d)
    })
    for (let i = 0; i < 10 && spray.length < 120; i++)
      spray.push({
        x,
        y: base - 9,
        vx: (random() - 0.5) * 259,
        vy: -100 - random() * 143,
      })
  }
  function resize() {
    width = host.clientWidth
    height = host.clientHeight
    if (!width || !height) return
    base =
      host.querySelector<HTMLElement>(".snow-play")!.getBoundingClientRect()
        .top -
      host.getBoundingClientRect().top +
      70
    const ratio = min(devicePixelRatio, 1.5)
    for (const c of [canvas, backdrop]) {
      c.width = width * ratio
      c.height = height * ratio
      c.getContext("2d")!.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    scenery()
    paint(0, 0)
  }
  function loop(now: number) {
    frame = requestAnimationFrame(loop)
    if (now - prev < 33) return
    paint(min(0.1, (now - prev) / 1000), now)
    prev = now
  }
  function update() {
    cancelAnimationFrame(frame)
    if (visible && !paused && !document.hidden)
      frame = requestAnimationFrame(loop)
  }
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    update()
  })
  const ro = new ResizeObserver(resize)
  resize()
  ro.observe(host)
  io.observe(host)
  document.addEventListener("visibilitychange", update)
  host.addEventListener("pointerdown", sweep)
  host.addEventListener("pointermove", sweep)
  return () => {
    cancelAnimationFrame(frame)
    ro.disconnect()
    io.disconnect()
    document.removeEventListener("visibilitychange", update)
    host.removeEventListener("pointerdown", sweep)
    host.removeEventListener("pointermove", sweep)
  }
}
