import { SEED_PROJECTS, SEED_REQUESTS } from "@/lib/seedData";
import { Project, ScopeRequest } from "@/types/clauseguard";

/**
 * In-memory server store seeded with realistic B2B retainer/project data.
 * Attached to `globalThis` so Next.js dev hot-reloads preserve state across requests.
 */
interface ClauseGuardStore {
  projects: Project[];
  requests: ScopeRequest[];
}

const globalForStore = globalThis as unknown as {
  __clauseGuardStore?: ClauseGuardStore;
};

function createInitialStore(): ClauseGuardStore {
  return {
    projects: structuredClone(SEED_PROJECTS),
    requests: structuredClone(SEED_REQUESTS),
  };
}

export function getStore(): ClauseGuardStore {
  if (!globalForStore.__clauseGuardStore) {
    globalForStore.__clauseGuardStore = createInitialStore();
  }
  return globalForStore.__clauseGuardStore;
}
