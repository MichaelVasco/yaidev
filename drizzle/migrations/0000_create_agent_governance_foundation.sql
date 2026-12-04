CREATE TABLE public.agent_registry (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 120),
  description text NOT NULL DEFAULT '',
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.agent_registry TO authenticated;
GRANT ALL ON public.agent_registry TO service_role;
ALTER TABLE public.agent_registry ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners manage their agent registry"
  ON public.agent_registry FOR ALL TO authenticated
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

CREATE TABLE public.agent_executions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  agent_id uuid REFERENCES public.agent_registry(id) ON DELETE SET NULL,
  workspace_session_id uuid REFERENCES public.build_sessions(id) ON DELETE SET NULL,
  module text NOT NULL DEFAULT 'universal_workspace',
  category text NOT NULL,
  action text NOT NULL,
  status text NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'completed', 'failed', 'blocked')),
  provider text,
  model text,
  coins_spent integer NOT NULL DEFAULT 0 CHECK (coins_spent >= 0),
  error_code text,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  duration_ms integer CHECK (duration_ms IS NULL OR duration_ms >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, owner_id)
);
GRANT SELECT ON public.agent_executions TO authenticated;
GRANT ALL ON public.agent_executions TO service_role;
ALTER TABLE public.agent_executions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read their execution history"
  ON public.agent_executions FOR SELECT TO authenticated
  USING (auth.uid() = owner_id);

CREATE TABLE public.agent_execution_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  execution_id uuid NOT NULL,
  owner_id uuid NOT NULL,
  event_type text NOT NULL CHECK (length(btrim(event_type)) BETWEEN 1 AND 80),
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT agent_execution_events_owner_execution_fkey
    FOREIGN KEY (execution_id, owner_id)
    REFERENCES public.agent_executions(id, owner_id) ON DELETE CASCADE
);
GRANT SELECT ON public.agent_execution_events TO authenticated;
GRANT ALL ON public.agent_execution_events TO service_role;
ALTER TABLE public.agent_execution_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read their execution events"
  ON public.agent_execution_events FOR SELECT TO authenticated
  USING (auth.uid() = owner_id);

CREATE INDEX agent_registry_owner_updated_idx
  ON public.agent_registry (owner_id, updated_at DESC);
CREATE INDEX agent_executions_owner_started_idx
  ON public.agent_executions (owner_id, started_at DESC);
CREATE INDEX agent_executions_session_idx
  ON public.agent_executions (workspace_session_id, started_at DESC);
CREATE INDEX agent_execution_events_owner_created_idx
  ON public.agent_execution_events (owner_id, created_at DESC);
CREATE INDEX agent_execution_events_execution_created_idx
  ON public.agent_execution_events (execution_id, created_at ASC);