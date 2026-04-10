import React, { useState } from 'react';
import { motion } from 'framer-motion';

export default function Playground({ onGlobalUpdate }) {
  const [localText, setLocalText] = useState("AABAACAADAABAABA");
  const [localPattern, setLocalPattern] = useState("AABA");
  const presets = [
    { label: 'Default Demo', text: 'ABABDABACDABABCABAB', pattern: 'ABABCABAB' },
    { label: 'Worst for Naive', text: 'AAAAAAAAAAAAAB', pattern: 'AAAAB' },
    { label: 'Many Overlaps', text: 'AABAACAADAABAABA', pattern: 'AABA' },
  ];

  const handleApply = () => {
    onGlobalUpdate(localText.toUpperCase(), localPattern.toUpperCase());
  };

  return (
    <section className="algo-section" style={{maxWidth: '800px', marginBottom: '4rem'}}>
      <div className="algo-header">
        <h2>Interactive Playground</h2>
        <p className="algo-description">Test your own custom text and patterns to see how Naive vs KMP handles them.</p>
      </div>

      <div className="glass-panel" style={{padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem'}}>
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
          <div className="form-group" style={{display: 'flex', flexDirection: 'column', gap: '0.5rem'}}>
             <label style={{color: 'var(--text-secondary)', fontWeight: 600}}>Enter Text</label>
             <input 
               type="text" 
               value={localText} 
               onChange={(e) => setLocalText(e.target.value)}
               style={{
                  padding: '12px 16px',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.1)',
                  background: 'rgba(0,0,0,0.2)',
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '1rem',
                  outline: 'none'
               }}
             />
          </div>
          <div className="form-group" style={{display: 'flex', flexDirection: 'column', gap: '0.5rem'}}>
             <label style={{color: 'var(--text-secondary)', fontWeight: 600}}>Enter Pattern</label>
             <input 
               type="text" 
               value={localPattern} 
               onChange={(e) => setLocalPattern(e.target.value)}
               style={{
                  padding: '12px 16px',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.1)',
                  background: 'rgba(0,0,0,0.2)',
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '1rem',
                  outline: 'none'
               }}
             />
          </div>
          <button 
             className="btn btn-primary" 
             style={{padding: '12px', fontSize: '1rem', marginTop: '1rem'}}
             onClick={handleApply}
          >
             Visualize Changes
          </button>
      </div>
    </section>
  );
}
