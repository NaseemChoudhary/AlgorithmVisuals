import React, { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import AlgorithmCatalog from './components/AlgorithmCatalog';
import KMPPage from './components/KMPPage';
import './App.css';

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('kmp-theme') || 'dark');
  const [selectedAlgorithm, setSelectedAlgorithm] = useState(null);

  const showAlgorithm = (algorithm) => {
    setSelectedAlgorithm(algorithm);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
      {selectedAlgorithm !== 'kmp' ? (
        <AlgorithmCatalog onSelect={showAlgorithm} />
      ) : (
        <KMPPage onBack={() => showAlgorithm(null)} />
      )}
      <footer style={{textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)', fontSize: '0.875rem'}}>
        Built for algorithm visual learners.
      </footer>
    </main>
  );
}

export default App;
