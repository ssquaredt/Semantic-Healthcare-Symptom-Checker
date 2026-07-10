import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useOntology } from '../context/OntologyContext';
import { Stethoscope, Activity, Database, AlertCircle, ArrowRight } from 'lucide-react';

export default function DashboardPage() {
  const { status, knowledge, setSymptoms } = useOntology();
  const navigate = useNavigate();

  const presets = [
    { id: "commonCold", label: "Patient A - Common Cold", symptoms: ["Cough", "RunnyNose", "Sneezing"] },
    { id: "covid19", label: "Patient B - COVID-19", symptoms: ["Fever", "Cough", "LossOfTaste"] },
    { id: "influenza", label: "Patient C - Influenza", symptoms: ["Fever", "MuscleAche", "Fatigue", "Headache"] },
    { id: "pneumonia", label: "Patient D - Pneumonia", symptoms: ["Fever", "Cough", "ShortnessOfBreath", "ChestPain"] }
  ];

  const handlePresetClick = (symptoms) => {
    setSymptoms(symptoms);
    navigate('/check');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Welcome Section */}
      <section className="glass-panel" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
        <Activity size={48} color="var(--primary)" style={{ margin: '0 auto 1rem' }} />
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Welcome to Semantic Health</h1>
        <p style={{ color: 'var(--muted)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto 2rem' }}>
          An advanced OWL-driven symptom checker utilizing Semantic Web Technology. 
          Discover accurate disease profile matches based on patient symptoms.
        </p>
        <button className="btn btn-primary" onClick={() => navigate('/check')} style={{ padding: '0.8rem 2rem', fontSize: '1.1rem' }}>
          <Stethoscope size={20} />
          Start Symptom Checker
        </button>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
        
        {/* System Status */}
        <section className="glass-panel" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <Database size={24} color="var(--secondary)" />
            <h2 style={{ fontSize: '1.25rem' }}>Ontology Status</h2>
          </div>
          
          {status === 'loading' && <p>Loading ontology data...</p>}
          
          {(status === 'loaded' || status === 'fallback') && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--line)' }}>
                <span style={{ color: 'var(--muted)', fontWeight: 600 }}>Source</span>
                <span className={`badge ${status === 'loaded' ? 'badge-low' : 'badge-medium'}`}>
                  {status === 'loaded' ? 'OWL File Loaded' : 'Fallback Active'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--line)' }}>
                <span style={{ color: 'var(--muted)', fontWeight: 600 }}>Symptoms Registered</span>
                <span style={{ fontWeight: 700 }}>{knowledge.symptoms.length}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)', fontWeight: 600 }}>Disease Profiles</span>
                <span style={{ fontWeight: 700 }}>{knowledge.profiles.length}</span>
              </div>
            </div>
          )}
        </section>

        {/* Quick Presets */}
        <section className="glass-panel" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <AlertCircle size={24} color="var(--primary)" />
            <h2 style={{ fontSize: '1.25rem' }}>Quick Test Cases</h2>
          </div>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            Load pre-configured patient symptom patterns to see the semantic engine in action.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {presets.map((preset) => (
              <button 
                key={preset.id} 
                className="btn btn-outline" 
                style={{ justifyContent: 'space-between', padding: '1rem' }}
                onClick={() => handlePresetClick(preset.symptoms)}
              >
                <span>{preset.label}</span>
                <ArrowRight size={18} />
              </button>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}
