import { useState } from 'react'
import Icon from '../../components/Icon'
import { Card, ErrorState, LoadingState, PageHeader, ProgressBar, StatCard } from '../../components/ui'
import { formatNumber } from '../../lib/format'
import { endpoints, useApi } from '../../services/api'

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
})

const riskLabels = {
  critical: 'Critical',
  high: 'High',
  moderate: 'Moderate',
  low: 'Low signal',
  no_recent_signals: 'No recent signals',
  unavailable: 'Unavailable',
}

const riskTones = {
  critical: 'red',
  high: 'amber',
  moderate: 'blue',
  low: 'green',
  no_recent_signals: 'blue',
  unavailable: 'amber',
}

function RiskLabel({ level }) {
  const tone = riskTones[level] || 'amber'
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold tone-${tone}`}>{riskLabels[level] || level}</span>
}

function SourceStatus({ source }) {
  const ok = source.status === 'ok'
  const statusLabel = !ok ? 'Unavailable' : source.kind === 'historical' ? 'Historical' : 'Live'
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <span className={`status-pill ${ok ? 'is-ready' : 'is-missing'}`}>{statusLabel}</span>
        <strong>{source.label}</strong>
      </div>
      {source.error && <p className="text-sm text-red-700">{source.error}</p>}
      {!source.error && source.lookback && <p className="text-sm text-slate-600">Headline sample · {source.lookback}</p>}
      {!source.error && source.kind === 'historical' && <p className="text-sm text-slate-600">Annual export history · not a live forecast</p>}
      <a href={source.url} target="_blank" rel="noreferrer" className="text-sm">Source details</a>
    </div>
  )
}

export default function GeopoliticalRiskPage() {
  const [refreshRequested, setRefreshRequested] = useState(false)
  const url = refreshRequested ? `${endpoints.geopoliticalRisk}?refresh=true` : endpoints.geopoliticalRisk
  const { data, error, reload } = useApi(url)
  const refresh = () => {
    if (!refreshRequested) setRefreshRequested(true)
    else reload()
  }
  const header = (
    <PageHeader
      eyebrow="Component 04 · live trade intelligence"
      title="Geopolitical & Trade Risk"
      description="Compare recent global risk headlines with Sri Lankan tea export destinations and their latest annual export values."
      note="The headline index is a transparent rule-based signal, not a trained prediction or probability. Export values show exposure only; the system does not estimate export losses. Snapshots cache for 15 minutes; manual refresh is limited to once every 30 seconds."
      actions={<button type="button" className="btn btn-secondary" onClick={refresh}><Icon name="refresh" size={16} />Refresh data</button>}
    />
  )

  if (!data) {
    return <div className="page-stack">{header}{error ? <ErrorState message={error} onRetry={reload} /> : <LoadingState label="Loading live trade-risk data…" />}</div>
  }

  const markets = data.markets || []
  const summary = data.summary || {}
  const globalShippingArticles = data.sources?.news?.global_shipping_articles || []
  const historicalExports = data.historical_exports
  const matchedArticles = markets.flatMap((market) => (market.articles || []).map((article) => ({
    ...article,
    country: market.country,
  })))

  return (
    <div className="page-stack">
      {header}

      {data.status !== 'ok' && (
        <div className="state-box is-error" role="status">
          <Icon name="alert" size={20} />
          <span>Some live sources are unavailable. Available results remain visible; unavailable fields are shown without placeholder scores.</span>
        </div>
      )}

      <section className="stat-grid is-four" aria-label="Trade risk summary">
        <StatCard icon="globe" label="Export destinations" value={formatNumber(summary.markets_covered || 0, 0)} hint={data.trade_year ? `UN Comtrade · ${data.trade_year}` : 'UN Comtrade unavailable'} />
        <StatCard icon="coins" tone="blue" label="Annual tea export value" value={summary.total_export_value_usd == null ? '—' : currency.format(summary.total_export_value_usd)} hint="Partner values may include estimates" />
        <StatCard icon="alert" tone="amber" label="Markets with headline signals" value={formatNumber(summary.markets_with_signals || 0, 0)} hint="Seven-day GDELT sample" />
        <StatCard icon="shield" tone="teal" label="High / critical alerts" value={formatNumber((data.alerts || []).length, 0)} hint="Rule-based threshold" />
      </section>

      <Card
        icon="globe"
        title="Destination exposure and risk signals"
        description="Top destinations by annual Sri Lankan tea export value. A zero score means no matched headline was found in the sampled window, not that a market is risk-free."
      >
        {markets.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Destination</th><th>Annual tea exports</th><th>Export share</th><th>Headline index</th><th>Signals</th><th>Level</th></tr>
              </thead>
              <tbody>
                {markets.map((market) => (
                  <tr key={market.partner_code}>
                    <td>
                      <strong>{market.country}</strong>
                      {!market.country_mapped && <small className="block text-amber-700">UN partner code {market.partner_code}</small>}
                    </td>
                    <td>{currency.format(market.export_value_usd)}</td>
                    <td>{formatNumber(market.export_share_pct, 1)}%</td>
                    <td>
                      {market.risk_score == null ? '—' : (
                        <div className="flex min-w-28 items-center gap-2">
                          <ProgressBar value={market.risk_score} tone={riskTones[market.risk_level] || 'green'} />
                          <strong>{market.risk_score}</strong>
                        </div>
                      )}
                    </td>
                    <td>{market.article_count}</td>
                    <td><RiskLabel level={market.risk_level} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-slate-600">No destination data is available from UN Comtrade right now.</p>
        )}
      </Card>

      <Card
        icon="trend"
        title="Historical Sri Lankan tea exports by destination"
        description={historicalExports
          ? `${historicalExports.year_range[0]}–${historicalExports.year_range[1]} · ${formatNumber(historicalExports.country_count, 0)} destinations · duplicate month/process/package rows aggregated by country and year.`
          : 'Historical workbook data is temporarily unavailable; live sources are shown separately.'}
      >
        {historicalExports?.top_countries?.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Destination</th><th>Annual value trend</th><th>{historicalExports.year_range[1]} value</th><th>{historicalExports.year_range[1]} volume</th><th>Change vs prior year</th></tr>
              </thead>
              <tbody>
                {historicalExports.top_countries.map((country) => {
                  const annualValues = country.annual_values || []
                  const maximumValue = Math.max(1, ...annualValues.map((item) => item.value_usd))
                  return (
                    <tr key={country.country}>
                      <td><strong>{country.country}</strong></td>
                      <td>
                        <div
                          className="flex h-8 min-w-24 items-end gap-0.5"
                          role="img"
                          aria-label={`${country.country} annual export values from ${annualValues[0]?.year ?? 'unknown year'} to ${annualValues.at(-1)?.year ?? 'unknown year'}`}
                        >
                          {annualValues.map((item) => (
                            <span
                              key={item.year}
                              className="min-w-1 flex-1 rounded-t bg-teal-600"
                              style={{ height: `${Math.max(4, (item.value_usd / maximumValue) * 100)}%` }}
                              title={`${item.year}: ${currency.format(item.value_usd)}`}
                            />
                          ))}
                        </div>
                        {annualValues.length > 0 && <small>{annualValues[0].year}–{annualValues.at(-1).year}</small>}
                      </td>
                      <td>{currency.format(country.latest_year_value_usd)}</td>
                      <td>{formatNumber(country.latest_year_volume_kg / 1000, 1)} t</td>
                      <td>{country.year_over_year_change_pct == null ? '—' : `${formatNumber(country.year_over_year_change_pct, 1)}%`}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-slate-600">No historical destination totals are available from the shared workbook.</p>
        )}
        {historicalExports && (
          <p className="mt-3 text-sm text-slate-600">
            {formatNumber(historicalExports.source_row_count, 0)} source rows aggregated; {formatNumber(historicalExports.aggregated_duplicate_row_count, 0)} repeated country-month rows combined.
            {historicalExports.missing_value_row_count > 0 && ` ${formatNumber(historicalExports.missing_value_row_count, 0)} value cell(s) were missing in the workbook.`}
          </p>
        )}
      </Card>

      <div className="grid-2">
        <Card icon="alert" title="Trade risk alerts" description="Markets with elevated rule-based headline signals. Verify reports and local conditions before taking action.">
          {data.alerts?.length ? (
            <div className="flex flex-col gap-4">
              {data.alerts.map((alert) => (
                <article key={alert.country} className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3>{alert.country}</h3>
                    <RiskLabel level={alert.level} />
                  </div>
                  <p className="text-sm">Headline index {alert.score}/100 · {alert.article_count} matched headline(s) · {alert.categories.join(', ')}</p>
                  <ul className="list-disc pl-5 text-sm">
                    {alert.suggested_actions.map((action) => <li key={action}>{action}</li>)}
                  </ul>
                </article>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-600">No high or critical destination alerts are available from the current headline sample.</p>
          )}
        </Card>

        <Card icon="shield" title="Live data sources" description={`Snapshot generated ${new Date(data.generated_at).toLocaleString()}.`}>
          <div className="flex flex-col gap-5">
            <SourceStatus source={data.sources.comtrade} />
            <SourceStatus source={data.sources.news} />
            <SourceStatus source={data.sources.drive_exports} />
            {data.data_quality && (
              <p className="text-sm text-slate-600">
                Data quality: {data.data_quality.missing_value_row_count} row(s) without values; {data.data_quality.unmapped_partner_count} partner code(s) not mapped to a country name.
              </p>
            )}
          </div>
        </Card>
      </div>

      {matchedArticles.length > 0 && (
        <Card icon="globe" title="Matched risk headlines" description="Headlines were matched to destination names and classified from headline text only.">
          <ul className="flex flex-col gap-3">
            {matchedArticles.map((article) => (
              <li key={`${article.country}-${article.url || article.title}`} className="border-b border-slate-200 pb-3 last:border-0">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <strong>{article.country}</strong>
                  {article.categories.map((category) => <span key={category} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">{category.replaceAll('_', ' ')}</span>)}
                </div>
                {article.url
                  ? <a href={article.url} target="_blank" rel="noreferrer" className="font-semibold">{article.title}</a>
                  : <strong>{article.title}</strong>}
                <p className="mt-1 text-sm text-slate-600">{article.domain}{article.seen_at ? ` · ${article.seen_at}` : ''}</p>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {globalShippingArticles.length > 0 && (
        <Card icon="globe" title="Global shipping disruption headlines" description="Shipping-related headlines not confidently matched to a destination country.">
          <ul className="flex flex-col gap-3">
            {globalShippingArticles.map((article) => (
              <li key={article.url || article.title} className="border-b border-slate-200 pb-3 last:border-0">
                {article.url
                  ? <a href={article.url} target="_blank" rel="noreferrer" className="font-semibold">{article.title}</a>
                  : <strong>{article.title}</strong>}
                <p className="mt-1 text-sm text-slate-600">{article.domain}{article.seen_at ? ` · ${article.seen_at}` : ''}</p>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card icon="info" title="How to interpret this page">
        <ul className="list-disc pl-5 text-sm text-slate-600">
          {(data.limitations || []).map((limitation) => <li key={limitation}>{limitation}</li>)}
          <li>Annual trade data is HS 0902 tea exports from Sri Lanka; it does not identify a shipment or forecast a revenue change.</li>
        </ul>
      </Card>
    </div>
  )
}
