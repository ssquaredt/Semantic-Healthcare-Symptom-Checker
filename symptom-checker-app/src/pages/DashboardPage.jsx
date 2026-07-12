import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, ShieldCheck, Database, Clock } from 'lucide-react';
import { useOntology } from '../context/OntologyContext';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { knowledge, setSymptoms, status } = useOntology();
  const [history, setHistory] = useState([]);

  useEffect(() => {
    async function fetchHistory() {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/history`);
        if (response.ok) {
          const data = await response.json();
          setHistory(data);
        }
      } catch (err) {
        console.error("Failed to fetch history:", err);
      }
    }
    fetchHistory();
  }, []);

  const loadPreset = (symptomIds) => {
    setSymptoms(symptomIds);
    navigate('/check');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Welcome Banner */}
      <section className="glass-panel" style={{ padding: '3rem', textAlign: 'center', background: 'linear-gradient(145deg, rgba(22, 38, 33, 0.7) 0%, rgba(17, 29, 26, 0.9) 100%)' }}>
        <ShieldCheck size={64} color="var(--primary)" style={{ marginBottom: '1rem' }} />
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#fff' }}>Semantic Health Engine</h1>
        <p style={{ maxWidth: '600px', margin: '0 auto', fontSize: '1.1rem', color: 'rgba(255, 255, 255, 0.8)' }}>
          Powered by OWL, RDF, and SPARQL. This system utilizes logic-based reasoning to map patient symptoms to disease profiles without relying on statistical probabilities.
        </p>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
        
        {/* Ontology Status */}
        <section className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <Database size={24} color="var(--primary)" /> Ontology Status
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ color: 'var(--muted)' }}>Connection Status</span>
              <span style={{ fontWeight: 600, color: status === 'loaded' ? 'var(--success)' : 'var(--warning)' }}>
                {status === 'loaded' ? 'Connected via Node.js SPARQL API' : status === 'fallback' ? 'Using Local Fallback Data' : 'Loading...'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ color: 'var(--muted)' }}>Registered Symptoms</span>
              <span style={{ fontWeight: 600, fontSize: '1.2rem' }}>{knowledge.symptoms.length}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ color: 'var(--muted)' }}>Disease Profiles (Rules)</span>
              <span style={{ fontWeight: 600, fontSize: '1.2rem' }}>{knowledge.profiles.length}</span>
            </div>
          </div>
        </section>

        {/* Quick Test Cases */}
        <section className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <Activity size={24} color="var(--primary)" /> Quick Test Cases
          </h2>
          <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>Load predefined symptom sets to demonstrate the semantic reasoning engine.</p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <button className="btn btn-outline" style={{ justifyContent: 'space-between' }} onClick={() => loadPreset(['Cough', 'Fever', 'SoreThroat', 'RunnyNose'])}>
              <span>Patient A (Common Cold)</span>
              <span className="badge badge-low">4 Symptoms</span>
            </button>
            <button className="btn btn-outline" style={{ justifyContent: 'space-between' }} onClick={() => loadPreset(['ChestPain', 'ShortnessOfBreath'])}>
              <span>Patient B (Cardiology)</span>
              <span className="badge badge-high">2 Symptoms</span>
            </button>
            <button className="btn btn-outline" style={{ justifyContent: 'space-between' }} onClick={() => loadPreset(['Fever', 'Cough', 'LossOfTaste', 'Fatigue'])}>
              <span>Patient C (COVID-19)</span>
              <span className="badge badge-medium">4 Symptoms</span>
            </button>
          </div>
        </section>
      </div>

      {/* Patient History */}
      <section className="glass-panel" style={{ padding: '2rem' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <Clock size={24} color="var(--primary)" /> Recent Patients (PostgreSQL)
        </h2>
        
        {history.length === 0 ? (
          <p style={{ color: 'var(--muted)' }}>No patient history found. Go to the Symptom Checker and save a case.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--line)' }}>
                  <th style={{ padding: '1rem 0', color: 'var(--muted)' }}>Patient ID</th>
                  <th style={{ padding: '1rem 0', color: 'var(--muted)' }}>Date</th>
                  <th style={{ padding: '1rem 0', color: 'var(--muted)' }}>Top Match</th>
                  <th style={{ padding: '1rem 0', color: 'var(--muted)' }}>Score</th>
                  <th style={{ padding: '1rem 0', color: 'var(--muted)' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {history.map(record => (
                  <tr key={record.id} style={{ borderBottom: '1px solid var(--line)' }}>
                    <td style={{ padding: '1rem 0', fontWeight: 'bold' }}>{record.patient_identifier}</td>
                    <td style={{ padding: '1rem 0' }}>{new Date(record.created_at).toLocaleDateString()}</td>
                    <td style={{ padding: '1rem 0' }}>{record.top_disease_match}</td>
                    <td style={{ padding: '1rem 0' }}>
                      <span className={`badge ${Number(record.match_score) === 1 ? 'badge-low' : 'badge-medium'}`}>
                        {Math.round(Number(record.match_score) * 100)}%
                      </span>
                    </td>
                    <td style={{ padding: '1rem 0' }}>
                      <button className="btn btn-ghost" style={{ padding: '0.2rem 0.5rem' }} onClick={() => loadPreset(record.symptoms)}>
                        Load Symptoms
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

    </div>
  );
}
