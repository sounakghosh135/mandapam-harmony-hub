CREATE TABLE public.erp_state (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by UUID
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.erp_state TO authenticated;
GRANT ALL ON public.erp_state TO service_role;

ALTER TABLE public.erp_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can read workspace" ON public.erp_state
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff can create workspace" ON public.erp_state
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Staff can update workspace" ON public.erp_state
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

ALTER TABLE public.erp_state REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.erp_state;