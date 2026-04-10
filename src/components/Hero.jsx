import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, ChevronRight } from 'lucide-react';
import './Hero.css';

export default function Hero() {
  const text = "TEXT";
  const pattern = "PAT";
  
  // A tiny looping state machine to show bouncing back (naive) vs smooth (KMP)
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep(s => (s + 1) % 4);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="hero-section">
      <div className="hero-content">
        <motion.div
           initial={{ opacity: 0, y: -20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.8 }}
        >
          <span className="badge">Algorithm Visualization</span>
          <h1 className="hero-title">Knuth-Morris-Pratt <span className="glow-text">String Matching</span></h1>
          <p className="hero-tagline">
            Find a pattern in text without rechecking characters.
          </p>
        </motion.div>

        <div className="hero-animations">
          {/* Naive Animation Demo */}
          <div className="hero-card glass-panel">
            <div className="card-header">
              <span className="card-title">Naive Approach</span>
              <span className="badge badge-red">Slow & Resets</span>
            </div>
            <div className="animation-track">
              <div className="string-boxes text-boxes">
                {['A', 'B', 'A', 'B', 'C'].map((c, i) => (
                  <div key={`n-t-${i}`} className={`char-cell ${i < step ? 'match' : (step === 3 && i === 3 ? 'mismatch' : 'neutral')}`}>{c}</div>
                ))}
              </div>
              <motion.div 
                className="string-boxes pattern-boxes"
                animate={{ x: step === 3 ? 0 : 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                {['A', 'B', 'A', 'D'].map((c, i) => (
                    <motion.div 
                      key={`n-p-${i}`} 
                      className={`char-cell ${i < step ? 'match' : (i === step && step === 3 ? 'mismatch' : 'inactive')}`}
                      animate={step === 3 && i > 0 && i <= step ? { x: -44 * i, opacity: 0 } : { x: 0, opacity: 1 }}
                    >
                      {c}
                    </motion.div>
                ))}
              </motion.div>
            </div>
          </div>

          {/* KMP Animation Demo */}
          <div className="hero-card glass-panel">
            <div className="card-header">
              <span className="card-title">KMP Algorithm</span>
              <span className="badge badge-green">Smart Skips</span>
            </div>
            <div className="animation-track">
              <div className="string-boxes text-boxes">
                {['A', 'B', 'A', 'B', 'C'].map((c, i) => (
                  <div key={`k-t-${i}`} className={`char-cell ${i < step ? 'match' : (step === 3 && i === 3 ? 'mismatch' : 'neutral')}`}>{c}</div>
                ))}
              </div>
              <motion.div 
                className="string-boxes pattern-boxes"
                animate={{ x: step === 3 ? 44 * 2 : 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              >
                {['A', 'B', 'A', 'D'].map((c, i) => (
                    <motion.div 
                      key={`k-p-${i}`} 
                      className={`char-cell ${(i < step && step < 3) ? 'match' : (i === 3 && step === 3 ? 'mismatch' : (step===3 && i<2 ? 'jump' : 'inactive'))}`}
                    >
                      {c}
                    </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
