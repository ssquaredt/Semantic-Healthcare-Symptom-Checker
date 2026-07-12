import React, { useRef, useEffect, useState } from 'react';
import * as d3 from 'd3';
import { useOntology } from '../context/OntologyContext';

export default function OntologyGraph() {
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const { knowledge, selectedSymptoms } = useOntology();
  const [results, setResults] = useState([]);

  useEffect(() => {
    async function fetchResults() {
      const selected = Array.from(selectedSymptoms);
      if (selected.length === 0) {
        setResults([]);
        return;
      }
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/sparql`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ selectedSymptoms: selected })
        });
        const data = await response.json();
        setResults(data.results.slice(0, 5)); // Top 5
      } catch (err) {
        console.error(err);
      }
    }
    fetchResults();
  }, [selectedSymptoms]);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || !knowledge) return;

    // Setup Dimensions
    const width = containerRef.current.clientWidth || 800;
    const height = 450;
    
    const svg = d3.select(svgRef.current)
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", [0, 0, width, height]);

    svg.selectAll("*").remove(); // Clear previous drawing

    // Build Nodes and Links
    const nodes = [];
    const links = [];

    // Add selected symptom nodes
    Array.from(selectedSymptoms).forEach(symId => {
      const symptom = knowledge.symptoms.find(s => s.id === symId);
      nodes.push({
        id: symId,
        label: symptom ? symptom.label : symId,
        group: 'symptom',
        weight: symptom?.weight || 'Minor'
      });
    });

    // Add disease nodes and links
    results.forEach(res => {
      nodes.push({
        id: res.id,
        label: res.label,
        group: 'disease',
        inferred: res.inferred,
        score: res.score
      });

      res.matched.forEach(symId => {
        links.push({
          source: symId,
          target: res.id,
          inferred: res.inferred
        });
      });
    });

    if (nodes.length === 0) {
      svg.append("text")
        .attr("x", width / 2)
        .attr("y", height / 2)
        .attr("text-anchor", "middle")
        .attr("fill", "var(--muted)")
        .text("No symptoms selected. Add symptoms to generate graph.");
      return;
    }

    // Initialize Simulation
    const simulation = d3.forceSimulation(nodes)
      .force("link", d3.forceLink(links).id(d => d.id).distance(220)) // increased distance
      .force("charge", d3.forceManyBody().strength(-600)) // increased repulsion
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collide", d3.forceCollide().radius(80)); // increased collision

    // Draw Links
    const link = svg.append("g")
      .attr("stroke-opacity", 0.6)
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke-width", 2)
      .attr("stroke", d => d.inferred ? "rgba(45, 119, 85, 0.6)" : "rgba(168, 102, 18, 0.4)");

    // Draw Node Groups (dragging disabled as requested)
    const node = svg.append("g")
      .selectAll("g")
      .data(nodes)
      .join("g");

    // Draw Rectangles for Nodes
    node.append("rect")
      .attr("width", 140)
      .attr("height", 36)
      .attr("x", -70)
      .attr("y", -18)
      .attr("rx", 6)
      .attr("fill", d => {
        if (d.group === 'symptom') return "var(--bg-surface-solid)";
        return d.inferred ? "#e8f3ed" : "#fbefd9"; // disease
      })
      .attr("stroke", d => {
        if (d.group === 'symptom') return "var(--primary)";
        return d.inferred ? "var(--success)" : "var(--warning)";
      })
      .attr("stroke-width", 2);

    // Draw Text Labels
    node.append("text")
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "central")
      .attr("fill", d => {
        if (d.group === 'symptom') return "var(--primary)";
        return d.inferred ? "var(--success)" : "var(--warning-dark)";
      })
      .style("font-size", "12px")
      .style("font-weight", "600")
      .style("pointer-events", "none")
      .text(d => {
        let text = d.label.length > 18 ? d.label.slice(0, 16) + '...' : d.label;
        if (d.group === 'disease') text += ` ${Math.round(d.score * 100)}%`;
        return text;
      });

    // Draw Weight Indicator for Symptoms
    node.filter(d => d.group === 'symptom' && d.weight === 'Major')
      .append("circle")
      .attr("cx", 60)
      .attr("cy", -18)
      .attr("r", 4)
      .attr("fill", "var(--warning)");

    // Tick Function
    simulation.on("tick", () => {
      // Bounding box constraint
      nodes.forEach(d => {
        d.x = Math.max(70, Math.min(width - 70, d.x));
        d.y = Math.max(20, Math.min(height - 20, d.y));
      });

      link
        .attr("x1", d => d.source.x)
        .attr("y1", d => d.source.y)
        .attr("x2", d => d.target.x)
        .attr("y2", d => d.target.y);

      node.attr("transform", d => `translate(${d.x},${d.y})`);
    });

    return () => simulation.stop();
  }, [knowledge, selectedSymptoms, results]);

  return (
    <div ref={containerRef} style={{ width: '100%', overflow: 'hidden', border: '1px solid var(--line)', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg-surface-solid)' }}>
      <svg ref={svgRef} style={{ display: 'block' }}></svg>
      <div style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', color: 'var(--muted)', display: 'flex', justifyContent: 'space-between' }}>
        <span>Powered by D3.js Force Simulation</span>
        <span>Drag nodes to explore semantic relationships.</span>
      </div>
    </div>
  );
}
