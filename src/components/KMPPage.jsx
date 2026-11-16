import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  FastForward,
  Pause,
  Play,
  RotateCcw,
  StepBack,
  StepForward,
} from 'lucide-react';
import {
  buildLPSArray,
  kmpGenerator,
  lpsGenerator,
  naiveGenerator,
  runKMPSummary,
  runNaiveSummary,
  useAlgStepper,
} from '../hooks/useKMPStepper';
import './KMPPage.css';

const MotionDiv = motion.div;
const MotionP = motion.p;

const algorithmTabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'visualize', label: 'Visualize' },
  { id: 'compare', label: 'Compare' },
  { id: 'playground', label: 'Playground' },
];

const inputStyle = {
  padding: '12px 16px',
  borderRadius: '8px',
  border: '1px solid var(--chip-border)',
  background: 'var(--bg-primary)',
  color: 'var(--text-primary)',
  fontFamily: 'var(--font-mono)',
  fontSize: '1rem',
};

function Hero() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setStep((current) => (current + 1) % 4), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="hero-section">
      <div className="hero-content">
        <div>
          <span className="badge">Algorithm Visualization</span>
          <h1 className="hero-title">
            Knuth-Morris-Pratt <span className="glow-text">String Matching</span>
          </h1>
          <p className="hero-tagline">
            Find a pattern in text without rechecking characters.
          </p>
        </div>

        <div className="hero-animations">
          <div className="hero-card glass-panel">
            <div className="card-header">
              <span className="card-title">Naive Approach</span>
              <span className="badge badge-red">Slow &amp; Resets</span>
            </div>
            <div className="animation-track">
              <div className="string-boxes text-boxes">
                {['A', 'B', 'A', 'B', 'C'].map((char, index) => (
                  <div
                    key={`naive-text-${index}`}
                    className={`char-cell ${
                      index < step
                        ? 'match'
                        : step === 3 && index === 3
                          ? 'mismatch'
                          : 'neutral'
                    }`}
                  >
                    {char}
                  </div>
                ))}
              </div>
              <MotionDiv
                className="string-boxes pattern-boxes"
                animate={{ x: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                {['A', 'B', 'A', 'D'].map((char, index) => (
                  <MotionDiv
                    key={`naive-pattern-${index}`}
                    className={`char-cell ${
                      index < step
                        ? 'match'
                        : index === step && step === 3
                          ? 'mismatch'
                          : 'inactive'
                    }`}
                    animate={
                      step === 3 && index > 0 && index <= step
                        ? { x: -44 * index, opacity: 0 }
                        : { x: 0, opacity: 1 }
                    }
                  >
                    {char}
                  </MotionDiv>
                ))}
              </MotionDiv>
            </div>
          </div>

          <div className="hero-card glass-panel">
            <div className="card-header">
              <span className="card-title">KMP Algorithm</span>
              <span className="badge badge-green">Smart Skips</span>
            </div>
            <div className="animation-track">
              <div className="string-boxes text-boxes">
                {['A', 'B', 'A', 'B', 'C'].map((char, index) => (
                  <div
                    key={`kmp-text-${index}`}
                    className={`char-cell ${
                      index < step
                        ? 'match'
                        : step === 3 && index === 3
                          ? 'mismatch'
                          : 'neutral'
                    }`}
                  >
                    {char}
                  </div>
                ))}
              </div>
              <MotionDiv
                className="string-boxes pattern-boxes"
                animate={{ x: step === 3 ? 44 * 2 : 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              >
                {['A', 'B', 'A', 'D'].map((char, index) => (
                  <MotionDiv
                    key={`kmp-pattern-${index}`}
                    className={`char-cell ${
                      index < step && step < 3
                        ? 'match'
                        : index === 3 && step === 3
                          ? 'mismatch'
                          : step === 3 && index < 2
                            ? 'jump'
                            : 'inactive'
                    }`}
                  >
                    {char}
                  </MotionDiv>
                ))}
              </MotionDiv>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function NaiveDemo({ text, pattern }) {
  const [showComparisons, setShowComparisons] = useState(true);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const {
    currentStep,
    isPlaying,
    togglePlay,
    reset,
    stepForward,
    stepBackward,
    setPlaybackSpeed,
    playbackSpeed,
  } = useAlgStepper(naiveGenerator, [text, pattern]);

  if (!currentStep) return null;

  return (
    <section className="algo-section">
      <div className="algo-header">
        <h2>Problem Demo (Naive Approach)</h2>
        <p className="algo-description">
          Every time a mismatch happens, the pattern resets all the way back to
          the start, checking the same characters again.
        </p>
      </div>

      <div className="algo-visualizer glass-panel">
        <div className="visualizer-controls">
          <div className="badges">
            <span className="badge badge-red">
              Comparisons: {currentStep.comparisons}
            </span>
            <span className="badge insight-badge">
              Repeated checks: {currentStep.repeatedChecks || 0}
            </span>
          </div>
          <div className="control-buttons">
            <button
              className="btn btn-secondary"
              onClick={() => setPlaybackSpeed((speed) => (speed === 300 ? 800 : 300))}
            >
              <FastForward size={16} /> {playbackSpeed === 300 ? '2x' : '1x'}
            </button>
            <button className="btn btn-secondary" onClick={stepBackward}>
              <StepBack size={16} /> Back
            </button>
            <button className="btn btn-secondary" onClick={stepForward}>
              <StepForward size={16} /> Step
            </button>
            <button className="btn btn-secondary" onClick={reset}>
              <RotateCcw size={16} /> Reset
            </button>
            <button className="btn btn-primary" onClick={togglePlay}>
              {isPlaying ? <Pause size={16} /> : <Play size={16} />}
              {isPlaying ? 'Pause' : 'Play'}
            </button>
          </div>
        </div>

        <div className="toggles-row">
          <label>
            <input
              type="checkbox"
              checked={showComparisons}
              onChange={() => setShowComparisons((visible) => !visible)}
            />{' '}
            Show comparisons
          </label>
          <label>
            <input
              type="checkbox"
              checked={showHeatmap}
              onChange={() => setShowHeatmap((visible) => !visible)}
            />{' '}
            Show text recheck heatmap
          </label>
        </div>

        <div className="strings-container">
          <div className="string-row">
            <span className="row-label">TEXT</span>
            <div className="char-blocks">
              {text.split('').map((char, index) => {
                let cellState = 'neutral';
                if (
                  currentStep.type === 'COMPARE' ||
                  currentStep.type === 'MISMATCH_RESET'
                ) {
                  const shift = currentStep.patternShift;
                  const targetEnd = currentStep.textIndex;
                  if (index >= shift && index < targetEnd) {
                    cellState = 'match';
                  } else if (index === targetEnd) {
                    cellState = currentStep.isMatch ? 'match' : 'mismatch';
                  }
                } else if (
                  currentStep.type === 'MATCH_FOUND' ||
                  currentStep.type === 'DONE'
                ) {
                  const shift = currentStep.patternShift || 0;
                  if (
                    currentStep.type === 'MATCH_FOUND' &&
                    index >= shift &&
                    index < shift + pattern.length
                  ) {
                    cellState = 'match';
                  }
                }

                const heat = currentStep.textHitMap?.[index] || 0;
                return (
                  <div
                    key={`text-${index}`}
                    className={`char-cell ${showComparisons ? cellState : 'neutral'}`}
                    style={
                      showHeatmap && heat > 1
                        ? {
                            boxShadow: `0 0 0 ${Math.min(heat, 4)}px rgba(239, 68, 68, 0.18)`,
                          }
                        : undefined
                    }
                  >
                    {char}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="string-row">
            <span className="row-label">PATTERN</span>
            <div className="char-blocks">
              {pattern.split('').map((char, index) => {
                let cellState = 'neutral';
                const offset = currentStep.patternShift || 0;

                if (
                  currentStep.type === 'COMPARE' ||
                  currentStep.type === 'MISMATCH_RESET'
                ) {
                  if (index < currentStep.patternIndex) {
                    cellState = 'match';
                  } else if (index === currentStep.patternIndex) {
                    cellState = currentStep.isMatch ? 'match' : 'mismatch';
                  }
                } else if (
                  currentStep.type === 'MATCH_FOUND' ||
                  currentStep.type === 'DONE'
                ) {
                  if (currentStep.type === 'MATCH_FOUND') cellState = 'match';
                }

                return (
                  <MotionDiv
                    key={`pattern-${index}`}
                    className={`char-cell ${showComparisons ? cellState : 'neutral'}`}
                    animate={{ x: offset * 44 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  >
                    {char}
                  </MotionDiv>
                );
              })}
            </div>
          </div>
        </div>
        {currentStep.isMatch === false && (
          <MotionP
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="insight-text"
          >
            Mismatch triggers a shift by 1, so many text positions get compared
            again.
          </MotionP>
        )}
      </div>
    </section>
  );
}

function LPSBuilder({ pattern }) {
  const {
    currentStep,
    isPlaying,
    togglePlay,
    reset,
    stepForward,
    stepBackward,
  } = useAlgStepper(lpsGenerator, [pattern]);

  if (!currentStep) return null;

  return (
    <section className="algo-section lps-section">
      <div className="algo-header">
        <h2>Build the LPS table</h2>
        <p className="algo-description">
          The Longest Proper Prefix which is also a Suffix (LPS) table tells KMP
          how far to fall back after a mismatch.
        </p>
      </div>

      <div className="lps-split-screen">
        <div className="lps-visualizer glass-panel half-panel">
          <div className="visualizer-controls">
            <div className="badges">
              <span className="badge badge-blue">LPS Construction</span>
            </div>
            <div className="control-buttons">
              <button className="btn btn-secondary" onClick={stepBackward}>
                <StepBack size={16} /> Back
              </button>
              <button className="btn btn-secondary" onClick={stepForward}>
                <StepForward size={16} /> Step
              </button>
              <button className="btn btn-secondary" onClick={reset}>
                <RotateCcw size={16} /> Reset
              </button>
              <button className="btn btn-primary" onClick={togglePlay}>
                {isPlaying ? <Pause size={16} /> : <Play size={16} />}
              </button>
            </div>
          </div>

          <div className="strings-container lps-strings">
            <div className="string-row lps-pattern-row">
              <div className="char-blocks">
                {pattern.split('').map((char, index) => {
                  let cellState = 'neutral';
                  if (currentStep.type === 'COMPARE') {
                    if (index === currentStep.i) {
                      cellState = currentStep.isMatch ? 'match' : 'mismatch';
                    } else if (
                      index < currentStep.i &&
                      index >= currentStep.i - currentStep.len &&
                      currentStep.len > 0
                    ) {
                      cellState = 'jump';
                    }
                  } else if (currentStep.type === 'MATCH') {
                    if (index === currentStep.i - 1) cellState = 'match';
                  } else if (
                    currentStep.type === 'FALLBACK' ||
                    currentStep.type === 'MISMATCH_ZERO'
                  ) {
                    if (index === currentStep.i) cellState = 'mismatch';
                  }

                  return (
                    <div key={`lps-top-${index}`} className={`char-cell ${cellState}`}>
                      {char}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="string-row">
              <div className="char-blocks">
                {pattern.split('').map((char, index) => {
                  let cellState = 'neutral';
                  const offset =
                    currentStep.i !== undefined && currentStep.len !== undefined
                      ? currentStep.i - currentStep.len
                      : 0;

                  if (currentStep.type === 'COMPARE') {
                    if (index === currentStep.len) {
                      cellState = currentStep.isMatch ? 'match' : 'mismatch';
                    } else if (index < currentStep.len) {
                      cellState = 'jump';
                    }
                  } else if (currentStep.type === 'MATCH') {
                    if (index === currentStep.len - 1) cellState = 'match';
                  }

                  return (
                    <MotionDiv
                      key={`lps-bottom-${index}`}
                      className={`char-cell ${cellState}`}
                      animate={{ x: offset * 44 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    >
                      {char}
                    </MotionDiv>
                  );
                })}
              </div>
            </div>

            {(currentStep.type === 'FALLBACK' ||
              currentStep.type === 'MISMATCH_ZERO') && (
              <div className="insight-text fade-in">
                {currentStep.type === 'FALLBACK'
                  ? 'Mismatch: fall back to the previous reusable border length.'
                  : 'No reusable border exists here, so the LPS value becomes 0.'}
              </div>
            )}
            {currentStep.type === 'MATCH' && (
              <div className="insight-text fade-in lps-match-insight">
                Prefix and suffix agree, so the reusable border grows by 1.
              </div>
            )}
          </div>
        </div>

        <div className="lps-table-container glass-panel half-panel flex-col">
          <h3 className="card-title lps-array-title">LPS Array</h3>
          <div className="lps-grid">
            <div className="lps-row">
              <span className="mono">Index:</span>
              {pattern.split('').map((_, index) => (
                <div key={`index-${index}`} className="lps-cell index-cell">
                  {index}
                </div>
              ))}
            </div>
            <div className="lps-row">
              <span className="mono">Char:</span>
              {pattern.split('').map((char, index) => (
                <div key={`char-${index}`} className="lps-cell char-cell-sm">
                  {char}
                </div>
              ))}
            </div>
            <div className="lps-row">
              <span className="mono">LPS:</span>
              {pattern.split('').map((_, index) => {
                const currentIndex =
                  currentStep.i !== undefined
                    ? currentStep.type === 'MATCH'
                      ? currentStep.i - 1
                      : currentStep.i
                    : -1;
                const isCurrent = index === currentIndex;
                return (
                  <MotionDiv
                    key={`lps-value-${index}`}
                    className="lps-cell val-cell"
                    animate={{
                      backgroundColor: isCurrent
                        ? 'rgba(59, 130, 246, 0.4)'
                        : 'transparent',
                      scale:
                        index ===
                        (currentStep.type === 'MATCH' ? currentStep.i - 1 : -1)
                          ? [1, 1.2, 1]
                          : 1,
                    }}
                  >
                    {currentStep.lps ? currentStep.lps[index] : 0}
                  </MotionDiv>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function KMPMatcher({ text, pattern }) {
  const lps = useMemo(() => buildLPSArray(pattern), [pattern]);
  const {
    currentStep,
    isPlaying,
    togglePlay,
    reset,
    stepForward,
    stepBackward,
    setPlaybackSpeed,
    playbackSpeed,
  } = useAlgStepper(kmpGenerator, [text, pattern, lps]);
  const [showLps, setShowLps] = useState(true);
  const [showComparisons, setShowComparisons] = useState(true);
  const [showSkippedRegions, setShowSkippedRegions] = useState(true);

  if (!currentStep) return null;

  return (
    <section className="algo-section lps-section">
      <div className="algo-header">
        <h2>KMP Matching</h2>
        <p className="algo-description">
          KMP uses the LPS table to shift the pattern intelligently instead of
          resetting, avoiding redundant text comparisons.
        </p>
      </div>

      <div className="lps-visualizer glass-panel">
        <div className="visualizer-controls">
          <div className="badges">
            <span className="badge badge-green">Smart Skips Active</span>
            <span className="badge kmp-count-badge">
              Comparisons: {currentStep.comparisons}
            </span>
            <span className="badge insight-badge">
              Skipped by LPS: {currentStep.skippedComparisons || 0}
            </span>
          </div>
          <div className="control-buttons">
            <button
              className="btn btn-secondary"
              onClick={() => setPlaybackSpeed((speed) => (speed === 300 ? 800 : 300))}
            >
              <FastForward size={16} /> {playbackSpeed === 300 ? '2x' : '1x'}
            </button>
            <button className="btn btn-secondary" onClick={stepBackward}>
              <StepBack size={16} /> Back
            </button>
            <button className="btn btn-secondary" onClick={stepForward}>
              <StepForward size={16} /> Step
            </button>
            <button className="btn btn-secondary" onClick={reset}>
              <RotateCcw size={16} /> Reset
            </button>
            <button className="btn btn-primary" onClick={togglePlay}>
              {isPlaying ? <Pause size={16} /> : <Play size={16} />}
              {isPlaying ? 'Pause' : 'Play'}
            </button>
          </div>
        </div>

        <div className="toggles-row">
          <label>
            <input
              type="checkbox"
              checked={showLps}
              onChange={() => setShowLps((visible) => !visible)}
            />{' '}
            Show LPS
          </label>
          <label>
            <input
              type="checkbox"
              checked={showComparisons}
              onChange={() => setShowComparisons((visible) => !visible)}
            />{' '}
            Show comparisons
          </label>
          <label>
            <input
              type="checkbox"
              checked={showSkippedRegions}
              onChange={() => setShowSkippedRegions((visible) => !visible)}
            />{' '}
            Show skipped regions
          </label>
        </div>

        {showLps && (
          <div className="lps-reference">
            <span className="row-label">LPS:</span>
            {lps.map((value, index) => (
              <div key={`lps-reference-${index}`} className="lps-cell val-cell">
                {value}
              </div>
            ))}
          </div>
        )}

        <div className="strings-container">
          <div className="string-row">
            <span className="row-label">TEXT</span>
            <div className="char-blocks">
              {text.split('').map((char, index) => {
                let cellState = 'neutral';
                if (
                  showSkippedRegions &&
                  index < currentStep.textIndex &&
                  currentStep.type !== 'MATCH_FOUND'
                ) {
                  cellState = 'jump';
                } else if (index === currentStep.textIndex) {
                  if (currentStep.type === 'COMPARE') {
                    cellState = currentStep.isMatch ? 'match' : 'mismatch';
                  }
                }

                if (
                  currentStep.type === 'MATCH_FOUND' ||
                  currentStep.type === 'DONE'
                ) {
                  const shift = currentStep.patternShift || 0;
                  if (index >= shift && index < shift + pattern.length) {
                    cellState = 'match';
                  } else if (index < shift) {
                    cellState = 'jump';
                  }
                }

                return (
                  <div
                    key={`kmp-text-${index}`}
                    className={`char-cell ${showComparisons ? cellState : 'neutral'}`}
                  >
                    {char}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="string-row">
            <span className="row-label">PATTERN</span>
            <div className="char-blocks">
              {pattern.split('').map((char, index) => {
                let cellState = 'neutral';
                const offset = currentStep.patternShift || 0;
                if (currentStep.type === 'COMPARE') {
                  if (index < currentStep.patternIndex) {
                    cellState = 'match';
                  } else if (index === currentStep.patternIndex) {
                    cellState = currentStep.isMatch ? 'match' : 'mismatch';
                  } else {
                    cellState = 'inactive';
                  }
                } else if (
                  currentStep.type === 'MATCH_FOUND' ||
                  currentStep.type === 'DONE'
                ) {
                  cellState = 'match';
                }

                return (
                  <MotionDiv
                    key={`kmp-pattern-${index}`}
                    className={`char-cell ${showComparisons ? cellState : 'neutral'}`}
                    animate={{ x: offset * 44 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  >
                    {char}
                  </MotionDiv>
                );
              })}
            </div>
          </div>
        </div>
        {currentStep.type === 'JUMP' && (
          <p className="insight-text">
            Mismatch with partial match: keep the text pointer fixed and use LPS
            to move the pattern index.
          </p>
        )}
      </div>
    </section>
  );
}

function ComparisonSection({ text, pattern }) {
  const naive = useMemo(() => runNaiveSummary(text, pattern), [text, pattern]);
  const kmp = useMemo(() => runKMPSummary(text, pattern), [text, pattern]);
  const delta = naive.comparisons - kmp.comparisons;
  const improvement =
    naive.comparisons > 0 ? Math.round((delta / naive.comparisons) * 100) : 0;

  return (
    <section className="algo-section">
      <div className="algo-header">
        <h2>Naive vs KMP</h2>
        <p className="algo-description">
          With the same input, KMP avoids repeated checks using LPS fallback
          memory.
        </p>
      </div>
      <div className="comparison-grid glass-panel">
        <article className="comparison-card">
          <h3>Naive</h3>
          <p>
            Total comparisons: <strong>{naive.comparisons}</strong>
          </p>
          <p>
            Repeated text positions: <strong>{naive.repeatedChecks}</strong>
          </p>
        </article>
        <article className="comparison-card">
          <h3>KMP</h3>
          <p>
            Total comparisons: <strong>{kmp.comparisons}</strong>
          </p>
          <p>
            LPS-driven skips: <strong>{kmp.skippedComparisons}</strong>
          </p>
        </article>
        <article className="comparison-card comparison-highlight">
          <h3>Efficiency Gain</h3>
          <p>
            Comparisons saved: <strong>{Math.max(delta, 0)}</strong>
          </p>
          <p>
            Relative improvement: <strong>{Math.max(improvement, 0)}%</strong>
          </p>
        </article>
      </div>
    </section>
  );
}

function Playground({ onApply }) {
  const [localText, setLocalText] = useState('AABAACAADAABAABA');
  const [localPattern, setLocalPattern] = useState('AABA');
  const presets = [
    { label: 'Default Demo', text: 'ABABDABACDABABCABAB', pattern: 'ABABCABAB' },
    { label: 'Worst for Naive', text: 'AAAAAAAAAAAAAB', pattern: 'AAAAB' },
    { label: 'Many Overlaps', text: 'AABAACAADAABAABA', pattern: 'AABA' },
  ];

  return (
    <section className="algo-section playground-section">
      <div className="algo-header">
        <h2>Interactive Playground</h2>
        <p className="algo-description">
          Enter your own text and pattern or start with a preset.
        </p>
      </div>

      <div className="glass-panel playground-panel">
        <div className="toggles-row">
          {presets.map((preset) => (
            <button
              key={preset.label}
              className="btn btn-secondary"
              onClick={() => {
                setLocalText(preset.text);
                setLocalPattern(preset.pattern);
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="form-group">
          <label htmlFor="playground-text">Enter Text</label>
          <input
            id="playground-text"
            type="text"
            value={localText}
            onChange={(event) => setLocalText(event.target.value)}
            style={inputStyle}
          />
        </div>
        <div className="form-group">
          <label htmlFor="playground-pattern">Enter Pattern</label>
          <input
            id="playground-pattern"
            type="text"
            value={localPattern}
            onChange={(event) => setLocalPattern(event.target.value)}
            style={inputStyle}
          />
        </div>
        <button
          className="btn btn-primary playground-submit"
          onClick={() => onApply(localText.toUpperCase(), localPattern.toUpperCase())}
        >
          Visualize Changes
        </button>
      </div>
    </section>
  );
}

export default function KMPPage({ onBack }) {
  const [text, setText] = useState('ABABDABACDABABCABAB');
  const [pattern, setPattern] = useState('ABABCABAB');
  const [activeTab, setActiveTab] = useState('overview');

  const applyInput = (nextText, nextPattern) => {
    if (
      nextText.length === 0 ||
      nextPattern.length === 0 ||
      nextPattern.length > nextText.length
    ) {
      alert('Please ensure the text is longer than the pattern, and both are not empty.');
      return;
    }

    setText(nextText);
    setPattern(nextPattern);
    setActiveTab('visualize');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTabKeyDown = (event, currentIndex) => {
    let nextIndex;
    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % algorithmTabs.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + algorithmTabs.length) % algorithmTabs.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = algorithmTabs.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    const nextTab = algorithmTabs[nextIndex].id;
    setActiveTab(nextTab);
    document.getElementById(`kmp-tab-${nextTab}`)?.focus();
  };

  const handleBack = () => {
    onBack();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <button className="algorithm-back" onClick={handleBack} type="button">
        <ArrowLeft size={16} aria-hidden="true" />
        All algorithms
      </button>

      <div className="algorithm-workspace">
        <div className="algorithm-tabs" role="tablist" aria-label="KMP learning sections">
          {algorithmTabs.map((tab, index) => (
            <button
              key={tab.id}
              id={`kmp-tab-${tab.id}`}
              className="algorithm-tab"
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls="kmp-tab-panel"
              tabIndex={activeTab === tab.id ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div
          id="kmp-tab-panel"
          className="algorithm-tab-panel"
          role="tabpanel"
          aria-labelledby={`kmp-tab-${activeTab}`}
          tabIndex={0}
        >
          {activeTab === 'overview' && <Hero />}
          {activeTab === 'visualize' && (
            <>
              <LPSBuilder pattern={pattern} />
              <KMPMatcher text={text} pattern={pattern} />
            </>
          )}
          {activeTab === 'compare' && (
            <>
              <NaiveDemo text={text} pattern={pattern} />
              <ComparisonSection text={text} pattern={pattern} />
            </>
          )}
          {activeTab === 'playground' && <Playground onApply={applyInput} />}
        </div>
      </div>
    </>
  );
}
