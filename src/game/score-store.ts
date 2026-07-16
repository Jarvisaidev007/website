import type { RunState } from "./types";

/**
 * Run history keyed to the connected wallet — no email auth.
 *
 * Supabase-ready: every finished run is queued locally; when the Supabase
 * project is provisioned, `flushRuns` pushes the queue to a `runs` table:
 *
 *   create table runs (
 *     id bigint generated always as identity primary key,
 *     address text not null,
 *     score integer not null,
 *     coins integer not null,
 *     world text not null,
 *     created_at timestamptz default now()
 *   );
 */

const RUNS_KEY = "peper-runs";

export interface RunRecord {
  address: string | null;
  score: number;
  coins: number;
  world: number;
  at: string;
}

export function recordRun(state: RunState, address: string | null) {
  const runs: RunRecord[] = JSON.parse(localStorage.getItem(RUNS_KEY) || "[]");
  runs.push({
    address,
    score: Math.round(state.score),
    coins: state.coins,
    world: state.worldIndex,
    at: new Date().toISOString(),
  });
  localStorage.setItem(RUNS_KEY, JSON.stringify(runs.slice(-200)));
}

export function bestForAddress(address: string | null): number {
  const runs: RunRecord[] = JSON.parse(localStorage.getItem(RUNS_KEY) || "[]");
  return runs
    .filter((run) => run.address === address)
    .reduce((best, run) => Math.max(best, run.score), 0);
}

// TODO(supabase): once provisioned —
// import { createClient } from "@supabase/supabase-js";
// const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
// export async function flushRuns() {
//   const runs: RunRecord[] = JSON.parse(localStorage.getItem(RUNS_KEY) || "[]");
//   const pending = runs.filter((r) => r.address);
//   if (pending.length) await supabase.from("runs").insert(pending);
// }
