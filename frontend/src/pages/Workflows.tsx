import { useState, useMemo } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  type Node,
  type Edge,
  type NodeProps,
  Handle,
  Position,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Clock4, Wifi, Lock, GitBranch, Database, ShieldAlert, Landmark } from 'lucide-react';
import { RISK_LABELS, formatUsd } from '../mock';
import { useRiskRegistry } from '../web3/hooks/useRiskRegistry';
import { useComplianceGuard } from '../web3/hooks/useComplianceGuard';

type WorkflowId = "risk-sentinel" | "sanctions-guard" | "reserve-watchdog";

function WorkflowNode({ data }: NodeProps) {
  const d = data as {
    label: string;
    sublabel: string;
    type: string;
    icon: string;
    live?: string;
  };

  const iconMap: Record<string, React.ElementType> = {
    Clock4, Wifi, Lock, GitBranch, Database, ShieldAlert, Landmark,
  };
  const Icon = iconMap[d.icon] || GitBranch;

  const borderColors: Record<string, string> = {
    trigger: "border-emerald-500/60",
    data: "border-blue-500/60",
    confidential: "border-purple-500/60",
    processor: "border-white/30",
    contract: "border-amber-500/60",
  };

  const bgColors: Record<string, string> = {
    trigger: "bg-emerald-500/[0.08]",
    data: "bg-blue-500/[0.08]",
    confidential: "bg-purple-500/[0.08]",
    processor: "bg-white/[0.05]",
    contract: "bg-amber-500/[0.08]",
  };

  return (
    <div className={`px-4 py-3 border ${borderColors[d.type] || "border-white/15"} ${bgColors[d.type] || "bg-white/[0.04]"} bg-black/80 backdrop-blur-sm min-w-[180px] relative`}>
      <Handle type="target" position={Position.Left} className="!bg-white/30 !w-2 !h-2 !border-0" />
      <Handle type="source" position={Position.Right} className="!bg-white/30 !w-2 !h-2 !border-0" />

      {d.type === "confidential" && (
        <div className="absolute -top-2 -right-2 w-5 h-5 bg-purple-500/30 border border-purple-500/50 flex items-center justify-center rounded-sm">
          <Lock className="w-3 h-3 text-purple-400" strokeWidth={2} />
        </div>
      )}

      <div className="flex items-center gap-2.5 mb-1.5">
        <Icon className="w-4 h-4 text-white/60" strokeWidth={1.5} />
        <span className="font-mono text-[14px] font-medium tracking-wide text-white/90">{d.label}</span>
      </div>
      {d.sublabel && (
        <div className="font-mono text-[12px] text-white/45 tracking-wider">{d.sublabel}</div>
      )}
      {d.live && (
        <div className="mt-2 pt-2 border-t border-white/10 font-mono text-[13px] text-emerald-400/90">
          {d.live}
        </div>
      )}
    </div>
  );
}

const nodeTypes = { workflowNode: WorkflowNode };

interface WorkflowDef {
  id: WorkflowId;
  title: string;
  description: string;
  schedule: string;
  nodes: Node[];
  edges: Edge[];
}

function useBuildWorkflows(): WorkflowDef[] {
  const { latestRisk, totalRiskScores, totalSanctionsChecks, totalReserveHealths } = useRiskRegistry();
  const { paused } = useComplianceGuard();

  const hasRisk = latestRisk.timestamp > 0;

  return useMemo(() => [
    {
      id: "risk-sentinel" as WorkflowId,
      title: "Risk Sentinel",
      description: "Cron-triggered market risk monitoring via Chainlink Data Feeds",
      schedule: "Every 5 min",
      nodes: [
        { id: "cron", type: "workflowNode", position: { x: 0, y: 160 }, data: { label: "Cron Trigger", sublabel: "*/5 * * * *", type: "trigger", icon: "Clock4" } },
        { id: "eth", type: "workflowNode", position: { x: 300, y: 40 }, data: { label: "ETH/USD Feed", sublabel: "Chainlink Data Feed", type: "data", icon: "GitBranch", live: hasRisk ? formatUsd(latestRisk.ethPrice) : undefined } },
        { id: "btc", type: "workflowNode", position: { x: 300, y: 280 }, data: { label: "BTC/USD Feed", sublabel: "Chainlink Data Feed", type: "data", icon: "GitBranch", live: hasRisk ? formatUsd(latestRisk.btcPrice) : undefined } },
        { id: "engine", type: "workflowNode", position: { x: 600, y: 160 }, data: { label: "Risk Engine", sublabel: "Compute Drawdown", type: "processor", icon: "GitBranch", live: hasRisk ? `${RISK_LABELS[latestRisk.riskLevel]} (${latestRisk.drawdownBps} bps)` : undefined } },
        { id: "registry", type: "workflowNode", position: { x: 920, y: 80 }, data: { label: "RiskRegistry", sublabel: "Write Report", type: "contract", icon: "Database", live: `${totalRiskScores} records` } },
        { id: "guard", type: "workflowNode", position: { x: 920, y: 260 }, data: { label: "ComplianceGuard", sublabel: "Pause Protocol", type: "contract", icon: "ShieldAlert", live: paused ? "PAUSED" : "ACTIVE" } },
      ],
      edges: [
        { id: "e1", source: "cron", target: "eth", animated: true, style: { stroke: "rgba(52,211,153,0.5)" }, markerEnd: { type: MarkerType.ArrowClosed, color: "rgba(52,211,153,0.5)" } },
        { id: "e2", source: "cron", target: "btc", animated: true, style: { stroke: "rgba(52,211,153,0.5)" }, markerEnd: { type: MarkerType.ArrowClosed, color: "rgba(52,211,153,0.5)" } },
        { id: "e3", source: "eth", target: "engine", style: { stroke: "rgba(59,130,246,0.5)" }, markerEnd: { type: MarkerType.ArrowClosed, color: "rgba(59,130,246,0.5)" } },
        { id: "e4", source: "btc", target: "engine", style: { stroke: "rgba(59,130,246,0.5)" }, markerEnd: { type: MarkerType.ArrowClosed, color: "rgba(59,130,246,0.5)" } },
        { id: "e5", source: "engine", target: "registry", style: { stroke: "rgba(255,255,255,0.3)" }, markerEnd: { type: MarkerType.ArrowClosed, color: "rgba(255,255,255,0.3)" } },
        { id: "e6", source: "engine", target: "guard", animated: latestRisk.riskLevel === 2, style: { stroke: latestRisk.riskLevel === 2 ? "rgba(248,113,113,0.7)" : "rgba(255,255,255,0.15)", strokeDasharray: latestRisk.riskLevel === 2 ? undefined : "6 4" }, label: "if critical", labelStyle: { fill: "rgba(255,255,255,0.4)", fontSize: 11, fontFamily: "IBM Plex Mono" }, labelBgStyle: { fill: "rgba(0,0,0,0.85)", stroke: "rgba(255,255,255,0.1)" }, labelBgPadding: [6, 4] as [number, number], markerEnd: { type: MarkerType.ArrowClosed, color: latestRisk.riskLevel === 2 ? "rgba(248,113,113,0.7)" : "rgba(255,255,255,0.15)" } },
      ],
    },
    {
      id: "sanctions-guard" as WorkflowId,
      title: "Sanctions Guard",
      description: "HTTP-triggered sanctions screening via TEE-secured APIs",
      schedule: "On demand (HTTP)",
      nodes: [
        { id: "http", type: "workflowNode", position: { x: 0, y: 140 }, data: { label: "HTTP Trigger", sublabel: "POST /check", type: "trigger", icon: "Wifi" } },
        { id: "tee", type: "workflowNode", position: { x: 300, y: 140 }, data: { label: "TEE Sanctions API", sublabel: "Confidential HTTP", type: "confidential", icon: "Lock" } },
        { id: "decision", type: "workflowNode", position: { x: 600, y: 140 }, data: { label: "Sanctioned?", sublabel: "OFAC / EU Lists", type: "processor", icon: "ShieldAlert" } },
        { id: "registry", type: "workflowNode", position: { x: 920, y: 60 }, data: { label: "RiskRegistry", sublabel: "Write Attestation", type: "contract", icon: "Database", live: `${totalSanctionsChecks} checks` } },
        { id: "guard", type: "workflowNode", position: { x: 920, y: 240 }, data: { label: "ComplianceGuard", sublabel: "Block Address", type: "contract", icon: "ShieldAlert" } },
      ],
      edges: [
        { id: "e1", source: "http", target: "tee", animated: true, style: { stroke: "rgba(52,211,153,0.5)" }, markerEnd: { type: MarkerType.ArrowClosed, color: "rgba(52,211,153,0.5)" } },
        { id: "e2", source: "tee", target: "decision", style: { stroke: "rgba(168,85,247,0.5)" }, markerEnd: { type: MarkerType.ArrowClosed, color: "rgba(168,85,247,0.5)" } },
        { id: "e3", source: "decision", target: "registry", style: { stroke: "rgba(255,255,255,0.3)" }, markerEnd: { type: MarkerType.ArrowClosed, color: "rgba(255,255,255,0.3)" } },
        { id: "e4", source: "decision", target: "guard", style: { stroke: "rgba(255,255,255,0.15)", strokeDasharray: "6 4" }, label: "if sanctioned", labelStyle: { fill: "rgba(255,255,255,0.4)", fontSize: 11, fontFamily: "IBM Plex Mono" }, labelBgStyle: { fill: "rgba(0,0,0,0.85)", stroke: "rgba(255,255,255,0.1)" }, labelBgPadding: [6, 4] as [number, number], markerEnd: { type: MarkerType.ArrowClosed, color: "rgba(255,255,255,0.15)" } },
      ],
    },
    {
      id: "reserve-watchdog" as WorkflowId,
      title: "Reserve Watchdog",
      description: "Cron-triggered reserve health monitoring via TEE-secured bank APIs",
      schedule: "Every 10 min",
      nodes: [
        { id: "cron", type: "workflowNode", position: { x: 0, y: 140 }, data: { label: "Cron Trigger", sublabel: "*/10 * * * *", type: "trigger", icon: "Clock4" } },
        { id: "tee", type: "workflowNode", position: { x: 300, y: 140 }, data: { label: "TEE Bank API", sublabel: "Confidential HTTP", type: "confidential", icon: "Lock" } },
        { id: "calc", type: "workflowNode", position: { x: 600, y: 140 }, data: { label: "Health Calculator", sublabel: "Compute Ratio", type: "processor", icon: "Landmark" } },
        { id: "registry", type: "workflowNode", position: { x: 920, y: 60 }, data: { label: "RiskRegistry", sublabel: "Write Report", type: "contract", icon: "Database", live: `${totalReserveHealths} records` } },
        { id: "guard", type: "workflowNode", position: { x: 920, y: 240 }, data: { label: "ComplianceGuard", sublabel: "Pause Protocol", type: "contract", icon: "ShieldAlert" } },
      ],
      edges: [
        { id: "e1", source: "cron", target: "tee", animated: true, style: { stroke: "rgba(52,211,153,0.5)" }, markerEnd: { type: MarkerType.ArrowClosed, color: "rgba(52,211,153,0.5)" } },
        { id: "e2", source: "tee", target: "calc", style: { stroke: "rgba(168,85,247,0.5)" }, markerEnd: { type: MarkerType.ArrowClosed, color: "rgba(168,85,247,0.5)" } },
        { id: "e3", source: "calc", target: "registry", style: { stroke: "rgba(255,255,255,0.3)" }, markerEnd: { type: MarkerType.ArrowClosed, color: "rgba(255,255,255,0.3)" } },
        { id: "e4", source: "calc", target: "guard", style: { stroke: "rgba(255,255,255,0.15)", strokeDasharray: "6 4" }, label: "if under-collat.", labelStyle: { fill: "rgba(255,255,255,0.4)", fontSize: 11, fontFamily: "IBM Plex Mono" }, labelBgStyle: { fill: "rgba(0,0,0,0.85)", stroke: "rgba(255,255,255,0.1)" }, labelBgPadding: [6, 4] as [number, number], markerEnd: { type: MarkerType.ArrowClosed, color: "rgba(255,255,255,0.15)" } },
      ],
    },
  ], [latestRisk, hasRisk, paused, totalRiskScores, totalSanctionsChecks, totalReserveHealths]);
}

const nodeColorMap: Record<string, { border: string; bg: string; label: string }> = {
  trigger: { border: "border-emerald-500/60", bg: "bg-emerald-500/20", label: "TRIGGER" },
  data: { border: "border-blue-500/60", bg: "bg-blue-500/20", label: "DATA FEED" },
  confidential: { border: "border-purple-500/60", bg: "bg-purple-500/20", label: "TEE / CONFIDENTIAL" },
  processor: { border: "border-white/30", bg: "bg-white/10", label: "PROCESSOR" },
  contract: { border: "border-amber-500/60", bg: "bg-amber-500/20", label: "ON-CHAIN CONTRACT" },
};

export function Workflows() {
  const [active, setActive] = useState<WorkflowId>("risk-sentinel");
  const workflows = useBuildWorkflows();
  const workflow = workflows.find((w) => w.id === active)!;

  return (
    <div className="min-h-full flex flex-col">
      <div className="px-6 py-6 border-b border-grid border-white/15">
        <h1 className="font-mono text-[15px] font-medium tracking-[0.2em] uppercase text-white/75">[ WORKFLOW VISUALIZER ]</h1>
        <p className="font-sans text-[15px] text-white/60 mt-1">CRE workflow execution graphs — interactive</p>
      </div>

      <div className="border-b border-grid border-white/15 flex shrink-0">
        {workflows.map((w) => (
          <button
            key={w.id}
            onClick={() => setActive(w.id)}
            className={`flex-1 px-4 py-4 font-mono text-[14px] font-medium tracking-widest uppercase transition-all border-r border-grid border-white/15 last:border-r-0 relative ${
              active === w.id
                ? "text-white bg-white/[0.05]"
                : "text-white/40 hover:text-white/60 hover:bg-white/[0.02]"
            }`}
          >
            {active === w.id && <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/70" />}
            {w.title}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-[auto_1fr] border-b border-grid border-white/15 shrink-0">
        <div className="px-6 py-3 border-r border-grid border-white/15 bg-hatch-pattern flex items-center">
          <span className="font-mono text-[13px] font-medium tracking-widest text-white/55">{workflow.schedule}</span>
        </div>
        <div className="px-6 py-3 flex items-center">
          <p className="font-sans text-[15px] text-white/65">{workflow.description}</p>
        </div>
      </div>

      <div style={{ width: "100%", height: 520 }} className="bg-black relative">
        <ReactFlowProvider>
          <ReactFlow
            key={workflow.id}
            nodes={workflow.nodes}
            edges={workflow.edges}
            nodeTypes={nodeTypes}
            fitView
            fitViewOptions={{ padding: 0.3 }}
            proOptions={{ hideAttribution: true }}
            style={{ background: "#000" }}
            minZoom={0.3}
            maxZoom={1.5}
            defaultEdgeOptions={{ type: "smoothstep" }}
          >
            <Background color="rgba(255,255,255,0.04)" gap={30} size={1} />
            <Controls showInteractive={false} position="bottom-right" />
          </ReactFlow>
        </ReactFlowProvider>
      </div>

      <div className="px-6 py-4 flex flex-wrap gap-6 border-t border-grid border-white/15 shrink-0">
        {Object.entries(nodeColorMap).map(([type, { border, bg, label }]) => (
          <div key={type} className="flex items-center gap-2">
            <div className={`w-4 h-3 border ${border} ${bg}`} />
            <span className="font-mono text-[12px] font-medium tracking-widest text-white/55 uppercase">{label}</span>
          </div>
        ))}
        <div className="flex items-center gap-2">
          <div className="w-8 h-[1px] border-t border-dashed border-white/40" />
          <span className="font-mono text-[12px] font-medium tracking-widest text-white/55">CONDITIONAL</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-[2px] bg-gradient-to-r from-emerald-500/60 to-emerald-500/20" />
          <span className="font-mono text-[12px] font-medium tracking-widest text-white/55">ANIMATED = ACTIVE</span>
        </div>
      </div>

      <div className="h-6 bg-hatch-pattern border-t border-grid border-white/15 shrink-0" />
    </div>
  );
}
