export function SiteHeader() {
  return (
    <header className="topbar">
      <a className="brand" href="/">
        <span className="brand-mark" aria-hidden="true">
          C
        </span>
        Campus Cart
      </a>
      <nav className="topnav" aria-label="Main">
        <a href="/">Marketplace</a>
        <a className="nav-cta" href="/#post">
          Post an item
        </a>
      </nav>
    </header>
  )
}
