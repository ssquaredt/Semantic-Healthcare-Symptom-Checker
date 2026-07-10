const BASE_IRI = "http://mmu.edu.my/ontologies/symptom_checker#";
const RDF_NS = "http://www.w3.org/1999/02/22-rdf-syntax-ns#";

export const fallbackKnowledge = {
  symptoms: [
    { id: "Fever", label: "Fever", category: "General" },
    { id: "Cough", label: "Cough", category: "Respiratory" },
    { id: "Fatigue", label: "Fatigue", category: "General" },
    { id: "MuscleAche", label: "Muscle ache", category: "General" },
    { id: "LossOfTaste", label: "Loss of taste", category: "Neurological" },
    { id: "SoreThroat", label: "Sore throat", category: "Respiratory" },
    { id: "RunnyNose", label: "Runny nose", category: "Respiratory" },
    { id: "Sneezing", label: "Sneezing", category: "Respiratory" },
    { id: "Headache", label: "Headache", category: "General" },
    { id: "ShortnessOfBreath", label: "Shortness of breath", category: "Respiratory" },
    { id: "ChestPain", label: "Chest pain", category: "Emergency" },
    { id: "Nausea", label: "Nausea", category: "Digestive" },
    { id: "Diarrhea", label: "Diarrhea", category: "Digestive" },
    { id: "ItchyEyes", label: "Itchy eyes", category: "Allergy" }
  ],
  profiles: [
    {
      id: "CommonCold_Profile",
      disease: "CommonCold",
      label: "Common cold",
      patternClass: "PatientWithCommonColdPattern",
      requiredSymptoms: ["Cough", "RunnyNose", "Sneezing"],
      urgency: "Low",
      advice: "Rest, hydration and symptom monitoring are usually appropriate for mild cold-like symptoms."
    },
    {
      id: "Influenza_Profile",
      disease: "Influenza",
      label: "Influenza",
      patternClass: "PatientWithInfluenzaPattern",
      requiredSymptoms: ["Fever", "MuscleAche", "Fatigue", "Headache"],
      urgency: "Medium",
      advice: "Monitor fever and hydration. Seek clinical support if symptoms worsen or the patient is high risk."
    },
    {
      id: "COVID19_Profile",
      disease: "COVID19",
      label: "COVID-19",
      patternClass: "PatientWithCOVID19Pattern",
      requiredSymptoms: ["Fever", "Cough", "LossOfTaste"],
      urgency: "Medium",
      advice: "Consider testing, masking and isolation according to local healthcare guidance."
    },
    {
      id: "StrepThroat_Profile",
      disease: "StrepThroat",
      label: "Strep throat",
      patternClass: "PatientWithStrepThroatPattern",
      requiredSymptoms: ["SoreThroat", "Fever", "Headache"],
      urgency: "Medium",
      advice: "Medical evaluation is recommended because bacterial throat infections may need treatment."
    },
    {
      id: "AllergicRhinitis_Profile",
      disease: "AllergicRhinitis",
      label: "Allergic rhinitis",
      patternClass: "PatientWithAllergicRhinitisPattern",
      requiredSymptoms: ["Sneezing", "RunnyNose", "ItchyEyes"],
      urgency: "Low",
      advice: "Avoid triggers where possible and monitor whether symptoms appear after exposure."
    },
    {
      id: "Gastroenteritis_Profile",
      disease: "Gastroenteritis",
      label: "Gastroenteritis",
      patternClass: "PatientWithGastroenteritisPattern",
      requiredSymptoms: ["Nausea", "Diarrhea", "Fatigue"],
      urgency: "Medium",
      advice: "Hydration is important. Seek help if there are signs of dehydration or persistent symptoms."
    },
    {
      id: "Pneumonia_Profile",
      disease: "Pneumonia",
      label: "Pneumonia",
      patternClass: "PatientWithPneumoniaPattern",
      requiredSymptoms: ["Fever", "Cough", "ShortnessOfBreath", "ChestPain"],
      urgency: "High",
      advice: "Shortness of breath or chest pain should be assessed by a healthcare professional promptly."
    }
  ]
};

export async function loadOntology() {
  try {
    const response = await fetch("/symptom_checker.owl", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const xmlText = await response.text();
    const parsed = parseOntology(xmlText);
    if (parsed.symptoms.length < 8 || parsed.profiles.length < 4) {
      throw new Error("Ontology file did not contain enough project data.");
    }
    return { data: parsed, status: "loaded", error: null };
  } catch (error) {
    console.error("Failed to load ontology:", error);
    return { data: fallbackKnowledge, status: "fallback", error: error.message };
  }
}

function parseOntology(xmlText) {
  const doc = new DOMParser().parseFromString(xmlText, "application/xml");
  if (doc.querySelector("parsererror")) {
    throw new Error("Unable to parse ontology XML.");
  }

  const classNodes = allElements(doc, "Class").filter((node) => getAbout(node));
  const symptoms = classNodes
    .filter((node) => hasSubclass(node, "Symptom"))
    .map((node) => ({
      id: fragment(getAbout(node)),
      label: getChildText(node, "label") || titleCase(fragment(getAbout(node))),
      category: getChildText(node, "hasCategory") || "Clinical"
    }))
    .sort((a, b) => a.category.localeCompare(b.category) || a.label.localeCompare(b.label));

  const profiles = allElements(doc, "NamedIndividual")
    .filter((node) => hasType(node, "DiseaseProfile"))
    .map((node) => {
      const id = fragment(getAbout(node));
      const disease = fragment(getResourceChild(node, "representsDisease"));
      return {
        id,
        disease,
        label: getChildText(node, "hasDisplayName") || titleCase(disease),
        patternClass: fragment(getResourceChild(node, "hasPatternClass")),
        requiredSymptoms: getResourceChildren(node, "requiresSymptom").map(fragment),
        urgency: getChildText(node, "hasUrgencyLevel") || "Medium",
        advice: getChildText(node, "hasAdvice") || "Review the matched symptoms and consult a healthcare professional if concerned."
      };
    });

  return { symptoms, profiles };
}

function allElements(root, localName) {
  return Array.from(root.getElementsByTagName("*")).filter((node) => node.localName === localName);
}

function getAbout(node) {
  return node.getAttribute("rdf:about") || node.getAttributeNS(RDF_NS, "about") || "";
}

function getResource(node) {
  return node.getAttribute("rdf:resource") || node.getAttributeNS(RDF_NS, "resource") || "";
}

function getChildText(node, localName) {
  const child = Array.from(node.children).find((item) => item.localName === localName);
  return child ? child.textContent.trim() : "";
}

function getResourceChild(node, localName) {
  const child = Array.from(node.children).find((item) => item.localName === localName);
  return child ? getResource(child) : "";
}

function getResourceChildren(node, localName) {
  return Array.from(node.children)
    .filter((item) => item.localName === localName)
    .map(getResource)
    .filter(Boolean);
}

function hasSubclass(node, classId) {
  return Array.from(node.children).some((child) => child.localName === "subClassOf" && fragment(getResource(child)) === classId);
}

function hasType(node, classId) {
  return Array.from(node.children).some((child) => child.localName === "type" && fragment(getResource(child)) === classId);
}

function fragment(iri) {
  if (!iri) return "";
  const hashIndex = iri.lastIndexOf("#");
  const slashIndex = iri.lastIndexOf("/");
  return iri.slice(Math.max(hashIndex, slashIndex) + 1);
}

function titleCase(value) {
  return String(value)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}
