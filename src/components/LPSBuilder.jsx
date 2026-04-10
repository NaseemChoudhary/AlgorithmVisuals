import React from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, StepBack, StepForward } from 'lucide-react';
import { useAlgStepper, lpsGenerator } from '../hooks/useKMPStepper';
import './Algos.css';

export default function LPSBuilder({ pattern = "ABABCABAB" }) {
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
        <h2>Introduce LPS (The Game Changer)</h2>
        <p className="algo-description">Instead of resetting to 0, we can use the Longest Proper Prefix which is also a Suffix (LPS) array to securely "jump" forward.</p>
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
            {/* Pattern vs Pattern shift comparison */}
            <div className="string-row" style={{marginBottom: "1rem"}}>
              <div className="char-blocks">
                {pattern.split('').map((char, index) => {
                  let cellState = 'neutral';
                  if (currentStep.type === 'COMPARE') {
                    if (index === currentStep.i) {
                      cellState = currentStep.isMatch ? 'match' : 'mismatch';
                    } else if (index < currentStep.i && index >= currentStep.i - currentStep.len && currentStep.len > 0) {
                      // Highlighting suffix being compared
                      cellState = 'jump';
                    }
                  } else if (currentStep.type === 'MATCH') {
                     if (index === currentStep.i - 1) cellState = 'match';
                  } else if (currentStep.type === 'FALLBACK' || currentStep.type === 'MISMATCH_ZERO') {
                     if (index === currentStep.i) cellState = 'mismatch';
                  }
                  
                  return (
                    <div key={`l-top-${index}`} className={`char-cell ${cellState}`}>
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
                  // Shift offset is normally `i - len` during comparison
                  let offset = 0;
                  if (currentStep.i !== undefined && currentStep.len !== undefined) {
                    offset = currentStep.i - currentStep.len;
                    if (currentStep.type === 'FALLBACK') {
                       // falling back, offset usually increases
                    }
                  }

                  if (currentStep.type === 'COMPARE') {
                    if (index === currentStep.len) {
                      cellState = currentStep.isMatch ? 'match' : 'mismatch';
                    } else if (index < currentStep.len) {
                       cellState = 'jump'; // prefix matching
                    }
                  } else if (currentStep.type === 'MATCH') {
                    if (index === currentStep.len - 1) cellState = 'match';
                  }

                  return (
                    <motion.div 
                      key={`l-btm-${index}`} 
                      className={`char-cell ${cellState}`}
                      animate={{ x: offset * 44 }}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    >
                      {char}
                    </motion.div>
                  );
                })}
              </div>
            </div>
            
            {(currentStep.type === 'FALLBACK' || currentStep.type === 'MISMATCH_ZERO') && (
               <div style={{marginTop: '1rem'}} className="insight-text fade-in">
                  {currentStep.type === 'FALLBACK'
                    ? 'Mismatch: jump len backward to previous reusable border length.'
                    : 'No reusable border exists here, so LPS value becomes 0.'}
               </div>
            )}
            {currentStep.type === 'MATCH' && (
               <div style={{marginTop: '1rem', color: 'var(--color-match)'}} className="insight-text fade-in">
                  Prefix and suffix agree, so reusable border grows by 1.
               </div>
            )}

          </div>
        </div>

        {/* Right side: LPS Table */}
        <div className="lps-table-container glass-panel half-panel flex-col">
            <h3 className="card-title" style={{marginBottom: "1rem"}}>LPS Array</h3>
            <div className="lps-grid">
               <div className="lps-row">
                 <span className="mono">Index:</span>
                 {pattern.split('').map((_, i) => <div key={`i-${i}`} className="lps-cell index-cell">{i}</div>)}
               </div>
               <div className="lps-row">
                 <span className="mono">Char: </span>
                 {pattern.split('').map((c, i) => <div key={`c-${i}`} className="lps-cell char-cell-sm">{c}</div>)}
               </div>
               <div className="lps-row">
                 <span className="mono">LPS:  </span>
                 {pattern.split('').map((_, i) => (
                    <motion.div 
                      key={`lps-val-${i}`} 
                      className="lps-cell val-cell"
                      animate={{
                         backgroundColor: i === (currentStep.i !== undefined ? (currentStep.type === 'MATCH' ? currentStep.i - 1 : currentStep.i) : -1) ? 'rgba(59, 130, 246, 0.4)' : 'transparent',
                         scale: i === (currentStep.type === 'MATCH' ? currentStep.i - 1 : -1) ? [1, 1.2, 1] : 1
                      }}
                    >
                       {currentStep.lps ? currentStep.lps[i] : 0}
                    </motion.div>
                 ))}
               </div>
            </div>
        </div>
      </div>
    </section>
  );
}
