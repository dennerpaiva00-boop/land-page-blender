import { useEffect, useMemo, useState } from 'react';
import { BLENDER_FINISHES, BLENDER_PRODUCT } from './data/catalog';
import { Header } from './components/Header';
import { HeroShowcase } from './components/HeroShowcase';
import { FeaturesSection } from './components/FeaturesSection';
import { BlendCompareSection } from './components/BlendCompareSection';
import { CartDrawer, WishlistDrawer } from './components/Drawers';
import {
  addItemToCart,
  calculateCartTotals,
  clampQuantity,
  getNextFinish,
  removeCartItem,
  toggleWishlistFinish,
  updateCartItemQty,
  type BlenderFinishId,
  type CartItem,
  type ProductFinish,
  type SizeLabel,
} from './utils/store';

const CART_STORAGE_KEY = 'pulse_blender_cart_en_v1';
const WISHLIST_STORAGE_KEY = 'pulse_blender_wishlist_en_v1';

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeFinishId, setActiveFinishId] = useState<BlenderFinishId>(
    BLENDER_FINISHES[0].id
  );
  const [selectedSize, setSelectedSize] = useState<SizeLabel>(
    BLENDER_PRODUCT.sizes[0].label
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStored<CartItem[]>(CART_STORAGE_KEY, [])
  );
  const [wishlistIds, setWishlistIds] = useState<BlenderFinishId[]>(() =>
    readStored<BlenderFinishId[]>(WISHLIST_STORAGE_KEY, [])
  );
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [wishlistOpen, setWishlistOpen] = useState<boolean>(false);
  const [orderCode, setOrderCode] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState<boolean>(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors (e.g. private browsing or restricted file://)
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        WISHLIST_STORAGE_KEY,
        JSON.stringify(wishlistIds)
      );
    } catch {
      // Ignore storage errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCartOpen(false);
        setWishlistOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeFinish = useMemo(
    () =>
      BLENDER_FINISHES.find((f) => f.id === activeFinishId) ??
      BLENDER_FINISHES[0],
    [activeFinishId]
  );

  const nextFinish = useMemo(
    () => getNextFinish(BLENDER_FINISHES, activeFinish.id),
    [activeFinish.id]
  );

  const activeSizeOption = useMemo(
    () =>
      BLENDER_PRODUCT.sizes.find((s) => s.label === selectedSize) ??
      BLENDER_PRODUCT.sizes[0],
    [selectedSize]
  );

  const wishlistedFinishes = useMemo(
    () => BLENDER_FINISHES.filter((f) => wishlistIds.includes(f.id)),
    [wishlistIds]
  );

  const { totalQty } = calculateCartTotals(cart);

  const handleAddToCart = (
    finish: ProductFinish = activeFinish,
    qtyToAdd: number = quantity
  ) => {
    setOrderCode(null);
    setCart((prev) =>
      addItemToCart(
        prev,
        {
          finishId: finish.id,
          finishName: finish.name,
          name: BLENDER_PRODUCT.name,
          size: activeSizeOption.label,
          price: activeSizeOption.price,
          image: finish.image,
        },
        qtyToAdd
      )
    );
    setWishlistOpen(false);
    setCartOpen(true);
  };

  const handleToggleWishlist = (finishId: BlenderFinishId) => {
    setWishlistIds((prev) => toggleWishlistFinish(prev, finishId));
  };

  const handleCheckout = () => {
    setOrderCode(`PL-${1040 + totalQty}`);
    setCart([]);
  };

  return (
    <div className="app-shell">
      <Header
        cartCount={totalQty}
        wishlistCount={wishlistIds.length}
        scrolled={scrolled}
        onOpenCart={() => {
          setWishlistOpen(false);
          setCartOpen(true);
        }}
        onOpenWishlist={() => {
          setCartOpen(false);
          setWishlistOpen(true);
        }}
      />

      <main>
        <HeroShowcase
          product={BLENDER_PRODUCT}
          finishes={BLENDER_FINISHES}
          activeFinish={activeFinish}
          nextFinish={nextFinish}
          selectedSize={selectedSize}
          quantity={quantity}
          isWishlisted={wishlistIds.includes(activeFinish.id)}
          onSelectFinish={setActiveFinishId}
          onSelectSize={setSelectedSize}
          onChangeQuantity={(delta) =>
            setQuantity((prev) => clampQuantity(prev + delta))
          }
          onAddToCart={() => handleAddToCart(activeFinish, quantity)}
          onToggleWishlist={handleToggleWishlist}
        />

        <FeaturesSection
          product={BLENDER_PRODUCT}
          finishes={BLENDER_FINISHES}
          activeFinishId={activeFinish.id}
          onSelectFinish={setActiveFinishId}
        />

        <BlendCompareSection
          product={BLENDER_PRODUCT}
          activeFinish={activeFinish}
          selectedSize={selectedSize}
          selectedPrice={activeSizeOption.price}
          onAddToCart={() => handleAddToCart(activeFinish, 1)}
        />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span className="footer-brand">Pulse</span>
          <span className="footer-note">
            Portable blender · 12-month warranty
          </span>
          <div className="footer-right">
            {import.meta.env.DEV && (
              <a
                className="footer-download-link"
                href="/pulse-portable-blender.html"
                download="pulse-portable-blender.html"
              >
                Download HTML
              </a>
            )}
            <span className="footer-copy">© 2026 Pulse</span>
          </div>
        </div>
      </footer>

      <CartDrawer
        open={cartOpen}
        items={cart}
        orderCode={orderCode}
        onClose={() => setCartOpen(false)}
        onUpdateQty={(key, delta) =>
          setCart((prev) => updateCartItemQty(prev, key, delta))
        }
        onRemove={(key) => setCart((prev) => removeCartItem(prev, key))}
        onCheckout={handleCheckout}
        onResetOrder={() => setOrderCode(null)}
      />

      <WishlistDrawer
        open={wishlistOpen}
        finishes={wishlistedFinishes}
        productName={BLENDER_PRODUCT.name}
        defaultSize={activeSizeOption.label}
        defaultPrice={activeSizeOption.price}
        onClose={() => setWishlistOpen(false)}
        onRemove={handleToggleWishlist}
        onMoveToCart={(finish) => handleAddToCart(finish, 1)}
      />
    </div>
  );
}
