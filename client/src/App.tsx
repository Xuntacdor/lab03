import { ListingDetailPage } from './pages/ListingDetailPage'
import { MarketplacePage } from './pages/MarketplacePage'
import { SiteHeader } from './components/SiteHeader'

const DETAIL_PATH = /^\/listings\/(\d+)\/?$/

export default function App() {
  const match = window.location.pathname.match(DETAIL_PATH)

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader />
      {match ? (
        <ListingDetailPage id={Number(match[1])} />
      ) : (
        <MarketplacePage />
      )}
      <footer className="site-footer">
        Campus Cart · second-hand for students
      </footer>
    </div>
  )
}
