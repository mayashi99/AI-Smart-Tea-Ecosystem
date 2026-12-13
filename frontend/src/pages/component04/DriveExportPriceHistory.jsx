import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card, ErrorState, LoadingState } from '../../components/ui'
import { chartTheme } from '../../lib/chartTheme'
import { formatDate, formatNumber } from '../../lib/format'
import { endpoints, useApi } from '../../services/api'

export default function DriveExportPriceHistory() {
  const { data, error, reload } = useApi(endpoints.exportPriceHistory)
  return (
    <Card icon="coins" title="Export FOB Price History" description="Monthly export value divided by export quantity, sourced from the Google Drive export workbook. These are historical export prices; auction forecasts are unavailable.">
      {error ? <ErrorState compact message={error} onRetry={reload} /> : !data ? <LoadingState compact label="Loading export history from Google Drive…" /> : (
        <>
          <div className="chart-box is-tall">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.history} margin={{ top: 12, right: 16, left: 0, bottom: 4 }}>
                <CartesianGrid stroke={chartTheme.grid} strokeDasharray="4 4" />
                <XAxis dataKey="date" tickFormatter={formatDate} minTickGap={30} />
                <YAxis tickFormatter={(value) => formatNumber(value, 0)} width={70} />
                <Tooltip labelFormatter={formatDate} formatter={(value) => [`LKR ${formatNumber(value)}/kg`, 'Export FOB price']} />
                <Line dataKey="fob_lkr_per_kg" name="Export FOB price (LKR/kg)" stroke={chartTheme.primary} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="field-hint">{data.history.length} months · <a href={data.source.url} target="_blank" rel="noreferrer">View source workbook</a></p>
        </>
      )}
    </Card>
  )
}
