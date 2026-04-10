import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, FastForward, StepBack, StepForward } from 'lucide-react';
import { useAlgStepper, naiveGenerator } from '../hooks/useKMPStepper';
import './Algos.css';

export default function NaiveDemo({ text = "ABABDABACDABABCABAB", pattern = "ABABCABAB" }) {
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
        <p className="algo-description">Every time a mismatch happens, the pattern resets all the way back to the start, checking the same characters again.</p>
      </div>

      <div className="algo-visualizer glass-panel">
        <div className="visualizer-controls">
           <div className="badges">
              <span className="badge badge-red">Comparisons: {currentStep.comparisons}</span>
              <span className="badge insight-badge">Repeated checks: {currentStep.repeatedChecks || 0}</span>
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
          <label><input type="checkbox" checked={showComparisons} onChange={() => setShowComparisons((v) => !v)} /> Show comparisons</label>
          <label><input type="checkbox" checked={showHeatmap} onChange={() => setShowHeatmap((v) => !v)} /> Show text recheck heatmap</label>
        </div>

        <div className="strings-container">
          {/* TEXT ROW */}
          <div className="string-row">
            <span className="row-label">TEXT</span>
            <div className="char-blocks">
              {text.split('').map((char, index) => {
                let cellState = 'neutral';
                if (currentStep.type === 'COMPARE' || currentStep.type === 'MISMATCH_RESET') {
                   // Everything from shift to current is a match, except current which might be a mismatch
                   const shift = currentStep.patternShift;
                   const targetEnd = currentStep.textIndex;

                   if (index >= shift && index < targetEnd) {
                      cellState = 'match';
                   } else if (index === targetEnd) {
                      cellState = currentStep.isMatch ? 'match' : 'mismatch';
                   }
                } else if (currentStep.type === 'MATCH_FOUND' || currentStep.type === 'DONE') {
                    const shift = currentStep.patternShift || 0;
                    if (currentStep.type === 'MATCH_FOUND' && index >= shift && index < shift + pattern.length) {
                       cellState = 'match';
                    }
                }
                const heat = currentStep.textHitMap?.[index] || 0;
                return (
                  <div
                    key={`text-${index}`}
                    className={`char-cell ${showComparisons ? cellState : 'neutral'}`}
                    style={showHeatmap && heat > 1 ? { boxShadow: `0 0 0 ${Math.min(heat, 4)}px rgba(239, 68, 68, 0.18)` } : undefined}
                  >
                    {char}
                  </div>
                );
              })}
            </div>
          </div>

          {/* PATTERN ROW */}
          <div className="string-row">
            <span className="row-label">PATTERN</span>
            <div className="char-blocks">
              {pattern.split('').map((char, index) => {
                let cellState = 'neutral';
                let offset = currentStep.patternShift || 0;
                
                if (currentStep.type === 'COMPARE' || currentStep.type === 'MISMATCH_RESET') {
                    if (index < currentStep.patternIndex) {
                       cellState = 'match';
                    } else if (index === currentStep.patternIndex) {
                       cellState = currentStep.isMatch ? 'match' : 'mismatch';
                    }
                } else if (currentStep.type === 'MATCH_FOUND' || currentStep.type === 'DONE') {
                    if (currentStep.type === 'MATCH_FOUND') {
                      cellState = 'match';
                    }
                }

                return (
                  <motion.div 
                    key={`pat-${index}`} 
                    className={`char-cell ${showComparisons ? cellState : 'neutral'}`}
                    animate={{ x: offset * 44 }} // 40px width + 4px gap
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  >
                    {char}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
        {currentStep.isMatch === false && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="insight-text">
            Mismatch triggers a shift by 1, so many text positions get compared again.
          </motion.p>
        )}
      </div>
    </section>
  );
}
