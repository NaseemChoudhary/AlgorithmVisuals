import React, { useMemo } from 'react';
import { runKMPSummary, runNaiveSummary } from '../hooks/useKMPStepper';
import './Algos.css';

export default function ComparisonSection({ text, pattern }) {
  const naive = useMemo(() => runNaiveSummary(text, pattern), [text, pattern]);
  const kmp = useMemo(() => runKMPSummary(text, pattern), [text, pattern]);
  const delta = naive.comparisons - kmp.comparisons;
  const improvement = naive.comparisons > 0 ? Math.round((delta / naive.comparisons) * 100) : 0;

  return (
    <section className="algo-section">
      <div className="algo-header">
        <h2>Naive vs KMP Comparison</h2>
        <p className="algo-description">Same input, different behavior: KMP avoids redundant checks using LPS fallback memory.</p>
      </div>
      <div className="comparison-grid glass-panel">
        <article className="comparison-card">
          <h3>Naive</h3>
          <p>Total comparisons: <strong>{naive.comparisons}</strong></p>
          <p>Repeated text positions: <strong>{naive.repeatedChecks}</strong></p>
        </article>
        <article className="comparison-card">
          <h3>KMP</h3>
          <p>Total comparisons: <strong>{kmp.comparisons}</strong></p>
          <p>LPS-driven skips: <strong>{kmp.skippedComparisons}</strong></p>
        </article>
        <article className="comparison-card comparison-highlight">
          <h3>Efficiency Gain</h3>
          <p>Comparisons saved: <strong>{Math.max(delta, 0)}</strong></p>
          <p>Relative improvement: <strong>{Math.max(improvement, 0)}%</strong></p>
        </article>
      </div>
    </section>
  );
}
