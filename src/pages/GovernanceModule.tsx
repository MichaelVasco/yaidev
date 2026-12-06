import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowDownToLine, ArrowLeft, CircleAlert, LoaderCircle, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { getGovernanceModule, type GovernanceModule } from "@/lib/governance-modules";

type AgentRecord = {
  id: string;
  name: string;
  description: string;
  config: unknown;
  status: string;
  updated_at: string;
};

type ExecutionRecord = {
  id: string;
  agent_id: string | null;
  category: string;
  action: string;
  status: string;
  provider: string | null;
  model: string | null;
  coins_spent: number;
  error_code: string | null;
  started_at: string;
  completed_at: string | null;
  duration_ms: number | null;
  module: string;
};

type EventRecord = {
  id: string;
  execution_id: string;
  event_type: string;
  details: unknown;
  created_at: string;
};

type FieldValue = string | boolean;
type RecordValue = Record<string, unknown>;

function asRecord(value: unknown): RecordValue {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as RecordValue
    : {};
}

function profileFor(agent: AgentRecord | undefined, moduleKey: string): RecordValue {
  const config = asRecord(agent?.config);
  return asRecord(asRecord(config.moduleProfiles)[moduleKey]);
}

function valuesFor(module: GovernanceModule, agent?: AgentRecord): Record<string, FieldValue> {
  const saved = profileFor(agent, module.key);
  return Object.fromEntries(module.fields.map((field) => {
    const value = saved[field.key];
    if (field.kind === "toggle") return [field.key, value === true];
    if (field.kind === "number") return [field.key, typeof value === "number" ? String(value) : ""];
    return [field.key, typeof value === "string" ? value : ""];
  }));
}

function readableDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

export default function GovernanceModulePage() {
  const { module: moduleKey } = useParams();
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();
  const module = getGovernanceModule(moduleKey);
  const [agents, setAgents] = useState<AgentRecord[]>([]);
  const [executions, setExecutions] = useState<ExecutionRecord[]>([]);
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [selectedAgentId, setSelectedAgentId] = useState("new");
  const [agentName, setAgentName] = useState("");
  const [agentDescription, setAgentDescription] = useState("");
  const [fieldValues, setFieldValues] = useState<Record<string, FieldValue>>({});
  const [dataLoading, setDataLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!user) {
      setAgents([]);
      setExecutions([]);
      setEvents([]);
      return;
    }
    let active = true;
    setDataLoading(true);
    setLoadError(false);
    Promise.all([
      supabase.from("agent_registry").select("id,name,description,config,status,updated_at").order("updated_at", { ascending: false }),
      supabase.from("agent_executions").select("id,agent_id,category,action,status,provider,model,coins_spent,error_code,started_at,completed_at,duration_ms,module").order("started_at", { ascending: false }).limit(50),
      supabase.from("agent_execution_events").select("id,execution_id,event_type,details,created_at").order("created_at", { ascending: false }).limit(100),
    ]).then(([agentResult, executionResult, eventResult]) => {
      if (!active) return;
      if (agentResult.error || executionResult.error || eventResult.error) {
        setLoadError(true);
        return;
      }
      setAgents((agentResult.data ?? []) as AgentRecord[]);
      setExecutions((executionResult.data ?? []) as ExecutionRecord[]);
      setEvents((eventResult.data ?? []) as EventRecord[]);
    }).catch(() => {
      if (active) setLoadError(true);
    }).finally(() => {
      if (active) setDataLoading(false);
    });
    return () => { active = false; };
  }, [user, moduleKey]);

  const selectedAgent = agents.find((agent) => agent.id === selectedAgentId);
  const visibleExecutions = useMemo(() => selectedAgent
    ? executions.filter((execution) => execution.agent_id === selectedAgent.id)
    : executions, [executions, selectedAgent]);
  const visibleExecutionIds = useMemo(() => new Set(visibleExecutions.map((record) => record.id)), [visibleExecutions]);
  const visibleEvents = useMemo(() => events.filter((event) => visibleExecutionIds.has(event.execution_id)), [events, visibleExecutionIds]);

  useEffect(() => {
    if (module) setFieldValues(valuesFor(module, selectedAgent));
    if (selectedAgent) {
      setAgentName(selectedAgent.name);
      setAgentDescription(selectedAgent.description);
    } else if (selectedAgentId === "new") {
      setAgentName("");
      setAgentDescription("");
    }
  }, [module, selectedAgent, selectedAgentId]);

  if (!module) {
    return (
      <main className="min-h-screen bg-background px-4 pt-28 text-center text-foreground">
        <p className="text-lg font-semibold">This YAIDEV module was not found.</p>
        <Button asChild className="mt-4"><a href="/#platform">Return to the platform</a></Button>
      </main>
    );
  }

  const ModuleIcon = module.icon;

  const selectAgent = (value: string) => {
    setSelectedAgentId(value);
    if (value === "new") {
      setAgentName("");
      setAgentDescription("");
      setFieldValues(valuesFor(module));
    } else {
      const agent = agents.find((item) => item.id === value);
      if (agent) {
        setAgentName(agent.name);
        setAgentDescription(agent.description);
        setFieldValues(valuesFor(module, agent));
      }
    }
  };

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) {
      toast.error("Sign in to save this profile.");
      return;
    }
    if (selectedAgentId === "new" && !agentName.trim()) {
      toast.error("Enter an agent name before saving.");
      return;
    }

    const savedValues: Record<string, string | number | boolean | null> = {};
    for (const field of module.fields) {
      const value = fieldValues[field.key];
      if (field.kind === "toggle") {
        savedValues[field.key] = value === true;
      } else if (field.kind === "number") {
        const text = typeof value === "string" ? value.trim() : "";
        if (!text) {
          savedValues[field.key] = null;
          continue;
        }
        const numeric = Number(text);
        if (!Number.isFinite(numeric) || numeric < (field.min ?? 0)) {
          toast.error(`${field.label} must be a valid amount.`);
          return;
        }
        savedValues[field.key] = numeric;
      } else {
        savedValues[field.key] = typeof value === "string" ? value.trim() : "";
      }
    }

    setSaving(true);
    try {
      const existing = agents.find((agent) => agent.id === selectedAgentId);
      const config = asRecord(existing?.config);
      const moduleProfiles = asRecord(config.moduleProfiles);
      const nextConfig = { ...config, moduleProfiles: { ...moduleProfiles, [module.key]: savedValues } };
      const result = existing
        ? await supabase.from("agent_registry").update({ config: nextConfig as never }).eq("id", existing.id).eq("owner_id", user.id).select("id,name,description,config,status,updated_at").single()
        : await supabase.from("agent_registry").insert({ owner_id: user.id, name: agentName.trim(), description: agentDescription.trim(), config: nextConfig as never }).select("id,name,description,config,status,updated_at").single();

      if (result.error || !result.data) throw new Error("save_failed");
      const savedAgent = result.data as AgentRecord;
      setAgents((current) => existing
        ? current.map((agent) => agent.id === savedAgent.id ? savedAgent : agent)
        : [savedAgent, ...current]);
      setSelectedAgentId(savedAgent.id);
      toast.success("Agent profile saved to your YAIDEV account.");
    } catch {
      toast.error("The profile could not be saved. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const downloadEvidence = () => {
    const payload = JSON.stringify({
      source: "YAIDEV account execution records",
      exportedAt: new Date().toISOString(),
      executions: visibleExecutions,
      events: visibleEvents,
    }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "yaidev-execution-evidence.json";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto max-w-7xl px-4 pb-16 pt-24 md:px-8">
        <Link to="/#platform" className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary">
          <ArrowLeft size={16} /> All platform systems
        </Link>
        <header className="mb-8 border-b border-border pb-7">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center border border-primary/20 bg-primary/10 text-primary"><ModuleIcon size={23} /></span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary">YAIDEV · {module.shortTitle}</p>
              <h1 className="mt-2 text-3xl font-bold text-foreground sm:text-4xl">{module.title}</h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{module.description}</p>
            </div>
          </div>
        </header>

        <div className="mb-7 flex items-start gap-3 border border-border bg-secondary/40 p-4">
          <CircleAlert size={18} className="mt-0.5 shrink-0 text-primary" />
          <div>
            <p className="text-sm font-semibold text-foreground">Runtime connection status</p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{module.limitation}</p>
          </div>
        </div>

        {authLoading ? (
          <div className="flex min-h-40 items-center justify-center gap-3 text-sm text-muted-foreground"><LoaderCircle size={18} className="animate-spin" /> Checking your account…</div>
        ) : !user ? (
          <section className="border border-border bg-card p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-foreground">Sign in to manage your agents</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Your agent registry and execution history are private to your YAIDEV account.</p>
            <Button asChild className="mt-5"><a href={`/auth?redirect=${encodeURIComponent(location.pathname)}`}>Sign in to continue</a></Button>
          </section>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(340px,0.95fr)]">
            <section className="min-w-0">
              <div className="mb-4 flex items-end justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Agent configuration</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Saved in your owner-scoped YAIDEV registry.</p>
                </div>
                {dataLoading && <LoaderCircle size={17} className="animate-spin text-primary" aria-label="Loading agent records" />}
              </div>
              {loadError && <p role="alert" className="mb-4 border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">Could not load your records. Refresh the page to try again.</p>}
              <form onSubmit={saveProfile} className="border border-border bg-card p-5 sm:p-6">
                <label htmlFor="agent-picker" className="mb-2 block text-sm font-medium text-foreground">Agent record</label>
                <select
                  id="agent-picker"
                  value={selectedAgentId}
                  onChange={(event) => selectAgent(event.target.value)}
                  className="h-11 w-full border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  disabled={dataLoading}
                >
                  <option value="new">Register a new agent</option>
                  {agents.map((agent) => <option key={agent.id} value={agent.id}>{agent.name}</option>)}
                </select>

                {selectedAgentId === "new" && (
                  <div className="mt-5 grid gap-4">
                    <label className="grid gap-2 text-sm font-medium text-foreground">
                      Agent name
                      <input value={agentName} onChange={(event) => setAgentName(event.target.value)} maxLength={120} required className="h-11 border border-input bg-background px-3 font-normal focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Name this agent" />
                    </label>
                    <label className="grid gap-2 text-sm font-medium text-foreground">
                      Description
                      <textarea value={agentDescription} onChange={(event) => setAgentDescription(event.target.value)} maxLength={1000} rows={2} className="border border-input bg-background p-3 font-normal focus:outline-none focus:ring-2 focus:ring-ring" placeholder="What is this agent intended to do?" />
                    </label>
                  </div>
                )}

                <div className="mt-6 border-t border-border pt-5">
                  <h3 className="text-sm font-semibold text-foreground">{module.formTitle}</h3>
                  <div className="mt-4 grid gap-4">
                    {module.fields.map((field) => field.kind === "toggle" ? (
                      <label key={field.key} className="flex min-h-11 items-center gap-3 text-sm font-medium text-foreground">
                        <input type="checkbox" checked={fieldValues[field.key] === true} onChange={(event) => setFieldValues((current) => ({ ...current, [field.key]: event.target.checked }))} className="size-4 accent-primary" />
                        {field.label}
                      </label>
                    ) : (
                      <label key={field.key} className="grid gap-2 text-sm font-medium text-foreground">
                        {field.label}
                        {field.kind === "textarea" ? (
                          <textarea value={String(fieldValues[field.key] ?? "")} onChange={(event) => setFieldValues((current) => ({ ...current, [field.key]: event.target.value }))} maxLength={2000} rows={3} placeholder={field.placeholder} className="border border-input bg-background p-3 font-normal focus:outline-none focus:ring-2 focus:ring-ring" />
                        ) : (
                          <input type={field.kind} min={field.kind === "number" ? field.min ?? 0 : undefined} step={field.kind === "number" ? "any" : undefined} value={String(fieldValues[field.key] ?? "")} onChange={(event) => setFieldValues((current) => ({ ...current, [field.key]: event.target.value }))} placeholder={field.placeholder} className="h-11 border border-input bg-background px-3 font-normal focus:outline-none focus:ring-2 focus:ring-ring" />
                        )}
                      </label>
                    ))}
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                  <p className="text-xs text-muted-foreground">Only your account can read or change these settings.</p>
                  <Button type="submit" disabled={saving || dataLoading}>
                    {saving ? <LoaderCircle size={16} className="animate-spin" /> : <Save size={16} />}
                    {saving ? "Saving…" : "Save profile"}
                  </Button>
                </div>
              </form>
            </section>

            <section className="min-w-0">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Stored execution evidence</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Existing YAIDEV records only; no generated test results.</p>
                </div>
                {module.key === "forensics" && (
                  <Button type="button" variant="outline" size="sm" onClick={downloadEvidence} disabled={!visibleExecutions.length && !visibleEvents.length}>
                    <ArrowDownToLine size={15} /> Export JSON
                  </Button>
                )}
              </div>
              {visibleExecutions.length === 0 ? (
                <div className="border border-border bg-card p-6 text-sm leading-6 text-muted-foreground">
                  {dataLoading ? "Loading stored execution records…" : "No execution records are available for this selection."}
                </div>
              ) : (
                <div className="divide-y divide-border border border-border bg-card">
                  {visibleExecutions.map((execution) => (
                    <article key={execution.id} className="p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-medium text-foreground">{execution.action}</h3>
                        <span className="border border-border bg-secondary px-2 py-1 text-xs capitalize text-muted-foreground">{execution.status}</span>
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">{execution.category} · {execution.module} · {readableDate(execution.started_at)}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {execution.provider || "Provider not recorded"}{execution.model ? ` · ${execution.model}` : ""}
                        {execution.duration_ms !== null ? ` · ${execution.duration_ms} ms` : ""}
                      </p>
                      {execution.error_code && <p className="mt-2 text-xs text-destructive">Recorded error code: {execution.error_code}</p>}
                      {visibleEvents.filter((item) => item.execution_id === execution.id).map((item) => (
                        <details key={item.id} className="mt-3 border-t border-border pt-2">
                          <summary className="cursor-pointer text-xs font-medium text-primary">{item.event_type} · {readableDate(item.created_at)}</summary>
                          <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-words bg-secondary/50 p-3 text-xs text-muted-foreground">{JSON.stringify(item.details, null, 2)}</pre>
                        </details>
                      ))}
                    </article>
                  ))}
                </div>
              )}
              <p className="mt-3 text-xs leading-5 text-muted-foreground">Records are read from your private YAIDEV history. Platform coin usage, when present, is not a measure of an external agent’s financial spend.</p>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}