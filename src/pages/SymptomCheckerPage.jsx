import React, { useState, useMemo } from 'react';
import { Search, X, CheckCircle, AlertTriangle, Info, Printer } from 'lucide-react';
import { useOntology } from '../context/OntologyContext';

export default function SymptomCheckerPage() {
  const { knowledge, selectedSymptoms, toggleSymptom, clearSymptoms } = useOntology();
  const [searchTerm, setSearchTerm] = useState('');
  
  // Patient Meta State
  const [patientId, setPatientId] = useState('DemoPatient_01');
  const [duration, setDuration] = useState('3-5 days');
  
  // Analysis State
  const [results, setResults] = useState(null);

  // Filter symptoms based on search
  const filteredSymptoms = useMemo(() => {
    return knowledge.symptoms.filter(s => 
      s.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [knowledge.symptoms, searchTerm]);

  const handleAnalyze = () => {
    const selected = Array.from(selectedSymptoms);
    
    const analyzedResults = knowledge.profiles.map(profile => {
      const matched = profile.requiredSymptoms.filter(sym => selectedSymptoms.has(sym));
      const missing = profile.requiredSymptoms.filter(sym => !selectedSymptoms.has(sym));
      const score = profile.requiredSymptoms.length ? matched.length / profile.requiredSymptoms.length : 0;
      
      return {
        ...profile,
        matched,
        missing,
        score,
        inferred: missing.length === 0 && matched.length > 0
      };
    })
    .filter(result => result.score > 0 || selected.length === 0)
    .sort((a, b) => {
      if (b.inferred !== a.inferred) return Number(b.inferred) - Number(a.inferred);
      if (b.score !== a.score) return b.score - a.score;
      const weight = (u) => ({ High: 3, Medium: 2, Low: 1 }[u] || 0);
      return weight(b.urgency) - weight(a.urgency);
    });

    setResults(analyzedResults);
  };

  const handleClear = () => {
    clearSymptoms();
    setResults(null);
    setSearchTerm('');
  };

  const handlePrint = () => {
    window.print();
  };

  const getSymptomLabel = (id) => {
    const sym = knowledge.symptoms.find(s => s.id === id);
    return sym ? sym.label : id;
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(350px, 1fr) minmax(400px, 1.5fr)', gap: '2rem', alignItems: 'start' }}>
      
      {/* Left Sidebar: Inputs & Symptoms */}
      <section className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>Patient Case</h2>
          <button className="btn btn-ghost" onClick={handleClear} style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
            Clear All
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="input-group">
            <label className="input-label">Patient ID</label>
            <input 
              type="text" 
              className="input-field" 
              value={patientId} 
              onChange={e => setPatientId(e.target.value)} 
            />
          </div>
          <div className="input-group">
            <label className="input-label">Duration</label>
            <select className="input-field" value={duration} onChange={e => setDuration(e.target.value)}>
              <option value="1-2 days">1-2 days</option>
              <option value="3-5 days">3-5 days</option>
              <option value="More than 5 days">More than 5 days</option>
            </select>
          </div>
        </div>

        <div>
          <div className="input-group" style={{ marginBottom: '1rem' }}>
            <label className="input-label">Search Symptoms</label>
            <div style={{ position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
              <input 
                type="text" 
                className="input-field" 
                placeholder="e.g. Cough, Fever..." 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{ paddingLeft: '2.2rem', width: '100%' }}
              />
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm('')} 
                  style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', maxHeight: '400px', overflowY: 'auto', paddingRight: '0.5rem' }}>
            {filteredSymptoms.map(symptom => (
              <label 
                key={symptom.id} 
                style={{ 
                  display: 'flex', alignItems: 'flex-start', gap: '0.5rem', 
                  padding: '0.75rem', borderRadius: 'var(--radius-sm)', 
                  border: `1px solid ${selectedSymptoms.has(symptom.id) ? 'var(--primary)' : 'var(--line)'}`,
                  backgroundColor: selectedSymptoms.has(symptom.id) ? 'var(--primary-soft)' : 'var(--bg-surface-solid)',
                  cursor: 'pointer', transition: 'all 0.2s'
                }}
              >
                <input 
                  type="checkbox" 
                  checked={selectedSymptoms.has(symptom.id)}
                  onChange={() => toggleSymptom(symptom.id)}
                  style={{ marginTop: '0.2rem', accentColor: 'var(--primary)' }}
                />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{symptom.label}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{symptom.category}</span>
                </div>
              </label>
            ))}
            {filteredSymptoms.length === 0 && (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '2rem', color: 'var(--muted)' }}>
                No symptoms match your search.
              </div>
            )}
          </div>
        </div>

        <button className="btn btn-primary" onClick={handleAnalyze} style={{ width: '100%', padding: '1rem', fontSize: '1.05rem' }}>
          Analyze {selectedSymptoms.size} Symptoms
        </button>
      </section>

      {/* Main Area: Results */}
      <section className="glass-panel" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2>Diagnostic Suggestions</h2>
          {results && (
            <button className="btn btn-outline" onClick={handlePrint} style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
              <Printer size={16} /> Export Report
            </button>
          )}
        </div>

        {!results ? (
          <div style={{ border: '2px dashed var(--line)', borderRadius: 'var(--radius-md)', padding: '4rem 2rem', textAlign: 'center', color: 'var(--muted)' }}>
            <Activity size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
            <h3>No Analysis Yet</h3>
            <p style={{ maxWidth: '300px', margin: '0.5rem auto 0' }}>Select symptoms from the left panel and click Analyze to see OWL-inferred suggestions.</p>
          </div>
        ) : results.length === 0 ? (
          <div style={{ border: '1px solid var(--line)', borderRadius: 'var(--radius-md)', padding: '2rem', textAlign: 'center' }}>
            <p>No matching disease profiles found for the selected symptoms.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {results.slice(0, 5).map(result => (
              <div key={result.id} style={{ 
                border: '1px solid var(--line)', 
                borderLeft: `4px solid ${result.inferred ? 'var(--success)' : 'var(--warning)'}`,
                borderRadius: 'var(--radius-md)', 
                padding: '1.5rem',
                backgroundColor: 'var(--bg-surface-solid)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.15rem', marginBottom: '0.25rem' }}>{result.label}</h3>
                    <span className={`badge badge-${result.urgency.toLowerCase()}`}>
                      {result.urgency} Urgency
                    </span>
                  </div>
                  <div className={`badge ${result.inferred ? 'badge-low' : 'badge-medium'}`} style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    {result.inferred ? <CheckCircle size={14} /> : <AlertTriangle size={14} />}
                    {result.inferred ? 'OWL Inferred' : 'Candidate'} {Math.round(result.score * 100)}%
                  </div>
                </div>

                {/* Progress Bar */}
                <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--line)', borderRadius: '3px', overflow: 'hidden', marginBottom: '1rem' }}>
                  <div style={{ 
                    height: '100%', 
                    width: `${result.score * 100}%`, 
                    backgroundColor: result.inferred ? 'var(--success)' : 'var(--warning)',
                    transition: 'width 0.5s ease-out'
                  }}></div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                  {result.matched.map(id => (
                    <span key={`matched-${id}`} style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', backgroundColor: 'var(--success-soft)', color: 'var(--success)', fontWeight: 600 }}>
                      ✓ {getSymptomLabel(id)}
                    </span>
                  ))}
                  {result.missing.map(id => (
                    <span key={`missing-${id}`} style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', backgroundColor: 'var(--warning-soft)', color: 'var(--warning)', fontWeight: 600 }}>
                      Missing: {getSymptomLabel(id)}
                    </span>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', color: 'var(--muted)', fontSize: '0.9rem', backgroundColor: 'var(--bg-surface)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                  <Info size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <p>{result.advice}</p>
                </div>
              </div>
            ))}
            
            <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: 'var(--secondary-soft)', color: 'var(--secondary)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', fontWeight: 600 }}>
              Notice: This is a semantic web prototype demonstration. It is not medical advice.
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
