import { ListingDetailPage } from './pages/ListingDetailPage'
import { MarketplacePage } from './pages/MarketplacePage'

const DETAIL_PATH = /^\/listings\/(\d+)\/?$/

export default function App() {
  const match = window.location.pathname.match(DETAIL_PATH)
  if (match) {
    return <ListingDetailPage id={Number(match[1])} />
  }

  return <MarketplacePage />
}
