export type TaskStatus = "urgent" | "todo" | "blocked" | "backlog" | "done";

export type TaskSource = "slack" | "gmail" | "calendar" | "manual";

export type SourceFilter = "all" | TaskSource;

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  source: TaskSource;
  person?: string;
  waitingOn?: string;
  dueAt?: string;
  sourceId?: string;
  url?: string;
  isManual?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface SlackMessage {
  id: string;
  source: "slack";
  channel: string;
  author: string;
  sentAt: string;
  text: string;
  needsResponse: boolean;
  url?: string;
}

export interface GmailMessage {
  id: string;
  source: "gmail";
  from: string;
  subject: string;
  preview: string;
  receivedAt: string;
  needsResponse: boolean;
  url?: string;
}

export interface CalendarEvent {
  id: string;
  source: "calendar";
  title: string;
  startsAt: string;
  endsAt: string;
  attendees: string[];
  location: string;
  url?: string;
}

export interface MissionControlFixtures {
  referenceDate: string;
  timeZone: string;
  tasks: TaskItem[];
  slack: SlackMessage[];
  gmail: GmailMessage[];
  calendar: CalendarEvent[];
}

export interface PersistedState {
  version: 1;
  referenceDate: string;
  timeZone: string;
  tasks: TaskItem[];
  slack: SlackMessage[];
  gmail: GmailMessage[];
  calendar: CalendarEvent[];
  respondedMessageIds: string[];
  lastRefreshedAt: string;
}

export interface RefreshSummary {
  nextState: PersistedState;
  addedTasks: number;
  addedSlack: number;
  addedGmail: number;
  addedCalendar: number;
}
