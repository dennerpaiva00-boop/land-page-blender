interface HeaderProps {
  cartCount: number;
  wishlistCount: number;
  scrolled: boolean;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
}

export function Header({
  cartCount,
  wishlistCount,
  scrolled,
  onOpenCart,
  onOpenWishlist,
}: HeaderProps) {
  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="container header-inner">
        <a href="#hero" className="brand-wordmark" aria-label="Pulse Home">
          Pulse
        </a>

        <nav className="header-nav" aria-label="Primary navigation">
          <a href="#hero" className="nav-link">
            Home
          </a>
          <a href="#highlights" className="nav-link">
            Highlights
          </a>
          <a href="#results" className="nav-link">
            Results
          </a>
          <button
            type="button"
            className="nav-link nav-link-btn"
            onClick={onOpenWishlist}
            aria-label={`Favorites (${wishlistCount})`}
          >
            <span>Favorites</span>
            {wishlistCount > 0 && (
              <span className="wishlist-dot" aria-hidden="true" />
            )}
          </button>
        </nav>

        <button
          type="button"
          className="cart-circle-btn"
          id="open-cart-btn"
          onClick={onOpenCart}
          aria-label={`Open cart (${cartCount} ${cartCount === 1 ? 'item' : 'items'})`}
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          {cartCount > 0 && (
            <span className="cart-badge tabular-nums" data-testid="cart-count">
              {cartCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
