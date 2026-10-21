import { Component, lazy, Suspense, useEffect } from 'react'
import './styles.css'
import './index.css'
import Icon from './components/Icon'
import { Link, LoadingState } from './components/ui'
import AppShell from './layout/AppShell'
import { useLocation } from './lib/router'
import { matchRoute } from './lib/routes'

const HomePage = lazy(() => import('./pages/HomePage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const TeaGradePage = lazy(() => import('./pages/component03/TeaGradePage'))
const MarketAnalysisPage = lazy(() => import('./pages/MarketAnalysisPage'))
const ExportDemandPage = lazy(() => import('./pages/component04/ExportDemandPage'))
const UsdForecastPage = lazy(() => import('./pages/component04/UsdForecastPage'))
const ExportReadinessPage = lazy(() => import('./pages/component04/ExportReadinessPage'))
const ExportAdvisorPage = lazy(() => import('./pages/component04/ExportAdvisorPage'))
const DigitalPassportPage = lazy(() => import('./pages/component04/DigitalPassportPage'))
const ReportsPage = lazy(() => import('./pages/ReportsPage'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))
const WorkspacePage = lazy(() => import('./pages/WorkspacePage'))

const pages = {
  home: HomePage,
  dashboard: DashboardPage,
  'tea-grade': TeaGradePage,
  market: MarketAnalysisPage,
  forecast: ExportDemandPage,
  'usd-forecast': UsdForecastPage,
  readiness: ExportReadinessPage,
  insights: ExportAdvisorPage,
  traceability: DigitalPassportPage,
  reports: ReportsPage,
  settings: SettingsPage,
}

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('UI rendering error caught by App ErrorBoundary:', error, errorInfo)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
    window.location.href = '/'
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="state-box is-page is-error">
          <Icon name="alert" size={40} />
          <h2>Something went wrong</h2>
          <p>{this.state.error?.message || 'An unexpected rendering error occurred in this view.'}</p>
          <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => this.setState({ hasError: false, error: null })}
            >
              Try Again
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={this.handleReset}
            >
              Back to Home
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

function NotFound() {
  return (
    <div className="state-box is-page">
      <Icon name="leaf" size={36} />
      <h1>Page not found</h1>
      <p>The page you requested does not exist.</p>
      <Link className="btn btn-primary" to="/">Back to Home</Link>
    </div>
  )
}

function App() {
  const { path } = useLocation()
  const route = matchRoute(path)
  const Page = pages[route.key]

  useEffect(() => {
    document.title = route.item ? `${route.item.label} · AI Smart Tea Ecosystem` : 'AI Smart Tea Ecosystem · Sri Lanka Tea Intelligence'
  }, [route.item])

  return (
    <AppShell activeKey={route.key === 'workspace' ? 'home' : route.key}>
      <ErrorBoundary key={path}>
        <Suspense fallback={<LoadingState label="Loading page…" />}>
          {route.key === 'workspace' ? (
            <WorkspacePage key={path} role={route.role || 'seller'} />
          ) : Page ? (
            <Page key={path} />
          ) : (
            <NotFound />
          )}
        </Suspense>
      </ErrorBoundary>
    </AppShell>
  )
}

export default App
