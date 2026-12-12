import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Node, Link, NodeType } from '../types';

interface NetworkGraphProps {
  nodes: Node[];
  links: Link[];
  onNodeClick: (node: Node) => void;
}

const NetworkGraph: React.FC<NetworkGraphProps> = ({ nodes, links, onNodeClick }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  // Handle Resize
  useEffect(() => {
    if (!wrapperRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      if (entries[0]) {
        setDimensions({
          width: entries[0].contentRect.width,
          height: entries[0].contentRect.height,
        });
      }
    });
    resizeObserver.observe(wrapperRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // D3 Logic
  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous render

    const simulation = d3.forceSimulation(nodes as d3.SimulationNodeDatum[])
      .force("link", d3.forceLink(links).id((d: any) => d.id).distance(80))
      .force("charge", d3.forceManyBody().strength(-200))
      .force("center", d3.forceCenter(dimensions.width / 2, dimensions.height / 2))
      .force("collide", d3.forceCollide().radius(20));

    // Render Links
    const link = svg.append("g")
      .attr("stroke-opacity", 0.6)
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke", (d) => d.type === 'relay' ? "#a855f7" : "#10b981") // Purple for relay, Green for direct
      .attr("stroke-width", (d) => d.encrypted ? 2 : 1)
      .attr("stroke-dasharray", (d) => d.type === 'relay' ? "4,4" : "none");

    // Render Nodes
    const node = svg.append("g")
      .selectAll("circle")
      .data(nodes)
      .join("circle")
      .attr("r", (d) => d.type === NodeType.LOCAL ? 12 : 6)
      .attr("fill", (d) => {
        switch (d.type) {
          case NodeType.LOCAL: return "#10b981"; // Emerald 500
          case NodeType.TARGET: return "#f43f5e"; // Rose 500
          case NodeType.RELAY: return "#a855f7"; // Purple 500
          default: return "#3f3f46"; // Zinc 700
        }
      })
      .attr("stroke", "#18181b")
      .attr("stroke-width", 2)
      .call(drag(simulation) as any)
      .on("click", (event, d) => onNodeClick(d as Node));

    // Tooltips/Labels
    const label = svg.append("g")
      .selectAll("text")
      .data(nodes)
      .join("text")
      .text((d) => d.type === NodeType.LOCAL ? "ВЫ" : "")
      .attr("font-size", 10)
      .attr("fill", "white")
      .attr("dx", 15)
      .attr("dy", 4);

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node
        .attr("cx", (d: any) => d.x)
        .attr("cy", (d: any) => d.y);
      
      label
        .attr("x", (d: any) => d.x)
        .attr("y", (d: any) => d.y);
    });

    return () => {
      simulation.stop();
    };
  }, [nodes, links, dimensions]);

  // Drag Helper
  const drag = (simulation: d3.Simulation<d3.SimulationNodeDatum, undefined>) => {
    function dragstarted(event: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event: any) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event: any) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }

    return d3.drag()
      .on("start", dragstarted)
      .on("drag", dragged)
      .on("end", dragended);
  };

  return (
    <div ref={wrapperRef} className="w-full h-full bg-zinc-900 rounded-lg overflow-hidden border border-zinc-800 shadow-inner relative">
       <div className="absolute top-4 left-4 pointer-events-none select-none">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
            <span className="text-xs text-zinc-400">Ваш Узел (You)</span>
          </div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3 rounded-full bg-rose-500"></div>
            <span className="text-xs text-zinc-400">Цель (Target)</span>
          </div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3 rounded-full bg-purple-500"></div>
            <span className="text-xs text-zinc-400">Слепой Реле (Blind Relay)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-zinc-700"></div>
            <span className="text-xs text-zinc-400">DHT Пир</span>
          </div>
       </div>
       <svg ref={svgRef} width={dimensions.width} height={dimensions.height} className="block" />
    </div>
  );
};

export default NetworkGraph;