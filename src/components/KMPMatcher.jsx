import React, { useMemo, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, FastForward, StepBack, StepForward } from 'lucide-react';
import { useAlgStepper, kmpGenerator, buildLPSArray } from '../hooks/useKMPStepper';
import './Algos.css';

export default function KMPMatcher({ text = "ABABDABACDABABCABAB", pattern = "ABABCABAB" }) {
  // Pre-calculate LPS for visualization
  const lps = useMemo(() => buildLPSArray(pattern), [pattern]);

  const {
    currentStep,
    isPlaying,
    togglePlay,
    reset,
    stepForward,
    stepBackward,
    setPlaybackSpeed,
    playbackSpeed
  } = useAlgStepper(kmpGenerator, [text, pattern, lps]);

  const [showLps, setShowLps] = useState(true);
  const [showJumps, setShowJumps] = useState(true);
  const [showComparisons, setShowComparisons] = useState(true);
  const [showSkippedRegions, setShowSkippedRegions] = useState(true);
  const [skipArrow, setSkipArrow] = useState(null);

  // Show a skip arrow briefly on JUMP
  useEffect(() => {
    if (showJumps && currentStep && currentStep.type === 'JUMP') {
      const fromJ = currentStep.patternIndex; // wait, jump value handles it
      
      setSkipArrow({
         x1: currentStep.patternShift * 44, // where the pattern was roughly
         x2: (currentStep.textIndex - currentStep.jumpValue) * 44, // where it jumps to
      });
      const timer = setTimeout(() => setSkipArrow(null), 800);
      return () => clearTimeout(timer);
    }
  }, [currentStep, showJumps]);

  if (!currentStep) return null;

  return (
    <section className="algo-section lps-section">
      <div className="algo-header">
        <h2>KMP Matching (Main Engine)</h2>
        <p className="algo-description">Instead of resetting, the pattern efficiently shifts based on the LPS mapping. No character in the text is ever checked twice.</p>
      </div>

      <div className="lps-visualizer glass-panel">
        <div className="visualizer-controls">
           <div className="badges">
              <span className="badge badge-green">Smart Skips Active</span>
              <span className="badge" style={{background: 'var(--bg-tertiary)'}}>Comparisons: {currentStep.comparisons}</span>
              <span className="badge insight-badge">Skipped by LPS: {currentStep.skippedComparisons || 0}</span>
           </div>
           
           <div className="control-buttons">
              <button className="btn btn-secondary" onClick={() => setPlaybackSpeed(s => s === 300 ? 800 : 300)}>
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
          <label><input type="checkbox" checked={showLps} onChange={() => setShowLps((v) => !v)} /> Show LPS</label>
          <label><input type="checkbox" checked={showComparisons} onChange={() => setShowComparisons((v) => !v)} /> Show comparisons</label>
          <label><input type="checkbox" checked={showJumps} onChange={() => setShowJumps((v) => !v)} /> Show jumps</label>
          <label><input type="checkbox" checked={showSkippedRegions} onChange={() => setShowSkippedRegions((v) => !v)} /> Show skipped regions</label>
        </div>

        {/* Display LPS Array Reference */}
        {showLps && <div className="lps-reference" style={{display: 'flex', gap: '4px', margin: '1rem 0', paddingLeft: '80px', justifyContent: 'flex-start'}}>
           <span className="row-label" style={{alignSelf: 'center'}}>LPS:</span>
           {lps.map((val, i) => (
               <div key={`lps-ref-${i}`} className="lps-cell val-cell" style={{fontSize: '0.8rem', width: '40px', background: 'rgba(255,255,255,0.02)'}}>
                  {val}
               </div>
           ))}
        </div>}

        <div className="strings-container">
          <div className="string-row">
            <span className="row-label">TEXT</span>
            <div className="char-blocks">
              {text.split('').map((char, index) => {
                let cellState = 'neutral';
                if (showSkippedRegions && index < currentStep.textIndex && currentStep.type !== 'MATCH_FOUND') {
                    cellState = 'jump'; // skipped / verified chars
                } else if (index === currentStep.textIndex) {
                    if (currentStep.type === 'COMPARE') {
                        cellState = currentStep.isMatch ? 'match' : 'mismatch';
                    }
                }
                
                if (currentStep.type === 'MATCH_FOUND' || currentStep.type === 'DONE') {
                   const shift = currentStep.patternShift || 0;
                   if (index >= shift && index < shift + pattern.length) {
                       cellState = 'match';
                   } else if (index < shift) {
                       cellState = 'jump';
                   }
                }

                return (
                  <div key={`k-txt-${index}`} className={`char-cell ${showComparisons ? cellState : 'neutral'}`}>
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
                let offset = currentStep.patternShift || 0;

                if (currentStep.type === 'COMPARE') {
                    if (index < currentStep.patternIndex) {
                        cellState = 'match';
                    } else if (index === currentStep.patternIndex) {
                        cellState = currentStep.isMatch ? 'match' : 'mismatch';
                    } else {
                        cellState = 'inactive';
                    }
                } else if (currentStep.type === 'MATCH_FOUND' || currentStep.type === 'DONE') {
                    cellState = 'match';
                }

                return (
                  <motion.div 
                    key={`k-pat-${index}`} 
                    className={`char-cell ${showComparisons ? cellState : 'neutral'}`}
                    animate={{ x: offset * 44 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  >
                    {char}
                  </motion.div>
                );
              })}
            </div>
          </div>

        </div>
        {currentStep.type === 'JUMP' && (
          <p className="insight-text">Mismatch with partial match: keep text pointer fixed, jump pattern index with LPS.</p>
        )}
      </div>
    </section>
  );
}
