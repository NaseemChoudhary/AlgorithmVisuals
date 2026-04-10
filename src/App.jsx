import React, { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import Hero from './components/Hero';
import NaiveDemo from './components/NaiveDemo';
import LPSBuilder from './components/LPSBuilder';
import KMPMatcher from './components/KMPMatcher';
import ComparisonSection from './components/ComparisonSection';
import Playground from './components/Playground';
import './App.css';

function App() {
  const [globalText, setGlobalText] = useState("ABABDABACDABABCABAB");
  const [globalPattern, setGlobalPattern] = useState("ABABCABAB");
  const [theme, setTheme] = useState(() => localStorage.getItem('kmp-theme') || 'dark');

  const handleUpdate = (t, p) => {
    if (t.length > 0 && p.length > 0 && p.length <= t.length) {
      setGlobalText(t);
      setGlobalPattern(p);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      alert("Please ensure the text is longer than the pattern, and both are not empty.");
    }
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('kmp-theme', theme);
  }, [theme]);

  return (
    <main className="app-container">
      <button
        className="theme-toggle"
        onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        aria-label="Toggle light theme"
        title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        {theme === 'dark' ? 'Light' : 'Dark'}
      </button>
      <Hero />
      <div className="content-wrapper">
        <NaiveDemo text={globalText} pattern={globalPattern} />
        <LPSBuilder pattern={globalPattern} />
        <KMPMatcher text={globalText} pattern={globalPattern} />
        <ComparisonSection text={globalText} pattern={globalPattern} />
        <Playground onGlobalUpdate={handleUpdate} />
      </div>
      <footer style={{textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)', fontSize: '0.875rem'}}>
        Built for algorithm visual learners.
      </footer>
    </main>
  );
}

export default App;
