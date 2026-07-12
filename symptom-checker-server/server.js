require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const { DOMParser } = require('@xmldom/xmldom');
const fs = require('fs');
const path = require('path');

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// --- PostgreSQL Setup ---
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  ssl: {
    rejectUnauthorized: false
  }
});

// --- Ontology Parsing (In-Memory Triplestore logic) ---
let knowledgeBase = { symptoms: [], profiles: [] };
const BASE_IRI = "http://mmu.edu.my/ontologies/symptom_checker#";

// Define Major symptoms for weighted logic
const MAJOR_SYMPTOMS = ["Fever", "ChestPain", "LossOfTaste", "ShortnessOfBreath"];

function allElements(root, localName) {
  return Array.from(root.getElementsByTagName("*")).filter((node) => node.localName === localName);
}

function loadOntology() {
  try {
    const owlPath = path.join(__dirname, 'symptom_checker.owl');
    const xmlText = fs.readFileSync(owlPath, 'utf8');
    const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
    
    // Parse Symptoms
    const classNodes = allElements(doc, "Class").filter((node) => node.getAttribute("rdf:about") || node.getAttribute("about"));
    
    knowledgeBase.symptoms = classNodes
      .filter(n => Array.from(n.childNodes).some(c => c.localName === 'subClassOf' && (c.getAttribute('rdf:resource') || '').endsWith('#Symptom')))
      .map(node => {
        const id = (node.getAttribute('rdf:about') || node.getAttribute('about')).split('#')[1];
        const labelNode = Array.from(node.childNodes).find(c => c.localName === 'label');
        const catNode = Array.from(node.childNodes).find(c => c.localName === 'hasCategory');
        return {
          id,
          label: labelNode ? labelNode.textContent.trim() : id,
          category: catNode ? catNode.textContent.trim() : 'Clinical',
          weight: MAJOR_SYMPTOMS.includes(id) ? 'Major' : 'Minor'
        };
      });

    // Parse Profiles
    const individuals = allElements(doc, "NamedIndividual")
      .filter(n => Array.from(n.childNodes).some(c => c.localName === 'type' && (c.getAttribute('rdf:resource') || '').endsWith('#DiseaseProfile')));

    knowledgeBase.profiles = individuals.map(node => {
      const id = (node.getAttribute('rdf:about') || node.getAttribute('about')).split('#')[1];
      const disNode = Array.from(node.childNodes).find(c => c.localName === 'representsDisease');
      const nameNode = Array.from(node.childNodes).find(c => c.localName === 'hasDisplayName');
      const classNode = Array.from(node.childNodes).find(c => c.localName === 'hasPatternClass');
      const urgNode = Array.from(node.childNodes).find(c => c.localName === 'hasUrgencyLevel');
      const advNode = Array.from(node.childNodes).find(c => c.localName === 'hasAdvice');
      
      const reqNodes = Array.from(node.childNodes).filter(c => c.localName === 'requiresSymptom');
      
      return {
        id,
        disease: disNode ? (disNode.getAttribute('rdf:resource') || '').split('#')[1] : '',
        label: nameNode ? nameNode.textContent.trim() : id,
        patternClass: classNode ? (classNode.getAttribute('rdf:resource') || '').split('#')[1] : '',
        requiredSymptoms: reqNodes.map(n => (n.getAttribute('rdf:resource') || '').split('#')[1]).filter(Boolean),
        urgency: urgNode ? urgNode.textContent.trim() : 'Medium',
        advice: advNode ? advNode.textContent.trim() : 'Consult a healthcare professional.'
      };
    });

    console.log(`Ontology Loaded: ${knowledgeBase.symptoms.length} symptoms, ${knowledgeBase.profiles.length} profiles.`);
  } catch (err) {
    console.error("Failed to parse OWL file:", err);
  }
}

// Load it on startup
loadOntology();

// --- Endpoints ---

// Get base knowledge
app.get('/api/ontology', (req, res) => {
  res.json(knowledgeBase);
});

// Mock SPARQL endpoint with weighted logic
app.post('/api/sparql', (req, res) => {
  const { selectedSymptoms } = req.body;
  if (!selectedSymptoms || !Array.isArray(selectedSymptoms)) {
    return res.status(400).json({ error: "Missing selectedSymptoms array" });
  }

  const selectedSet = new Set(selectedSymptoms);

  const results = knowledgeBase.profiles.map(profile => {
    const matched = profile.requiredSymptoms.filter(sym => selectedSet.has(sym));
    const missing = profile.requiredSymptoms.filter(sym => !selectedSet.has(sym));
    
    // Apply weighted scoring
    let maxPossibleScore = 0;
    let achievedScore = 0;

    profile.requiredSymptoms.forEach(sym => {
      const isMajor = MAJOR_SYMPTOMS.includes(sym);
      const weightValue = isMajor ? 3 : 1;
      maxPossibleScore += weightValue;
      if (selectedSet.has(sym)) {
        achievedScore += weightValue;
      }
    });

    const score = maxPossibleScore > 0 ? achievedScore / maxPossibleScore : 0;
    
    return {
      ...profile,
      matched,
      missing,
      score,
      inferred: missing.length === 0 && matched.length > 0
    };
  })
  .filter(r => r.score > 0 || selectedSymptoms.length === 0)
  .sort((a, b) => b.score - a.score);

  res.json({ results });
});

// --- Patient History Endpoints (PostgreSQL) ---

app.get('/api/history', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM patient_history ORDER BY created_at DESC LIMIT 50');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

app.post('/api/history', async (req, res) => {
  const { patient_identifier, duration, symptoms, top_disease_match, match_score } = req.body;
  try {
    const query = `
      INSERT INTO patient_history (patient_identifier, duration, symptoms, top_disease_match, match_score)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *;
    `;
    const values = [patient_identifier, duration, JSON.stringify(symptoms), top_disease_match, match_score];
    const result = await pool.query(query, values);
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

app.listen(port, () => {
  console.log(`Symptom Checker Server running on port ${port}`);
});
