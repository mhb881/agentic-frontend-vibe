import calendarSeed from "@/fixtures/calendar.json";
import gmailSeed from "@/fixtures/gmail.json";
import slackSeed from "@/fixtures/slack.json";
import tasksSeed from "@/fixtures/tasks.json";
import type {
  CalendarEvent,
  GmailMessage,
  MissionControlFixtures,
  PersistedState,
  RefreshSummary,
  SlackMessage,
  TaskItem,
} from "@/types";

interface RawTasksFile {
  referenceDate: string;
  timeZone: string;
  tasks: TaskItem[];
}

interface RawSlackFile {
  messages: SlackMessage[];
}

interface RawGmailFile {
  messages: GmailMessage[];
}

interface RawCalendarFile {
  events: CalendarEvent[];
}

export function getBundledFixtures(): MissionControlFixtures {
  const rawTasks = tasksSeed as RawTasksFile;
  const rawSlack = slackSeed as RawSlackFile;
  const rawGmail = gmailSeed as RawGmailFile;
  const rawCalendar = calendarSeed as RawCalendarFile;

  return {
    referenceDate: rawTasks.referenceDate,
    timeZone: rawTasks.timeZone,
    tasks: rawTasks.tasks.map((t) => ({ ...t, isManual: false })),
    slack: rawSlack.messages.map((m) => ({ ...m })),
    gmail: rawGmail.messages.map((m) => ({ ...m })),
    calendar: rawCalendar.events.map((e) => ({ ...e })),
  };
}

async function fetchJsonOrFallback<T>(url: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export async function fetchLatestFixtures(): Promise<MissionControlFixtures> {
  const bundled = getBundledFixtures();
  const [tasksData, slackData, gmailData, calendarData] = await Promise.all([
    fetchJsonOrFallback<RawTasksFile>("/fixtures/tasks.json", {
      referenceDate: bundled.referenceDate,
      timeZone: bundled.timeZone,
      tasks: bundled.tasks,
    }),
    fetchJsonOrFallback<RawSlackFile>("/fixtures/slack.json", {
      messages: bundled.slack,
    }),
    fetchJsonOrFallback<RawGmailFile>("/fixtures/gmail.json", {
      messages: bundled.gmail,
    }),
    fetchJsonOrFallback<RawCalendarFile>("/fixtures/calendar.json", {
      events: bundled.calendar,
    }),
  ]);

  return {
    referenceDate: tasksData.referenceDate || bundled.referenceDate,
    timeZone: tasksData.timeZone || bundled.timeZone,
    tasks: (tasksData.tasks ?? bundled.tasks).map((t) => ({ ...t, isManual: false })),
    slack: (slackData.messages ?? bundled.slack).map((m) => ({ ...m })),
    gmail: (gmailData.messages ?? bundled.gmail).map((m) => ({ ...m })),
    calendar: (calendarData.events ?? bundled.calendar).map((e) => ({ ...e })),
  };
}

function mergeById<T extends { id: string }>(
  existing: T[],
  incoming: T[]
): { merged: T[]; added: number } {
  const seen = new Set(existing.map((item) => item.id));
  const additions = incoming.filter((item) => !seen.has(item.id));
  return {
    merged: [...existing, ...additions],
    added: additions.length,
  };
}

/**
 * Refresh inserts missing fixture records, preserves existing task statuses and edits,
 * and never overwrites user-created manual tasks.
 */
export function mergeRefreshedFixtures(
  current: PersistedState,
  fresh: MissionControlFixtures
): RefreshSummary {
  const tasksMerge = mergeById(current.tasks, fresh.tasks);
  const slackMerge = mergeById(current.slack, fresh.slack);
  const gmailMerge = mergeById(current.gmail, fresh.gmail);
  const calendarMerge = mergeById(current.calendar, fresh.calendar);

  const nextState: PersistedState = {
    ...current,
    referenceDate: fresh.referenceDate,
    timeZone: fresh.timeZone,
    tasks: tasksMerge.merged,
    slack: slackMerge.merged,
    gmail: gmailMerge.merged,
    calendar: calendarMerge.merged,
    lastRefreshedAt: new Date().toISOString(),
  };

  return {
    nextState,
    addedTasks: tasksMerge.added,
    addedSlack: slackMerge.added,
    addedGmail: gmailMerge.added,
    addedCalendar: calendarMerge.added,
  };
}
