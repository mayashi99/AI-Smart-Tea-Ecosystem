import { Component, lazy, Suspense, useEffect } from 'react'
import './styles.css'
import Icon from './components/Icon'
import { Link, LoadingState } from './components/ui'
import AppShell from './layout/AppShell'
import { navigate, useLocation } from './lib/router'
import { matchRoute } from './lib/routes'
import { authEnabled, useAuth } from './lib/auth-context'
import { canAccessPage } from './lib/permissions'
import { AuthPage, PublicPassportPage } from './pages/AuthPages'
import SuperAdminInvitePage from './pages/SuperAdminInvitePage'

const LandingPage = lazy(() => import('./pages/LandingPage'))

const component02RouteKeys = new Set([
  'tea-cultivation-guide',
  'plantation-hub',
  'yield-prediction',
  'yield-trends',
  'harvest-quality',
  'plant-density',
  'plantation-health',
  'harvest-readiness',
  'intelligent-harvest-planning',
])

const HomePage = lazy(() => import('./pages/HomePage'))
const Component01App = lazy(() => import('./components/Component01/Component01App.jsx'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const TeaGradePage = lazy(() => import('./pages/component03/TeaGradePage'))
const MarketAnalysisPage = lazy(() => import('./pages/MarketAnalysisPage'))
const ExportDemandPage = lazy(() => import('./pages/component04/ExportDemandPage'))
const UsdForecastPage = lazy(() => import('./pages/component04/UsdForecastPage'))
const GeopoliticalRiskPage = lazy(() => import('./pages/component04/GeopoliticalRiskPage'))
const ExportReadinessPage = lazy(() => import('./pages/component04/ExportReadinessPage'))
const ExportAdvisorPage = lazy(() => import('./pages/component04/ExportAdvisorPage'))
const DigitalPassportPage = lazy(() => import('./pages/component04/DigitalPassportPage'))
const ReportsPage = lazy(() => import('./pages/ReportsPage'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))
const WorkspacePage = lazy(() => import('./pages/WorkspacePage'))
const PlantationHubPage = lazy(() => import('./Home/Home'))
const YieldPredictionPage = lazy(() => import('./pages/component02/yield prediction/YieldPrediction'))
const YieldTrendsPage = lazy(() => import('./pages/component02/yield trend/YieldTrends'))
const HarvestQualityPage = lazy(() => import('./pages/component02/HarvestQuality/HarvestQuality'))
const TeaCultivationGuidePage = lazy(() => import('./pages/component02/Tea Cultivation Guide/TeaCultivationGuide'))
const PlantDensityPage = lazy(() => import('./pages/component02/PlantDensity/PlantDensity'))
const PlantationHealthPage = lazy(() => import('./pages/component02/PlantHelth/PlantHealth'))
const HarvestReadinessPage = lazy(() => import('./pages/component02/HarvestReadiness/HarvestReadiness'))
const IntelligentHarvestPlanningPage = lazy(() => import('./pages/component02/IntelligentHarvestPlanning/IntelligentHarvestPlanning'))
const UserManagementPage = lazy(() => import('./pages/UserManagementPage'))

const pages = {
  'tea-cultivation-guide': TeaCultivationGuidePage,
  home: HomePage,
  dashboard: DashboardPage,
  'tea-grade': TeaGradePage,
  market: MarketAnalysisPage,
  forecast: ExportDemandPage,
  'usd-forecast': UsdForecastPage,
  'geopolitical-risk': GeopoliticalRiskPage,
  readiness: ExportReadinessPage,
  insights: ExportAdvisorPage,
  traceability: DigitalPassportPage,
  reports: ReportsPage,
  settings: SettingsPage,
  'plantation-hub': PlantationHubPage,
  'yield-prediction': YieldPredictionPage,
  'yield-trends': YieldTrendsPage,
  'harvest-quality': HarvestQualityPage,
  'plant-density': PlantDensityPage,
  'plantation-health': PlantationHealthPage,
  'harvest-readiness': HarvestReadinessPage,
  'intelligent-harvest-planning': IntelligentHarvestPlanningPage,
  'user-management': UserManagementPage,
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

export default function App() {
  const { path } = useLocation()
  const { user, loading } = useAuth()
  const route = matchRoute(path)
  const Page = pages[route.key]
  const isComponent02Route = component02RouteKeys.has(route.key)

  useEffect(() => {
    const titles = { login: 'Sign in', signup: 'Create account' }
    const label = route.item?.label || titles[route.key]
    document.title = label ? `${label} · CeylonTea IQ` : 'CeylonTea IQ · Sri Lanka Tea Intelligence'
  }, [route.item, route.key])

  useEffect(() => {
    if ((!authEnabled || user) && (route.key === 'login' || route.key === 'signup')) navigate('/')
  }, [user, route.key])

  const landing = <Suspense fallback={<main className="landing" />}><LandingPage /></Suspense>

  if (route.key === 'public-passport') return <PublicPassportPage publicId={route.publicId} />
  if (authEnabled && (route.key === 'login' || route.key === 'signup')) return <AuthPage mode={route.key} />
  if (!authEnabled && (route.key === 'login' || route.key === 'signup')) return <LoadingState label="Opening workspace…" />
  if (route.key === 'super-admin-invite') return <SuperAdminInvitePage />
  if (route.key === 'login' || route.key === 'signup') return <AuthPage mode={route.key} />
  if (route.key === 'landing') return landing
  // Logged-out visitors to "/" get the landing page; keep it dark while the session check runs.
  if (authEnabled && route.key === 'home' && (loading || !user)) return loading ? <main className="landing" /> : landing
  if (loading) return <LoadingState label="Verifying your account…" />
  if (authEnabled && !user) return <AuthPage mode="login" />
  if (route.key === 'not-found') {
    return <AppShell activeKey=""><NotFound /></AppShell>
  }

  const workspaceRole = { seller: 'farmer_seller', 'tea-board': 'export_manager', buyer: 'viewer_buyer' }[route.role]
  const allowed = !authEnabled || (route.key === 'workspace'
    ? user.role === workspaceRole
    : canAccessPage(user.role, route.key))

  if (!allowed) {
    return (
      <AppShell activeKey="">
        <div className="state-box is-page" role="alert">
          <Icon name="shield" size={36} />
          <h1>Access denied</h1>
          <p>Your account role does not have permission to open this page.</p>
          <Link className="btn btn-primary" to="/">Go to your workspace</Link>
        </div>
      </AppShell>
    )
  }

  return (
    <AppShell
      activeKey={route.key === 'workspace' ? 'home' : route.key}
      contentClassName={isComponent02Route ? 'is-component02 !max-w-none !p-0' : ''}
      notificationsEnabled={!isComponent02Route}
    >
      <ErrorBoundary key={path}>
        <Suspense fallback={<LoadingState label="Loading page…" />}>
          {route.item?.component01Page ? (
            <Component01App embedded page={route.item.component01Page} onNavigate={(page) => navigate(`/component01/${page}`)} />
          ) : route.key === 'workspace' ? (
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

