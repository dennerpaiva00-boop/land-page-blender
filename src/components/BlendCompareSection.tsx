import { useRef, useState } from 'react';
import {
  clampSplitPercent,
  formatUSD,
  type ProductFinish,
  type SingleProductData,
  type SizeLabel,
} from '../utils/store';
import { BLEND_MEDIA } from '../data/catalog';

interface BlendCompareSectionProps {
  product: SingleProductData;
  activeFinish: ProductFinish;
  selectedSize: SizeLabel;
  selectedPrice: number;
  onAddToCart: () => void;
}

export function BlendCompareSection({
  product,
  activeFinish,
  selectedSize,
  selectedPrice,
  onAddToCart,
}: BlendCompareSectionProps) {
  const [splitPct, setSplitPct] = useState(50);
  const [animateSplit, setAnimateSplit] = useState(false);
  const isDraggingRef = useRef(false);

  const updateSplit = (pct: number, animate: boolean) => {
    setAnimateSplit(animate);
    setSplitPct(clampSplitPercent(pct));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Fallback safely on browsers with limited pointer capture
    }
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  return (
    <section id="results" className="thermal-section">
      <div className="container thermal-layout">
        <div
          className="thermal-slider-wrap"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div className="thermal-layer">
            <img
              src={BLEND_MEDIA.after}
              alt="Portable blender filled with smooth creamy green smoothie after blending for 40 seconds"
              className="thermal-img blend-img-after"
            />
          </div>

          <div
            className="thermal-layer"
            style={{
              clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
              WebkitClipPath: `inset(0 ${100 - splitPct}% 0 0)`,
              transition: animateSplit
                ? 'clip-path 340ms cubic-bezier(0.22, 1, 0.36, 1)'
                : 'none',
            }}
          >
            <img
              src={BLEND_MEDIA.before}
              alt="Portable blender filled with whole spinach, sliced banana, berries, and ice before blending"
              className="thermal-img blend-img-before"
            />
          </div>

          <div
            className="thermal-handle"
            role="slider"
            tabIndex={0}
            aria-label="Compare ingredients before and after blending"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(splitPct)}
            style={{
              left: `clamp(22px, ${splitPct}%, calc(100% - 22px))`,
              transition: animateSplit
                ? 'left 340ms cubic-bezier(0.22, 1, 0.36, 1)'
                : 'none',
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') updateSplit(splitPct - 8, true);
              if (e.key === 'ArrowRight') updateSplit(splitPct + 8, true);
            }}
          >
            <div className="thermal-line" />
            <div className="thermal-knob" aria-hidden="true">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="15 18 21 12 15 6" />
                <polyline points="9 6 3 12 9 18" />
              </svg>
            </div>
          </div>
        </div>

        <div className="thermal-content">
          <h2 className="section-heading">From whole fruit to smooth.</h2>
          <p className="section-lead">
            Drag the slider to compare before and after a single 40-second cycle
            with frozen berries, greens, and ice.
          </p>

          <div
            className="segmented-tabs"
            role="tablist"
            aria-label="Switch comparison view"
          >
            <button
              type="button"
              role="tab"
              aria-selected={splitPct >= 96}
              className={`seg-tab${splitPct >= 96 ? ' is-active' : ''}`}
              onClick={() => updateSplit(100, true)}
            >
              Before
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={splitPct <= 4}
              className={`seg-tab${splitPct <= 4 ? ' is-active' : ''}`}
              onClick={() => updateSplit(0, true)}
            >
              Ready in 40s
            </button>
          </div>

          <dl className="specs-table">
            {product.specs.map((spec) => (
              <div key={spec.label} className="specs-row">
                <dt className="specs-key">{spec.label}</dt>
                <dd className="specs-val">{spec.value}</dd>
              </div>
            ))}
          </dl>

          <div className="compare-cta-wrap">
            <button
              type="button"
              className="btn-cta-black"
              onClick={onAddToCart}
            >
              Buy {activeFinish.name} ({selectedSize}) — {formatUSD(selectedPrice)}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
