import { ArrowRight, Braces } from 'lucide-react';
import './AlgorithmCatalog.css';

const algorithms = [
  {
    id: 'kmp',
    name: 'Knuth-Morris-Pratt (KMP)',
    category: 'String matching',
    description:
      'Find a pattern in text by reusing previous matches with the LPS table, avoiding redundant comparisons.',
  },
];

export default function AlgorithmCatalog({ onSelect }) {
  return (
    <section className="catalog-page" aria-labelledby="catalog-title">
      <header className="catalog-header">
        <span className="badge">Interactive algorithm visualizations</span>
        <h1 className="catalog-title" id="catalog-title">
          Learn algorithms <span className="glow-text">one step at a time.</span>
        </h1>
        <p className="catalog-intro">
          Choose an algorithm to explore its logic, follow each step, and
          experiment with it yourself.
        </p>
      </header>

      <div className="catalog-section-heading">
        <div>
          <h2>Algorithm library</h2>
          <p>Browse the visualizations currently available.</p>
        </div>
        <span className="catalog-count">{algorithms.length} available</span>
      </div>

      <div className="algorithm-grid">
        {algorithms.map((algorithm) => (
          <button
            className="algorithm-card glass-panel"
            key={algorithm.id}
            onClick={() => onSelect(algorithm.id)}
            type="button"
          >
            <span className="algorithm-card-top">
              <span className="algorithm-icon" aria-hidden="true">
                <Braces size={22} />
              </span>
              <span className="algorithm-category">{algorithm.category}</span>
            </span>
            <span className="algorithm-card-title">{algorithm.name}</span>
            <span className="algorithm-description">{algorithm.description}</span>
            <span className="algorithm-link">
              Explore algorithm
              <ArrowRight size={17} aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>
      <p className="catalog-note">
        More algorithm visualizations will be added to this library over time.
      </p>
    </section>
  );
}