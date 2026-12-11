// Code-native diagrams keep measurements crisp and Sinhala captions readable at every size.
function TeaPlant({ x = 150, ground = 150 }) {
  return <g><path d={`M${x} ${ground}v-95`} stroke="#31714b" strokeWidth="5" fill="none" />{[0, 1, 2].map(i => <g key={i} transform={`translate(${x} ${ground - 35 - i * 24})`}><path d="M0 0C-30 0-37-18-39-24C-16-25-4-14 0 0" fill="#77a867" /><path d="M0-7C27-9 36-23 36-29C15-29 4-18 0-7" fill="#438654" /></g>)}</g>
}
function Arrow({ x1, y1, x2, y2 }) {
  // Short ticks avoid reusable SVG IDs when many diagrams appear on the same page.
  return <g stroke="#bf8437" strokeWidth="2" fill="none"><path d={`M${x1} ${y1}L${x2} ${y2}`} /><path d={x1 === x2 ? `M${x1 - 5} ${y1}h10M${x2 - 5} ${y2}h10` : `M${x1} ${y1 - 5}v10M${x2} ${y2 - 5}v10`} /></g>
}
export default function FieldDiagram({ type, topic, caption }) {
  if (!type) return null
  if (type === 'inspect') return <figure className="cultivation-diagram cultivation-inspection-image"><img src="/images/tea-cultivation/leaf-inspection-realistic.png" alt="Magnifying glass showing a brown spot and detailed veins on a tea leaf" loading="lazy" decoding="async" /><figcaption>{caption}</figcaption></figure>
  if (type === 'plant' && topic === 'nursery') return <figure className="cultivation-diagram cultivation-seedling-image"><img src="/images/tea-cultivation/seedling-measurement-realistic.png" alt="Tea seedling with a height measurement of approximately 30 cm" loading="lazy" decoding="async" /><figcaption>{caption}</figcaption></figure>
  if (type === 'roots') return <figure className="cultivation-diagram cultivation-seedling-image"><img src="/images/tea-cultivation/healthy-roots-realistic.png" alt="Healthy tea seedling with an intact soil root ball and branching roots shown in cutaway" loading="lazy" decoding="async" /><figcaption>{caption}</figcaption></figure>
  if (type === 'compare') return <figure className="cultivation-diagram cultivation-seedling-image"><img src="/images/tea-cultivation/seedling-health-comparison.png" alt="Healthy upright green tea seedling beside a wilted seedling with drooping pale leaves" loading="lazy" decoding="async" /><figcaption>{caption}</figcaption></figure>
  if (type === 'calendar' || type === 'spacing') {
    const asset = type === 'calendar' ? 'maintenance-calendar-illustration.png' : 'tea-planting-spacing.png'
    const description = type === 'calendar' ? 'Field maintenance calendar beside a healthy tea seedling' : 'Tea planting layout with 0.6 m between plants and 1.2 m between rows'
    return <figure className="cultivation-diagram cultivation-seedling-image"><img src={`/images/tea-cultivation/${asset}`} alt={description} loading="lazy" decoding="async" /><figcaption>{caption}</figcaption></figure>
  }
  if (type === 'count') return <figure className="cultivation-diagram cultivation-seedling-image"><img src="/images/tea-cultivation/tea-leaf-count.png" alt="Four realistic tea leaves numbered one through four for counting growth" loading="lazy" decoding="async" /><figcaption>{caption}</figcaption></figure>
  const realisticDiagram = type === 'level' ? ['planting-level-realistic.png', 'Tea seedling planted with the top of its root ball flush with ground level'] : type === 'plant' ? ['growth-measurement-realistic.png', 'Measuring tea seedling height from soil level and counting leaves and side shoots'] : type === 'cut' ? ['centering-cut-realistic.png', `Tea plant cut guide measured from ground level: ${caption}`] : null
  if (realisticDiagram) return <figure className="cultivation-diagram cultivation-seedling-image"><img src={`/images/tea-cultivation/${realisticDiagram[0]}`} alt={realisticDiagram[1]} loading="lazy" decoding="async" /><figcaption>{caption}</figcaption></figure>
  let drawing
  const ground = <path d="M30 150H270" stroke="#aa9678" strokeWidth="2" />
  switch (type) {
    case 'plant':
      drawing = <>{ground}<TeaPlant /><Arrow x1={66} y1={45} x2={66} y2={150} /><text x="20" y="102">{topic === 'nursery' ? '≈ 30 cm' : 'cm'}</text><path d="M118 148h64l-9 30h-46Z" fill="#d6c5a7" /><text x="187" y="67">{topic === 'nursery' ? '≈ 15' : '1, 2, 3…'}</text><text x="190" y="119">{topic === 'nursery' ? '2–3' : '1, 2…'}</text></>
      break
    case 'roots':
      drawing = <><TeaPlant ground={114} /><path d="M111 114h78l-9 67h-60Z" fill="#bc9b75" />{[-22, 0, 22].map(n => <path key={n} d={`M150 114q${n} 25 ${n} 55m${-n} -43l-15 18m15-8 14 19`} stroke="#fff4d9" strokeWidth="2" fill="none" />)}<text x="215" y="153" fill="#31714b">✓</text></>
      break
    case 'compare':
      drawing = <><g transform="translate(-75 0)"><TeaPlant ground={149} /></g><g transform="translate(82 0)" opacity=".5"><TeaPlant ground={149} /></g><text x="65" y="181" fill="#31714b">✓</text><text x="221" y="181" fill="#b06547">✕</text></>
      break
    case 'ph':
      drawing = <><path d="M115 30h70v15h-8v100a27 27 0 0 1-54 0V45h-8Z" fill="#edf3e8" stroke="#4c7c5a" strokeWidth="2" /><path d="M125 99h50v46a25 25 0 0 1-50 0Z" fill="#7fa664" /><text x="150" y="77" textAnchor="middle">pH</text><text x="150" y="132" textAnchor="middle" fill="white">4.5–5.5</text></>
      break
    case 'spacing':
      drawing = <>{[65, 150, 235].map(x => [60, 145].map(y => <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}><circle r="15" fill="#e0ecda" /><path d="M0 9V-9M0 0l-8-6m8 10 8-7" stroke="#438654" strokeWidth="3" /></g>))}<Arrow x1={65} y1={103} x2={150} y2={103} /><text x="108" y="92" textAnchor="middle">0.6 m</text><Arrow x1={27} y1={60} x2={27} y2={145} /><text x="36" y="180">1.2 m ↕</text></>
      break
    case 'hole':
      drawing = <><path d="M30 60h55l15 105h100l15-105h55" stroke="#9b805b" strokeWidth="3" fill="none" /><path d="m85 60 15 105h100l15-105" fill="#ede1cc" /><Arrow x1={85} y1={35} x2={215} y2={35} /><text x="150" y="24" textAnchor="middle">30 cm</text><Arrow x1={245} y1={60} x2={245} y2={165} /><text x="254" y="116">45</text><text x="254" y="134">cm</text><Arrow x1={100} y1={182} x2={200} y2={182} /><text x="150" y="204" textAnchor="middle">22.5 cm</text></>
      break
    case 'level':
      drawing = <><path d="M30 130h240v60H30Z" fill="#e9ddc8" /><TeaPlant ground={130} /><path d="M35 130h230" stroke="#bd8437" strokeWidth="3" strokeDasharray="6 4" /><path d="M123 131h54v44h-54Z" fill="#b89970" /><text x="236" y="117">✓</text></>
      break
    case 'mulch': case 'fertilizerRing':
      drawing = <><ellipse cx="150" cy="109" rx="107" ry="68" fill={type === 'mulch' ? '#c7b48b' : '#e2e9d7'} /><ellipse cx="150" cy="109" rx="48" ry="34" fill="#faf6eb" /><circle cx="150" cy="109" r="8" fill="#438654" /><Arrow x1={150} y1={109} x2={220} y2={109} /><rect x="143" y="131" width="97" height="25" rx="5" fill="#fffdf6" /><text x="190" y="149" textAnchor="middle">{type === 'mulch' ? '15 cm' : '15–20 cm'}</text>{type === 'fertilizerRing' && [55, 90, 220, 250].map((x, i) => <circle key={x} cx={x} cy={75 + i % 2 * 42} r="4" fill="#b08648" />)}</>
      break
    case 'depth':
      drawing = <><path d="M30 80h240v100H30Z" fill="#e8d9bc" /><path d="M30 80h240v40H30Z" fill="#c5b28c" /><Arrow x1={78} y1={80} x2={78} y2={120} /><text x="102" y="106">≤ 7.5 cm</text><path d="M30 80h240" stroke="#8d7855" strokeWidth="3" /></>
      break
    case 'dose':
      drawing = <><path d="M65 50v92q0 28 85 28t85-28V50Z" fill="#e8efe3" stroke="#50735a" strokeWidth="2" /><ellipse cx="150" cy="50" rx="85" ry="23" fill="#d1bf9b" /><rect x="93" y="95" width="114" height="48" rx="9" fill="white" /><text x="150" y="125" textAnchor="middle">g → kg</text><text x="150" y="198" textAnchor="middle">100 × 15 g = 1.5 kg</text></>
      break
    case 'survival':
      drawing = <>{Array.from({ length: 100 }, (_, i) => <circle key={i} cx={51 + i % 10 * 22} cy={20 + Math.floor(i / 10) * 19} r="6" fill={i < 96 ? '#84a976' : '#c78f72'} />)}</>
      break
    case 'sample':
      drawing = <>{Array.from({ length: type === 'sample' && topic === 'pests' ? 20 : 10 }, (_, i) => <g key={i} transform={`translate(${50 + i % 5 * 50} ${47 + Math.floor(i / 5) * 40})`}><circle r="13" fill={type === 'survival' && i === 9 ? '#e8c2af' : '#c4dcbc'} /><text textAnchor="middle" y="5" fontSize="11">{String(i + 1).padStart(2, '0')}</text></g>)}</>
      break
    case 'growth':
      drawing = <><path d="M44 35v140h220" stroke="#819482" strokeWidth="2" /><rect x="81" y="83" width="50" height="90" rx="4" fill="#b1cba6" /><rect x="175" y="58" width="50" height="115" rx="4" fill="#548663" /><text x="106" y="72" textAnchor="middle">30 cm</text><text x="200" y="47" textAnchor="middle">35 cm</text><text x="150" y="201" textAnchor="middle">35 − 30 = +5 cm</text></>
      break
    case 'inspect':
      drawing = <><path d="M55 150Q55 45 163 55q15 95-108 95" fill="#b4d1a5" /><path d="m55 150 97-84" stroke="#51835b" strokeWidth="3" /><circle cx="114" cy="91" r="9" fill="#ad815a" /><circle cx="150" cy="99" r="43" fill="none" stroke="#57765e" strokeWidth="8" /><path d="m180 131 44 44" stroke="#57765e" strokeWidth="13" strokeLinecap="round" /></>
      break
    case 'water':
      drawing = <><path d="M90 55h120l-15 125h-90Z" fill="#d5e8ed" stroke="#698f99" strokeWidth="2" /><path d="M98 100h104l-9 77h-86Z" fill="#87b5c4" /><text x="150" y="144" textAnchor="middle">L</text><text x="150" y="207" textAnchor="middle">1 mm × 1 m² = 1 L</text></>
      break
    case 'count':
      drawing = <>{[60, 120, 180, 240].map((x, i) => <g key={x}><path d={`M${x - 15} 130q-15-55 20-70q25 40-20 70`} fill="#80aa70" /><text x={x} y="168" textAnchor="middle">{i + 1}</text></g>)}</>
      break
    case 'cut':
      drawing = <>{ground}<TeaPlant /><path d="M60 100h180" stroke="#bf8437" strokeWidth="3" strokeDasharray="6 5" /><text x="242" y="106">✂</text><Arrow x1={65} y1={100} x2={65} y2={150} /></>
      break
    default:
      drawing = <><rect x="64" y="40" width="172" height="140" rx="12" fill="white" stroke="#7a977c" strokeWidth="2" /><path d="M64 76h172M104 30v25m92-25v25" stroke="#7a977c" strokeWidth="4" />{[0, 1, 2].map(i => <g key={i}><circle cx={101 + i * 49} cy="110" r="7" fill="#99b68a" /><circle cx={101 + i * 49} cy="146" r="7" fill="#99b68a" /></g>)}{type === 'interval' && <path d="M90 197h120m-8-7 8 7-8 7" fill="none" stroke="#bf8437" strokeWidth="2" />}</>
  }
  return <div className="cultivation-diagram"><svg viewBox="0 0 300 220" role="img" aria-label={caption} style={{ fontFamily: 'inherit', fontSize: 15, fontWeight: 650, fill: '#375a40' }}>{drawing}</svg><p>{caption}</p></div>
}
