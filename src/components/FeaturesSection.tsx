import {
  formatUSD,
  type BlenderFinishId,
  type ProductFinish,
  type SingleProductData,
} from '../utils/store';

interface FeaturesSectionProps {
  product: SingleProductData;
  finishes: ProductFinish[];
  activeFinishId: BlenderFinishId;
  onSelectFinish: (finishId: BlenderFinishId) => void;
}

export function FeaturesSection({
  product,
  finishes,
  activeFinishId,
  onSelectFinish,
}: FeaturesSectionProps) {
  const startingPrice = Math.min(...product.sizes.map((s) => s.price));

  return (
    <section id="highlights" className="collection-section">
      <div className="container">
        <div className="section-head">
          <h2 className="section-heading">Built to go anywhere</h2>
          <p className="section-lead">
            From your kitchen counter to the gym, office, or weekend trip. One
            compact blender designed to replace bulky appliances on busy days.
          </p>
        </div>

        <div className="features-grid">
          {product.features.map((item) => (
            <article key={item.title} className="feature-card">
              <span className="feature-metric tabular-nums">{item.metric}</span>
              <h3 className="feature-title">{item.title}</h3>
              <p className="feature-desc">{item.description}</p>
            </article>
          ))}
        </div>

        <div className="finishes-strip-head">
          <h3 className="finishes-strip-title">Choose your finish</h3>
          <span className="finishes-strip-price tabular-nums">
            Starting at {formatUSD(startingPrice)}
          </span>
        </div>

        <div className="finishes-grid">
          {finishes.map((finish) => {
            const isSelected = finish.id === activeFinishId;
            return (
              <button
                key={finish.id}
                type="button"
                className={`finish-card${isSelected ? ' is-selected' : ''}`}
                onClick={() => {
                  onSelectFinish(finish.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-pressed={isSelected}
              >
                <div className="finish-card-media">
                  <img
                    src={finish.image}
                    alt={finish.imageAlt}
                    className="product-card-img"
                  />
                </div>
                <div className="finish-card-info">
                  <div className="finish-card-row">
                    <span className="finish-card-name">{finish.name}</span>
                    <span
                      className="finish-swatch-dot"
                      style={{ backgroundColor: finish.swatchHex }}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="finish-card-tagline">{finish.tagline}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
