import "./new-year.css"

function Firework({ tone, side }: { tone: string; side: string }) {
  return (
    <svg aria-hidden="true" className={"ny-burst " + side} viewBox="-110 -110 220 220" style={{color:tone}}>
      {Array.from({ length: 40 }, (_, i) => {
        const r = 62 + ((i * 17) % 37)
        return <g key={i} transform={`rotate(${i * 9})`}>
          <path d={`M0 24 Q2 46 0 ${r - 6}`} stroke="currentColor" fill="none"
            strokeWidth={i % 2 ? .55 : 1.55} strokeDasharray="12 3 7 4 2 3 1 2" />
          <circle cy={r} r={i % 3 ? 1 : 1.7} fill="currentColor" />
          <circle cy={15 + i % 7} r=".9" fill="#fff4ca" />
        </g>
      })}
    </svg>
  )
}

export default function NewYear() {
  return (
    <section id="sky" className="ny-scene" aria-labelledby="ny-title">
      <img className="ny-city" src="/lucknow.webp" alt="" fetchPriority="high" />
      <Firework tone="#f5286a" side="ny-left" />
      <Firework tone="#6535e1" side="ny-right" />
      <Firework tone="#f5630f" side="ny-small" />
      <div className="ny-message">
        <p>Lucknow <span aria-hidden="true">✦</span> Naza Market</p>
        <div id="ny-title">New Year is <em>coming</em></div>
        <div className="ny-year" aria-label="2027"><span>2</span><span>0</span><span>2</span><span>7</span></div>
        <div className="ny-invite">
          <strong>What are you waiting for?</strong>
          List your shop on Naza Market from anywhere. All you need to get started is a shop name and a public phone number.
        </div>
        <a href="/contact#add-shop">Add your shop <span aria-hidden="true">→</span></a>
      </div>
    </section>
  )
}
