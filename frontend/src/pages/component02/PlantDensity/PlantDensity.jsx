import { useId, useState } from 'react'
const AREA_CONVERSIONS = {
  Acre: 4046.856,
  Hectare: 10000,
}

const TERRAIN_PREVIEWS = {
  Flat: {
    title: 'Level planting beds',
    ground: 'M0 119 L0 76 C48 70 78 80 119 75 C158 69 203 78 240 72 L240 120 Z',
    rows: ['M12 84 C68 78 116 87 228 80', 'M8 96 C72 90 144 101 235 93', 'M5 108 C75 103 156 113 240 105'],
    dots: [[42, 82], [83, 83], [125, 82], [168, 81], [205, 80], [28, 95], [70, 95], [112, 96], [153, 95], [197, 94], [47, 107], [91, 108], [136, 108], [180, 107], [220, 106]],
  },
  'Gentle Slope': {
    title: 'Gentle contour slope',
    ground: 'M0 119 L0 90 C48 85 80 72 116 60 C159 46 196 38 240 22 L240 120 Z',
    rows: ['M5 91 C55 88 91 74 128 62 C166 49 199 42 236 28', 'M4 102 C57 99 94 85 132 73 C169 60 202 52 238 39', 'M1 113 C61 110 102 96 138 84 C174 72 207 63 240 51'],
    dots: [[36, 88], [79, 78], [119, 65], [161, 51], [202, 39], [27, 100], [70, 91], [110, 78], [152, 64], [194, 51], [49, 109], [92, 98], [133, 85], [174, 71], [217, 58]],
  },
  'Steep Slope': {
    title: 'Steep contour slope',
    ground: 'M0 119 L0 104 L38 96 L38 84 L78 76 L78 64 L119 55 L119 43 L160 35 L160 23 L202 14 L202 5 L240 0 L240 120 Z',
    rows: ['M1 104 L39 96 L39 90', 'M39 84 L79 76 L79 70', 'M79 64 L120 55 L120 49', 'M120 43 L161 35 L161 29', 'M161 23 L203 14 L203 8'],
    dots: [[19, 100], [54, 80], [95, 60], [137, 39], [179, 19], [31, 103], [66, 83], [107, 63], [149, 43], [191, 23]],
  },
  'Rocky/Uneven': {
    title: 'Uneven planting pockets',
    ground: 'M0 119 L0 93 C25 79 43 95 63 76 C82 58 103 82 121 67 C140 51 163 78 183 62 C204 45 217 57 240 42 L240 120 Z',
    rows: ['M8 103 C39 89 47 99 68 82 C86 67 105 87 122 73 C143 57 159 82 180 67 C200 53 217 64 235 51'],
    dots: [[22, 96], [59, 81], [101, 77], [144, 68], [188, 63], [220, 55]],
    rocks: [[77, 98, 8], [119, 92, 6], [170, 91, 9], [37, 108, 6], [211, 85, 7]],
  },
}

// Cultivar lists supplied for the plantation-zone recommendations.
const ZONE_CULTIVARS = {
  'Up Country': {
    label: 'High Grown / Up Country',
    cultivars: ['TRI 5001', 'TRI 5002', 'TRI 5003', 'TRI 5004', 'TRI 4034', 'TRI 4071', 'TRI 4079'],
  },
  'Mid Country': {
    label: 'Mid Grown / Mid Country',
    cultivars: ['TRI 3014', 'TRI 3017', 'TRI 3018', 'TRI 3019', 'TRI 3020', 'TRI 4046', 'TRI 4061'],
  },
  'Low Country': {
    label: 'Low Grown / Low Country',
    cultivars: ['TRI 4004', 'TRI 4014', 'TRI 4024', 'TRI 4043', 'TRI 4049', 'TRI 3022', 'TRI 5007', 'TRI 5008', 'TRI 5009', 'TRI 5010'],
  },
}

const ROW_SPACING_METERS = 1.2
const PLANT_SPACING_METERS = 0.6

function TerrainPreview({ terrainType }) {
  const preview = TERRAIN_PREVIEWS[terrainType]
  const id = useId().replace(/:/g, '')

  if (!preview) return null

  return (
    <aside className="overflow-hidden rounded-[28px] border border-emerald-900/15 bg-[#f7f9f2] shadow-[0_20px_50px_-20px_rgba(6,78,59,0.35)] sm:col-span-2" aria-live="polite">
      <div className="p-3 sm:p-5">
        <div className="relative overflow-hidden rounded-[20px] border border-emerald-950/10 bg-[#daeae0] shadow-inner">
          <div className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-2 rounded-full border border-white/70 bg-white/80 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-emerald-900 backdrop-blur sm:left-4 sm:top-4"><span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />Terrain overview</div>
        <svg viewBox="0 0 240 120" className="block aspect-[2/1] max-h-[360px] w-full" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${terrainType} landscape showing tea bushes and planting rows; illustrative, not to scale`}>
          <defs>
            <linearGradient id={`${id}-sky`} x2="0" y2="1"><stop stopColor="#b9dbd6" /><stop offset="1" stopColor="#f6f8de" /></linearGradient>
            <linearGradient id={`${id}-land`} x1="0" y1="0" x2="0.5" y2="1"><stop stopColor="#b3cb7d" /><stop offset="0.5" stopColor="#83ab61" /><stop offset="1" stopColor="#44794e" /></linearGradient>
            <radialGradient id={`${id}-bush`} cx="0.3" cy="0.2" r="0.9"><stop stopColor="#72ad63" /><stop offset="0.55" stopColor="#2f794b" /><stop offset="1" stopColor="#15543d" /></radialGradient>
            <pattern id={`${id}-texture`} width="7" height="7" patternUnits="userSpaceOnUse"><path d="m1 3 1-1m3 4 1-1" stroke="#e6efba" strokeWidth="0.35" opacity="0.35" /></pattern>
          </defs>
          <path d="M0 0H240V120H0Z" fill={`url(#${id}-sky)`} />
          <circle cx="40" cy="23" r="14" fill="#fff8d5" opacity="0.35" /><circle cx="40" cy="23" r="9" fill="#fffbe5" />
          <path d="M0 66Q30 28 65 50T127 40T190 34T240 26V120H0Z" fill="#98b9a3" opacity="0.3" />
          <path d="M0 76Q34 48 78 64T149 53T240 48V120H0Z" fill="#729d83" opacity="0.25" />
          <g fill="#fff" opacity="0.55"><path d="M67 24q3-5 7-2q4-7 9-1q7-1 8 3Z" /><path d="M144 15q4-5 8-2q4-6 9 0q5-1 7 2Z" /></g>
          <path d={preview.ground} fill={`url(#${id}-land)`} />
          <path d={preview.ground} fill={`url(#${id}-texture)`} />
          {preview.rows.map((row) => <g key={row}><path d={row} fill="none" stroke="#e3e7a5" strokeWidth="5" opacity="0.35" /><path d={row} fill="none" stroke="#3b7447" strokeWidth="1.2" strokeLinecap="round" /></g>)}
          {preview.dots.map(([x, y], index) => (
            <g key={`${x}-${y}-${index}`}>
              <ellipse cx={x + 1} cy={y + 2.5} rx="5" ry="1.7" fill="#164d33" opacity="0.22" />
              <path d={`M${x} ${y + 3}v-5`} stroke="#6a653e" strokeWidth="1" />
              <path d={`M${x - 4.6} ${y} C${x - 6} ${y - 4} ${x - 2} ${y - 6} ${x} ${y - 4} C${x + 4} ${y - 7} ${x + 7} ${y - 2} ${x + 4} ${y + 1} Q${x} ${y + 4} ${x - 4.6} ${y}`} fill={`url(#${id}-bush)`} />
              <path d={`M${x - 1} ${y - 2}q-3-4-4-1q1 3 4 1m1-1q1-4 3-3q1 3-3 3`} fill="#a8ce78" opacity="0.8" />
            </g>
          ))}
          {preview.rocks?.map(([x, y, r]) => <g key={`${x}-${y}`}><ellipse cx={x} cy={y + 2} rx={r} ry={r / 3} fill="#284e38" opacity="0.2" /><path d={`M${x - r} ${y}l${r / 2} ${-r}l${r} ${r / 4}l${r / 2} ${r}Z`} fill="#8c9485" stroke="#6f7d70" strokeWidth="0.5" /><path d={`M${x - r / 2} ${y - r}l${r / 3} ${r}l${r} ${r / 4}`} fill="none" stroke="#b7bca7" strokeWidth="0.7" /></g>)}
        </svg>
          <div className="pointer-events-none absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/75 text-emerald-900 shadow-sm backdrop-blur" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none"><path d="m12 4 4 14-4-3-4 3 4-14Z" fill="currentColor" /><path d="M12 4v11" stroke="#c7d8bd" strokeWidth="1" /></svg>
          </div>
        </div>
      </div>
    </aside>
  )
}

function PlantDensity() {
  const [landArea, setLandArea] = useState('')
  const [areaUnit, setAreaUnit] = useState('')
  const [plantationZone, setPlantationZone] = useState('')
  const [terrainType, setTerrainType] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState(null)

  const fieldClass =
    'h-14 w-full rounded-xl border border-emerald-950/15 bg-white px-4 text-[15px] font-medium text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-emerald-800/30 focus:border-emerald-700 focus:ring-4 focus:ring-emerald-700/10'

  const formatNumber = (value) =>
    new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 0,
    }).format(value)

  const validateInputs = () => {
    const numericFields = [
      { label: 'Total Land Area', value: landArea },
    ]

    const emptyNumber = numericFields.find(({ value }) => value === '')
    if (emptyNumber) {
      return `${emptyNumber.label} is required.`
    }

    const invalidNumber = numericFields.find(({ value }) => {
      const parsedValue = Number(value)
      return !Number.isFinite(parsedValue) || parsedValue <= 0
    })
    if (invalidNumber) {
      return `${invalidNumber.label} must be greater than zero.`
    }

    if (!areaUnit) {
      return 'Please select a land area unit.'
    }

    if (!plantationZone) {
      return 'Please select a plantation zone.'
    }

    if (!terrainType) {
      return 'Please select a terrain type.'
    }

    return ''
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const validationMessage = validateInputs()
    if (validationMessage) {
      setError(validationMessage)
      setResult(null)
      return
    }

    setError('')
    setIsLoading(true)

    window.setTimeout(() => {
      const landAreaSqm = Number(landArea) * AREA_CONVERSIONS[areaUnit]
      const spacingArea = ROW_SPACING_METERS * PLANT_SPACING_METERS
      const basePlantCount = landAreaSqm / spacingArea
      const recommendedCount = landAreaSqm / spacingArea
      if (![landAreaSqm, basePlantCount, recommendedCount].every(Number.isFinite)) {
        setError('The entered area is too large to calculate. Enter a smaller area.')
        setResult(null)
        setIsLoading(false)
        return
      }
      setResult({
        plantationZone,
        terrainType,
        landAreaSqm,
        basePlantCount: Math.round(basePlantCount),
        optimizedBushCount: Math.round(recommendedCount),
        plantingMethod: terrainType === 'Flat' ? 'Straight rows'
          : terrainType === 'Rocky/Uneven' ? 'Site-dependent, based on soil depth and rock distribution'
          : 'Contour planting',
      })
      setIsLoading(false)
    }, 350)
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#f4f8f2] px-4 py-8 text-slate-900 sm:px-6 sm:py-12 lg:px-8">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-80 bg-[radial-gradient(ellipse_at_top,rgba(183,225,167,0.65),transparent_70%)]" />
      <div aria-hidden="true" className="absolute -left-20 top-40 -z-10 h-72 w-72 rounded-full bg-lime-200/30 blur-3xl" />
      <div aria-hidden="true" className="absolute -right-20 bottom-0 -z-10 h-96 w-96 rounded-full bg-emerald-200/35 blur-3xl" />
      <section className="mx-auto grid w-full max-w-5xl gap-6">
        <header className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-black tracking-tight text-emerald-950 sm:text-4xl">Plant density recommendation</h1>
        </header>
        <form
          className="grid gap-5 rounded-[28px] border border-white/90 bg-white/90 p-5 shadow-[0_22px_60px_rgba(21,71,40,0.12)] backdrop-blur sm:grid-cols-2 sm:p-8"
          onSubmit={handleSubmit}
          onChange={() => { setResult(null); setError('') }}
        >
          <div className="mb-1 flex items-center justify-between gap-4 sm:col-span-2">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-emerald-700">Site information</p>
              <p className="mt-1 text-sm text-slate-500">Enter your land area and select the plantation zone and terrain type.</p>
            </div>
          </div>
          <div className="grid gap-2.5 sm:col-span-2">
            <label className="text-sm font-bold text-slate-800" htmlFor="land-area">Total land area</label>
            <div className="grid gap-3 sm:grid-cols-[1fr_150px]">
              <input
                id="land-area"
                min="0"
                placeholder="0"
                step="any"
                type="number"
                value={landArea}
                onChange={(event) => setLandArea(event.target.value)}
                className={fieldClass}
              />
              <select
                aria-label="Land area unit"
                value={areaUnit}
                onChange={(event) => setAreaUnit(event.target.value)}
                className={`${fieldClass} appearance-none [background-image:linear-gradient(45deg,_transparent_50%,_#4d7c0f_50%),_linear-gradient(135deg,_#4d7c0f_50%,_transparent_50%)] [background-position:calc(100%_-_20px)_20px,_calc(100%_-_14px)_20px] [background-repeat:no-repeat] [background-size:6px_6px,_6px_6px] pr-[2.5rem]`}
              >
                <option value="">Unit</option>
                <option value="Acre">Acre</option>
                <option value="Hectare">Hectare</option>
              </select>
            </div>
          </div>

          <div className="grid gap-2.5">
            <label className="text-sm font-bold text-slate-800" htmlFor="plantation-zone">Plantation zone</label>
            <select
              id="plantation-zone"
              value={plantationZone}
              disabled={isLoading}
              onChange={(event) => {
                setPlantationZone(event.target.value)
                setResult(null)
              }}
              className={`${fieldClass} appearance-none [background-image:linear-gradient(45deg,_transparent_50%,_#4d7c0f_50%),_linear-gradient(135deg,_#4d7c0f_50%,_transparent_50%)] [background-position:calc(100%_-_20px)_20px,_calc(100%_-_14px)_20px] [background-repeat:no-repeat] [background-size:6px_6px,_6px_6px] pr-[2.5rem]`}
            >
              <option value="">Select zone</option>
              {Object.entries(ZONE_CULTIVARS).map(([zone, { label }]) => (
                <option key={zone} value={zone}>{label}</option>
              ))}
            </select>
          </div>

          <div className="grid gap-2.5">
            <label className="text-sm font-bold text-slate-800" htmlFor="terrain-type">Terrain type</label>
            <select
              id="terrain-type"
              value={terrainType}
              onChange={(event) => setTerrainType(event.target.value)}
              className={`${fieldClass} appearance-none [background-image:linear-gradient(45deg,_transparent_50%,_#4d7c0f_50%),_linear-gradient(135deg,_#4d7c0f_50%,_transparent_50%)] [background-position:calc(100%_-_20px)_20px,_calc(100%_-_14px)_20px] [background-repeat:no-repeat] [background-size:6px_6px,_6px_6px] pr-[2.5rem]`}
            >
              <option value="">Select terrain</option>
              <option value="Flat">Flat</option>
              <option value="Gentle Slope">Gentle Slope</option>
              <option value="Steep Slope">Steep Slope</option>
              <option value="Rocky/Uneven">Rocky/Uneven</option>
            </select>
          </div>

          <TerrainPreview terrainType={terrainType} />

          {error && (
            <p className="rounded-xl border-l-4 border-orange-700 bg-orange-50 px-4 py-3 text-sm font-bold text-orange-900 sm:col-span-2">
              {error}
            </p>
          )}

          <button
            className="mt-1 inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-900 via-emerald-800 to-lime-700 px-5 text-sm font-extrabold text-white shadow-lg shadow-emerald-950/20 transition hover:-translate-y-0.5 hover:shadow-xl focus:ring-4 focus:ring-emerald-700/20 disabled:cursor-wait disabled:opacity-70 sm:col-span-2"
            disabled={isLoading}
            type="submit"
          >
            {isLoading ? 'Calculating recommendation...' : 'Calculate recommendation'}
          </button>
        </form>

        {result && (
          <section
            className="grid gap-4 rounded-3xl border border-lime-900/10 bg-stone-50/85 p-5 shadow-2xl shadow-lime-950/10 backdrop-blur-sm sm:grid-cols-3 sm:p-7"
            aria-live="polite"
          >
          <div className="sm:col-span-3" aria-live="polite" aria-atomic="true">
            {ZONE_CULTIVARS[result.plantationZone] && (
              <aside className="rounded-2xl border border-emerald-900/10 bg-gradient-to-br from-emerald-50 to-lime-50 p-5" aria-labelledby="cultivar-heading">
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-emerald-700">Recommended tea cultivars</p>
                <h2 id="cultivar-heading" className="mt-1 text-lg font-black text-emerald-950">
                  {ZONE_CULTIVARS[result.plantationZone].label}
                </h2>
                <p className="mt-2 text-sm text-slate-600">Cultivar recommendations for your selected plantation zone.</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {ZONE_CULTIVARS[result.plantationZone].cultivars.map((cultivar) => (
                    <li key={cultivar} className="rounded-full border border-emerald-800/15 bg-white px-4 py-2 text-sm font-bold text-emerald-900">
                      {cultivar}
                    </li>
                  ))}
                </ul>
              </aside>
            )}
          </div>

            <div className="rounded-2xl bg-lime-100 p-4">
              <p className="mb-2 text-xs font-extrabold uppercase text-lime-950/60">
                Base Plant Count
              </p>
              <strong className="text-2xl font-black text-green-950">
                {formatNumber(result.basePlantCount)}
              </strong>
            </div>
            {[
              ['Row Spacing', '1.2 m'],
              ['Plant Spacing', '0.6 m'],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl bg-lime-100 p-4">
                <p className="mb-2 text-xs font-extrabold uppercase text-lime-950/60">{label}</p>
                <strong className="text-xl font-black text-green-950">{value}</strong>
              </div>
            ))}
            <div className="rounded-2xl bg-gradient-to-r from-green-900 to-lime-700 p-5 text-stone-50 sm:col-span-3">
              <p className="mb-2 text-xs font-extrabold uppercase text-stone-50/75">
                Recommended Bush Count
              </p>
              <strong className="text-4xl font-black sm:text-5xl">
                {formatNumber(result.optimizedBushCount)}
              </strong>
            </div>
          </section>
        )}
      </section>
    </main>
  )
}

export default PlantDensity
