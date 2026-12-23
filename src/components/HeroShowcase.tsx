import { useEffect, useRef, useState } from 'react';
import {
  formatUSD,
  type BlenderFinishId,
  type ProductFinish,
  type SingleProductData,
  type SizeLabel,
} from '../utils/store';

interface HeroShowcaseProps {
  product: SingleProductData;
  finishes: ProductFinish[];
  activeFinish: ProductFinish;
  nextFinish: ProductFinish;
  selectedSize: SizeLabel;
  quantity: number;
  isWishlisted: boolean;
  onSelectFinish: (finishId: BlenderFinishId) => void;
  onSelectSize: (size: SizeLabel) => void;
  onChangeQuantity: (delta: number) => void;
  onAddToCart: () => void;
  onToggleWishlist: (finishId: BlenderFinishId) => void;
}

export function HeroShowcase({
  product,
  finishes,
  activeFinish,
  nextFinish,
  selectedSize,
  quantity,
  isWishlisted,
  onSelectFinish,
  onSelectSize,
  onChangeQuantity,
  onAddToCart,
  onToggleWishlist,
}: HeroShowcaseProps) {
  const [copied, setCopied] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const copiedTimerRef = useRef<number | null>(null);

  const sizeOption =
    product.sizes.find((s) => s.label === selectedSize) ?? product.sizes[0];

  useEffect(() => {
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stage = stageRef.current;
    const tiltEl = tiltRef.current;
    if (!stage || !tiltEl || prefersReduced) return;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const animate = () => {
      currentX += (targetX - currentX) * 0.1;
      currentY += (targetY - currentY) * 0.1;
      tiltEl.style.transform = `perspective(1200px) rotateX(${currentX.toFixed(2)}deg) rotateY(${currentY.toFixed(2)}deg)`;
      if (
        Math.abs(targetX - currentX) > 0.02 ||
        Math.abs(targetY - currentY) > 0.02
      ) {
        rafId = requestAnimationFrame(animate);
      } else {
        rafId = 0;
      }
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(animate);
    };

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetY = nx * 8;
      targetX = -ny * 5;
      schedule();
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      schedule();
    };

    stage.addEventListener('pointermove', onMove, { passive: true });
    stage.addEventListener('pointerleave', onLeave, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  const handleShare = async () => {
    const shareUrl = `${window.location.href.split('#')[0]}#${activeFinish.id}`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
    } catch {
      // Clipboard API may be blocked under file:// or sandboxed frames
    }
    setCopied(true);
    if (copiedTimerRef.current !== null) {
      window.clearTimeout(copiedTimerRef.current);
    }
    copiedTimerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 1800);
  };

  const fullStars = Math.round(product.rating);

  return (
    <section id="hero" className="hero-split">
      <div className="container hero-layout">
        {/* Left Column: Single Product Details & Purchase Module */}
        <div className="hero-info">
          <h1 className="hero-product-title" data-testid="hero-title">
            {product.name}
          </h1>

          <div
            className="hero-rating"
            aria-label={`Rated ${product.rating.toFixed(1)} out of 5 stars`}
          >
            <span className="stars-row" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((star) => (
                <svg
                  key={star}
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill={star <= fullStars ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              ))}
            </span>
            <span className="rating-text tabular-nums">
              {product.rating.toFixed(1)} · {product.reviewCount} reviews
            </span>
          </div>

          <p className="hero-price tabular-nums" data-testid="hero-price">
            {formatUSD(sizeOption.price)}
          </p>

          <p className="hero-desc">{product.description}</p>

          <div
            className="hero-sizes"
            role="radiogroup"
            aria-label="Select jar capacity"
          >
            {product.sizes.map((opt) => {
              const isSelected = opt.label === sizeOption.label;
              return (
                <button
                  key={opt.label}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`size-tab${isSelected ? ' is-active' : ''}`}
                  onClick={() => onSelectSize(opt.label)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="hero-buy-row">
            <div className="qty-pill" role="group" aria-label="Quantity">
              <button
                type="button"
                className="qty-step-btn"
                aria-label="Decrease quantity"
                onClick={() => onChangeQuantity(-1)}
              >
                −
              </button>
              <span className="qty-value tabular-nums" data-testid="hero-qty">
                {quantity}
              </span>
              <button
                type="button"
                className="qty-step-btn"
                aria-label="Increase quantity"
                onClick={() => onChangeQuantity(1)}
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="btn-cta-black"
              id="hero-add-to-cart"
              onClick={onAddToCart}
            >
              Add to cart
            </button>

            <button
              type="button"
              className={`hero-icon-action${isWishlisted ? ' is-wishlisted' : ''}`}
              aria-pressed={isWishlisted}
              aria-label={
                isWishlisted
                  ? `Remove ${activeFinish.name} from favorites`
                  : `Save ${activeFinish.name} to favorites`
              }
              onClick={() => onToggleWishlist(activeFinish.id)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill={isWishlisted ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </button>

            <button
              type="button"
              className="hero-icon-action"
              aria-label="Share product link"
              onClick={handleShare}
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
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
              </svg>
            </button>
          </div>

          <div className="hero-meta-line" data-testid="hero-finish-meta">
            <span>
              {activeFinish.name} · {product.metaHighlights.join(' · ')}
            </span>
            {copied && (
              <span className="share-confirm" role="status">
                · Link copied
              </span>
            )}
          </div>
        </div>

        {/* Center Column: Portable Blender Floating Over Diagonal Split */}
        <div className="hero-product-stage" ref={stageRef}>
          <div className="hero-tilt-wrap" ref={tiltRef}>
            <img
              key={activeFinish.id}
              src={activeFinish.image}
              alt={activeFinish.imageAlt}
              className="hero-product-img"
              style={{ transform: `scale(${sizeOption.scale})` }}
            />
          </div>
        </div>

        {/* Right Column: Color Switcher Rail + Next Finish Floating Preview Card */}
        <aside className="hero-rail" aria-label="Colors and sections">
          <div className="rail-menu">
            <h2 className="rail-heading">Colors</h2>
            <ul className="rail-list">
              {finishes.map((finish) => {
                const isActive = finish.id === activeFinish.id;
                return (
                  <li key={finish.id}>
                    <button
                      type="button"
                      className={`rail-link rail-color-btn${isActive ? ' is-active' : ''}`}
                      onClick={() => onSelectFinish(finish.id)}
                      aria-current={isActive ? 'true' : undefined}
                    >
                      <span>{finish.name}</span>
                      <span
                        className="finish-swatch-dot"
                        style={{ backgroundColor: finish.swatchHex }}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
              <li>
                <a href="#highlights" className="rail-link">
                  Highlights
                </a>
              </li>
              <li>
                <a href="#results" className="rail-link">
                  Specs
                </a>
              </li>
            </ul>
          </div>

          <button
            type="button"
            className="cross-sell-card"
            id="next-finish-btn"
            onClick={() => onSelectFinish(nextFinish.id)}
            aria-label={`View in ${nextFinish.name}`}
          >
            <div className="cross-sell-media">
              <img
                src={nextFinish.image}
                alt={nextFinish.imageAlt}
                className="cross-sell-img"
              />
            </div>
            <div className="cross-sell-bar">
              <span>Try {nextFinish.name}</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </div>
          </button>
        </aside>
      </div>
    </section>
  );
}
