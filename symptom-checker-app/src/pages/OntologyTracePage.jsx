import React, { useState } from 'react';
import { useOntology } from '../context/OntologyContext';
import { Copy, Check, Terminal, FileCode2, Database, Network } from 'lucide-react';
import OntologyGraph from '../components/OntologyGraph';

export default function OntologyTracePage() {
  const { knowledge, selectedSymptoms } = useOntology();
  const [activeTab, setActiveTab] = useState('rdf');
  const [copied, setCopied] = useState(false);

  const getTraceContent = () => {
    switch(activeTab) {
      case 'sparql': return buildSparqlQuery(selectedSymptoms);
      case 'owl': return buildOwlTrace(selectedSymptoms, knowledge);
      case 'rdf': 
      default: 
        return buildRdfTriples(selectedSymptoms, knowledge);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getTraceContent());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Ontology Visual Graph Panel */}
      <section className="glass-panel" style={{ padding: '2rem' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <Network size={24} color="var(--primary)" />
          Ontology Graph Visualization
        </h2>
        <OntologyGraph />
      </section>

      {/* Semantic Trace Panel */}
      <section className="glass-panel" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Terminal size={24} color="var(--primary)" />
              Semantic Trace
            </h2>
            <p style={{ color: 'var(--muted)', marginTop: '0.25rem' }}>
              Real-time semantic outputs based on your selected symptoms ({selectedSymptoms.size} selected).
            </p>
          </div>
          <button className="btn btn-outline" onClick={handleCopy}>
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? 'Copied' : 'Copy Trace'}
          </button>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
          <button 
            className={`btn ${activeTab === 'rdf' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setActiveTab('rdf')}
            style={{ display: 'flex', gap: '0.5rem', border: activeTab === 'rdf' ? 'none' : '1px solid var(--line)' }}
          >
            <Database size={16} /> RDF Triples
          </button>
          <button 
            className={`btn ${activeTab === 'sparql' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setActiveTab('sparql')}
            style={{ display: 'flex', gap: '0.5rem', border: activeTab === 'sparql' ? 'none' : '1px solid var(--line)' }}
          >
            <Database size={16} /> SPARQL Query
          </button>
          <button 
            className={`btn ${activeTab === 'owl' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setActiveTab('owl')}
            style={{ display: 'flex', gap: '0.5rem', border: activeTab === 'owl' ? 'none' : '1px solid var(--line)' }}
          >
            <FileCode2 size={16} /> OWL Inference
          </button>
        </div>

        <pre style={{ 
          backgroundColor: '#111d1a', color: '#e8f5ef', 
          padding: '1.5rem', borderRadius: 'var(--radius-md)', 
          overflowX: 'auto', minHeight: '300px', maxHeight: '400px',
          fontFamily: 'monospace', fontSize: '0.9rem', lineHeight: '1.5'
        }}>
          {getTraceContent()}
        </pre>
      </section>

      {/* Knowledge Base Table */}
      <section className="glass-panel" style={{ padding: '2rem' }}>
        <h2 style={{ marginBottom: '1rem' }}>Knowledge Base: Disease Profiles</h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--line)' }}>
                <th style={{ padding: '1rem 0', color: 'var(--muted)' }}>Disease Profile</th>
                <th style={{ padding: '1rem 0', color: 'var(--muted)' }}>Required Symptoms</th>
                <th style={{ padding: '1rem 0', color: 'var(--muted)' }}>Urgency</th>
                <th style={{ padding: '1rem 0', color: 'var(--muted)' }}>OWL Pattern Class</th>
              </tr>
            </thead>
            <tbody>
              {knowledge.profiles.map(profile => (
                <tr key={profile.id} style={{ borderBottom: '1px solid var(--line)' }}>
                  <td style={{ padding: '1rem 0', verticalAlign: 'top' }}>
                    <strong style={{ display: 'block' }}>{profile.label}</strong>
                    <span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{profile.disease}</span>
                  </td>
                  <td style={{ padding: '1rem 0', verticalAlign: 'top', maxWidth: '250px' }}>
                    {profile.requiredSymptoms.join(', ')}
                  </td>
                  <td style={{ padding: '1rem 0', verticalAlign: 'top' }}>
                    <span className={`badge badge-${profile.urgency.toLowerCase()}`}>{profile.urgency}</span>
                  </td>
                  <td style={{ padding: '1rem 0', verticalAlign: 'top' }}>
                    <code style={{ backgroundColor: 'var(--bg-surface-strong)', padding: '0.2rem 0.4rem', borderRadius: '4px', fontSize: '0.85rem' }}>
                      {profile.patternClass}
                    </code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

    </div>
  );
}

// Trace Generator Functions (Ported from app.js)
const BASE_IRI = "http://mmu.edu.my/ontologies/symptom_checker#";

function buildRdfTriples(selectedSymptoms, knowledge) {
  const patientId = "DemoPatient_01";
  const lines = [
    `@prefix sc: <${BASE_IRI}> .`,
    "@prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .",
    "",
    `sc:${patientId} rdf:type sc:Patient .`,
    `sc:${patientId} sc:hasDuration "3-5 days" .`
  ];

  Array.from(selectedSymptoms).forEach(symptom => {
    lines.push(`sc:${patientId} sc:hasSymptom sc:${symptom} .`);
  });

  return lines.join("\n");
}

function buildSparqlQuery(selectedSymptoms) {
  const selected = Array.from(selectedSymptoms);
  const selectedValues = selected.length ? selected.map(s => `sc:${s}`).join(" ") : "sc:NoSymptomSelected";

  return `PREFIX sc: <${BASE_IRI}>
PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>

SELECT ?profile ?disease ?requiredSymptom ?urgency
WHERE {
  VALUES ?selectedSymptom { ${selectedValues} }

  ?profile rdf:type sc:DiseaseProfile ;
           sc:representsDisease ?disease ;
           sc:requiresSymptom ?requiredSymptom ;
           sc:hasUrgencyLevel ?urgency .

  FILTER(?requiredSymptom = ?selectedSymptom)
}
ORDER BY ?disease ?requiredSymptom`;
}

function buildOwlTrace(selectedSymptoms, knowledge) {
  const patientId = "DemoPatient_01";
  const lines = [
    `Patient individual: sc:${patientId}`,
    `Analyzed symptoms: ${Array.from(selectedSymptoms).map(id => `sc:${id}`).join(", ") || "none"}`,
    "",
    "OWL rule pattern:",
    "PatientWithXPattern equivalentTo Patient and (hasSymptom some RequiredSymptom_1) and ...",
    ""
  ];

  // Calculate inferred
  const selected = Array.from(selectedSymptoms);
  const inferred = knowledge.profiles.filter(profile => {
    const matched = profile.requiredSymptoms.filter(sym => selectedSymptoms.has(sym));
    const missing = profile.requiredSymptoms.filter(sym => !selectedSymptoms.has(sym));
    return missing.length === 0 && matched.length > 0;
  });

  if (!inferred.length) {
    lines.push("No complete OWL pattern is satisfied yet.");
    lines.push("Partial candidates are shown in the Symptom Checker using RDF profile matching scores.");
    return lines.join("\n");
  }

  inferred.forEach((result) => {
    lines.push(`Inferred class: sc:${result.patternClass}`);
    lines.push(`Represents disease: sc:${result.disease}`);
    lines.push(`Satisfied restrictions: ${result.requiredSymptoms.map(id => `hasSymptom some sc:${id}`).join(" ; ")}`);
    lines.push("");
  });

  return lines.join("\n").trim();
}
