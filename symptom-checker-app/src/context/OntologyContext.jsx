import React, { createContext, useContext, useState, useEffect } from 'react';

const OntologyContext = createContext(null);

export function OntologyProvider({ children }) {
  const [knowledge, setKnowledge] = useState({ symptoms: [], profiles: [] });
  const [status, setStatus] = useState('loading'); // loading, loaded, fallback
  const [error, setError] = useState(null);

  // Selected Symptoms Global State
  const [selectedSymptoms, setSelectedSymptoms] = useState(new Set());
  
  useEffect(() => {
    async function init() {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/ontology`);
        if (!response.ok) throw new Error('Failed to fetch from backend API');
        const data = await response.json();
        setKnowledge(data);
        setStatus('loaded');
      } catch (err) {
        console.error("Backend fetch failed, falling back to empty state:", err);
        setError(err.message);
        setStatus('fallback');
      }
    }
    init();
  }, []);

  const toggleSymptom = (id) => {
    setSelectedSymptoms(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const clearSymptoms = () => {
    setSelectedSymptoms(new Set());
  };

  const setSymptoms = (symptomList) => {
    setSelectedSymptoms(new Set(symptomList));
  };

  const value = {
    knowledge,
    status,
    error,
    selectedSymptoms,
    toggleSymptom,
    clearSymptoms,
    setSymptoms
  };

  return (
    <OntologyContext.Provider value={value}>
      {children}
    </OntologyContext.Provider>
  );
}

export const useOntology = () => {
  const context = useContext(OntologyContext);
  if (!context) {
    throw new Error('useOntology must be used within an OntologyProvider');
  }
  return context;
};
