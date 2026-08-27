import { supabase } from "@/integrations/supabase/client";
import { applyRemoteState, getState, setRemotePush, type ErpState } from "@/lib/erp-store";

const ROW_ID = "main";

let started = false;
let ready = false;
let timer: ReturnType<typeof setTimeout> | null = null;
let lastSerialized = "";
let pending: ErpState | null = null;

export type SyncStatus = "connecting" | "synced" | "saving" | "offline";

const statusListeners = new Set<(s: SyncStatus) => void>();
let status: SyncStatus = "connecting";

function setStatus(next: SyncStatus) {
  status = next;
  statusListeners.forEach((l) => l(next));
}

export function getSyncStatus() {
  return status;
}

export function subscribeSyncStatus(fn: (s: SyncStatus) => void) {
  statusListeners.add(fn);
  return () => statusListeners.delete(fn);
}

async function push(next: ErpState) {
  const serialized = JSON.stringify(next);
  if (serialized === lastSerialized) return;
  setStatus("saving");
  const { data: auth } = await supabase.auth.getUser();
  const { error } = await supabase
    .from("erp_state")
    .upsert({ id: ROW_ID, data: next as unknown as never, updated_by: auth.user?.id ?? null });
  if (error) {
    setStatus("offline");
    return;
  }
  lastSerialized = serialized;
  setStatus("synced");
}

function schedulePush(next: ErpState) {
  if (!ready) return;
  pending = next;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    const snapshot = pending;
    pending = null;
    if (snapshot) void push(snapshot);
  }, 500);
}

/** Loads the shared workspace, keeps it in sync, and returns a cleanup fn. */
export function startErpSync(): () => void {
  if (started) return () => {};
  started = true;

  void (async () => {
    const { data, error } = await supabase
      .from("erp_state")
      .select("data")
      .eq("id", ROW_ID)
      .maybeSingle();

    if (error) {
      setStatus("offline");
      ready = true;
      setRemotePush(schedulePush);
      return;
    }

    if (data?.data && Object.keys(data.data as object).length > 0) {
      const remote = data.data as unknown as ErpState;
      lastSerialized = JSON.stringify(remote);
      applyRemoteState(remote);
      setStatus("synced");
      ready = true;
      setRemotePush(schedulePush);
    } else {
      ready = true;
      setRemotePush(schedulePush);
      await push(getState());
    }
  })();

  const channel = supabase
    .channel("erp-state-sync")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "erp_state", filter: `id=eq.${ROW_ID}` },
      (payload) => {
        const row = payload.new as { data?: unknown } | null;
        if (!row?.data) return;
        const serialized = JSON.stringify(row.data);
        if (serialized === lastSerialized) return;
        lastSerialized = serialized;
        applyRemoteState(row.data as Partial<ErpState>);
        setStatus("synced");
      },
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
    setRemotePush(null);
    started = false;
    ready = false;
  };
}
