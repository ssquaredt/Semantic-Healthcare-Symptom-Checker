import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Activity, Stethoscope, BookOpen, Moon, Sun } from 'lucide-react';
import { OntologyProvider } from './context/OntologyContext';
import DashboardPage from './pages/DashboardPage';
import SymptomCheckerPage from './pages/SymptomCheckerPage';
import OntologyTracePage from './pages/OntologyTracePage';

function Navigation() {
  const location = useLocation();
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  return (
    <header className="app-header">
      <Link to="/" className="header-brand">
        <Activity size={28} color="var(--primary)" />
        <h1>Semantic Health</h1>
      </Link>
      <nav className="header-nav">
        <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
          Dashboard
        </Link>
        <Link to="/check" className={`nav-link ${location.pathname === '/check' ? 'active' : ''}`}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Stethoscope size={18} />
            Symptom Checker
          </span>
        </Link>
        <Link to="/trace" className={`nav-link ${location.pathname === '/trace' ? 'active' : ''}`}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <BookOpen size={18} />
            Knowledge Base
          </span>
        </Link>
        <button onClick={toggleTheme} className="btn btn-ghost" style={{ padding: '0.4rem', borderRadius: '50%' }}>
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
      </nav>
    </header>
  );
}

function App() {
  return (
    <OntologyProvider>
      <Router>
        <Navigation />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/check" element={<SymptomCheckerPage />} />
            <Route path="/trace" element={<OntologyTracePage />} />
          </Routes>
        </main>
        <Toaster position="top-right" />
      </Router>
    </OntologyProvider>
  );
}

export default App;
