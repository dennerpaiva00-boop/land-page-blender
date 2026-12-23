import {
  calculateCartTotals,
  formatUSD,
  type BlenderFinishId,
  type CartItem,
  type ProductFinish,
  type SizeLabel,
} from '../utils/store';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  orderCode: string | null;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onCheckout: () => void;
  onResetOrder: () => void;
}

export function CartDrawer({
  open,
  items,
  orderCode,
  onClose,
  onUpdateQty,
  onRemove,
  onCheckout,
  onResetOrder,
}: CartDrawerProps) {
  const { totalQty, subtotal, remainingForFreeShipping, qualifiesForFreeShipping } =
    calculateCartTotals(items);

  return (
    <>
      <div
        className="drawer-backdrop"
        hidden={!open}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="side-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        hidden={!open}
      >
        <div className="drawer-head">
          <h2 id="cart-drawer-title" className="drawer-heading">
            Cart{totalQty > 0 && !orderCode ? ` (${totalQty})` : ''}
          </h2>
          <button
            type="button"
            className="drawer-close-btn"
            aria-label="Close cart"
            onClick={onClose}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="drawer-body">
          {orderCode ? (
            <div className="drawer-empty" data-testid="order-confirmation">
              <div className="order-confirm-mark" aria-hidden="true">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <h3 className="order-confirm-title">Order #{orderCode} confirmed</h3>
              <p className="order-confirm-copy">
                We received your Portable Blender order and are preparing it for
                shipment.
              </p>
              <button
                type="button"
                className="btn-cta-black btn-full"
                onClick={() => {
                  onResetOrder();
                  onClose();
                }}
              >
                Continue browsing
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="drawer-empty">
              <p>Your cart is empty.</p>
              <a href="#hero" className="btn-cta-black" onClick={onClose}>
                Choose color &amp; size
              </a>
            </div>
          ) : (
            <>
              <p className="shipping-note">
                {qualifiesForFreeShipping
                  ? 'Free shipping unlocked on this order.'
                  : `Add ${formatUSD(remainingForFreeShipping)} more for free shipping.`}
              </p>

              <ul className="drawer-list">
                {items.map((item) => (
                  <li key={item.key} className="drawer-item">
                    <div className="drawer-thumb-box">
                      <img
                        src={item.image}
                        alt={`${item.name} in ${item.finishName}`}
                        className="drawer-thumb"
                      />
                    </div>
                    <div className="drawer-item-info">
                      <div className="drawer-item-row">
                        <span className="drawer-item-title">{item.name}</span>
                        <button
                          type="button"
                          className="drawer-remove-btn"
                          aria-label={`Remove ${item.finishName} ${item.size}`}
                          onClick={() => onRemove(item.key)}
                        >
                          Remove
                        </button>
                      </div>
                      <p className="drawer-item-meta">
                        {item.finishName} · {item.size}
                      </p>
                      <div className="drawer-item-bottom">
                        <div className="mini-qty-pill">
                          <button
                            type="button"
                            className="mini-qty-btn"
                            aria-label={`Decrease quantity of ${item.finishName}`}
                            onClick={() => onUpdateQty(item.key, -1)}
                          >
                            −
                          </button>
                          <span className="tabular-nums">{item.qty}</span>
                          <button
                            type="button"
                            className="mini-qty-btn"
                            aria-label={`Increase quantity of ${item.finishName}`}
                            onClick={() => onUpdateQty(item.key, 1)}
                          >
                            +
                          </button>
                        </div>
                        <span className="drawer-item-price tabular-nums">
                          {formatUSD(item.price * item.qty)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {!orderCode && items.length > 0 && (
          <div className="drawer-foot">
            <div className="drawer-total-row">
              <span>Subtotal</span>
              <span className="tabular-nums" data-testid="cart-subtotal">
                {formatUSD(subtotal)}
              </span>
            </div>
            <p className="drawer-foot-note">
              {qualifiesForFreeShipping
                ? 'Free shipping applied'
                : 'Shipping calculated at next step'}
            </p>
            <button
              type="button"
              className="btn-cta-black btn-full"
              id="checkout-btn"
              onClick={onCheckout}
            >
              Checkout
            </button>
          </div>
        )}
      </aside>
    </>
  );
}

interface WishlistDrawerProps {
  open: boolean;
  finishes: ProductFinish[];
  productName: string;
  defaultSize: SizeLabel;
  defaultPrice: number;
  onClose: () => void;
  onRemove: (finishId: BlenderFinishId) => void;
  onMoveToCart: (finish: ProductFinish) => void;
}

export function WishlistDrawer({
  open,
  finishes,
  productName,
  defaultSize,
  defaultPrice,
  onClose,
  onRemove,
  onMoveToCart,
}: WishlistDrawerProps) {
  return (
    <>
      <div
        className="drawer-backdrop"
        hidden={!open}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="side-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="wishlist-drawer-title"
        hidden={!open}
      >
        <div className="drawer-head">
          <h2 id="wishlist-drawer-title" className="drawer-heading">
            Favorites{finishes.length > 0 ? ` (${finishes.length})` : ''}
          </h2>
          <button
            type="button"
            className="drawer-close-btn"
            aria-label="Close favorites"
            onClick={onClose}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="drawer-body">
          {finishes.length === 0 ? (
            <div className="drawer-empty">
              <p>No finishes saved to favorites yet.</p>
              <a href="#highlights" className="btn-cta-black" onClick={onClose}>
                Explore finishes
              </a>
            </div>
          ) : (
            <ul className="drawer-list">
              {finishes.map((finish) => (
                <li key={finish.id} className="drawer-item">
                  <div className="drawer-thumb-box">
                    <img
                      src={finish.image}
                      alt={finish.imageAlt}
                      className="drawer-thumb"
                    />
                  </div>
                  <div className="drawer-item-info">
                    <div className="drawer-item-row">
                      <span className="drawer-item-title">{productName}</span>
                      <button
                        type="button"
                        className="drawer-remove-btn"
                        aria-label={`Remove ${finish.name} from favorites`}
                        onClick={() => onRemove(finish.id)}
                      >
                        Remove
                      </button>
                    </div>
                    <p className="drawer-item-meta">
                      {finish.name} · {defaultSize}
                    </p>
                    <div className="drawer-item-bottom">
                      <span className="drawer-item-price tabular-nums">
                        {formatUSD(defaultPrice)}
                      </span>
                      <button
                        type="button"
                        className="btn-card-add"
                        onClick={() => onMoveToCart(finish)}
                      >
                        Add to cart
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </>
  );
}
