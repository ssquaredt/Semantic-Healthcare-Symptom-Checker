import React, { createContext, useContext, useState, useEffect } from 'react';
import { loadOntology, fallbackKnowledge } from '../services/ontologyParser';

const OntologyContext = createContext(null);

export function OntologyProvider({ children }) {
  const [knowledge, setKnowledge] = useState(fallbackKnowledge);
  const [status, setStatus] = useState('loading'); // loading, loaded, fallback
  const [error, setError] = useState(null);

  // Selected Symptoms Global State
  const [selectedSymptoms, setSelectedSymptoms] = useState(new Set());
  
  useEffect(() => {
    async function init() {
      const result = await loadOntology();
      setKnowledge(result.data);
      setStatus(result.status);
      setError(result.error);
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

export function useOntology() {
  const context = useContext(OntologyContext);
  if (!context) {
    throw new Error('useOntology must be used within an OntologyProvider');
  }
  return context;
}
