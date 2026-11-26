import { getBundledFixtures } from "@/lib/fixtures";
import type { PersistedState } from "@/types";

const STORAGE_KEY = "mission-control:durable-state:v1";

export function createSeedState(): PersistedState {
  const fixtures = getBundledFixtures();
  return {
    version: 1,
    referenceDate: fixtures.referenceDate,
    timeZone: fixtures.timeZone,
    tasks: fixtures.tasks,
    slack: fixtures.slack,
    gmail: fixtures.gmail,
    calendar: fixtures.calendar,
    respondedMessageIds: [],
    lastRefreshedAt: fixtures.referenceDate,
  };
}

function isValidPersistedState(value: unknown): value is PersistedState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<PersistedState>;
  return (
    candidate.version === 1 &&
    Array.isArray(candidate.tasks) &&
    Array.isArray(candidate.slack) &&
    Array.isArray(candidate.gmail) &&
    Array.isArray(candidate.calendar) &&
    Array.isArray(candidate.respondedMessageIds)
  );
}

export function loadDurableState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState();
      saveDurableState(seed);
      return seed;
    }
    const parsed: unknown = JSON.parse(raw);
    if (isValidPersistedState(parsed)) {
      return parsed;
    }
  } catch {
    // Fall back to clean seed state if storage is unavailable or malformed
  }
  const seed = createSeedState();
  saveDurableState(seed);
  return seed;
}

export function saveDurableState(state: PersistedState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
}

export function resetDurableState(): PersistedState {
  const seed = createSeedState();
  saveDurableState(seed);
  return seed;
}
