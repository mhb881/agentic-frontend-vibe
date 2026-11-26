import { Check, CheckCircle2, Clock, Hourglass, MapPin } from "lucide-react";
import { SourceBadge } from "@/components/SourceBadge";
import {
  extractDisplayName,
  formatClockTime,
  formatDueBadge,
  formatTimeRange,
  isReferenceToday,
} from "@/lib/date";
import type {
  CalendarEvent,
  GmailMessage,
  SlackMessage,
  TaskItem,
  TaskStatus,
} from "@/types";

interface DayAtAGlanceProps {
  tasks: TaskItem[];
  slack: SlackMessage[];
  gmail: GmailMessage[];
  calendar: CalendarEvent[];
  respondedMessageIds: string[];
  onOpenTask: (taskId: string) => void;
  onUpdateStatus: (taskId: string, status: TaskStatus) => void;
  onToggleMessageResponded: (messageId: string) => void;
}

type InboxMessage =
  | {
      id: string;
      source: "gmail";
      sender: string;
      channelOrSubject: string;
      snippet: string;
      timestamp: string;
      linkedTaskId?: string;
    }
  | {
      id: string;
      source: "slack";
      sender: string;
      channelOrSubject: string;
      snippet: string;
      timestamp: string;
      linkedTaskId?: string;
    };

export function DayAtAGlance({
  tasks,
  slack,
  gmail,
  calendar,
  respondedMessageIds,
  onOpenTask,
  onUpdateStatus,
  onToggleMessageResponded,
}: DayAtAGlanceProps) {
  const respondedSet = new Set(respondedMessageIds);

  // Top priorities: Urgent tasks sorted by due time, falling back to earliest To do tasks
  const urgentTasks = tasks
    .filter((t) => t.status === "urgent")
    .sort((a, b) => (a.dueAt ?? "9999").localeCompare(b.dueAt ?? "9999"));
  const fallbackTodo = tasks
    .filter((t) => t.status === "todo")
    .sort((a, b) => (a.dueAt ?? "9999").localeCompare(b.dueAt ?? "9999"));
  const topPriorities =
    urgentTasks.length > 0 ? urgentTasks.slice(0, 4) : fallbackTodo.slice(0, 3);

  // Messages needing a response (Slack + Gmail)
  const taskBySourceId = new Map<string, TaskItem>();
  for (const task of tasks) {
    if (task.sourceId && !taskBySourceId.has(task.sourceId)) {
      taskBySourceId.set(task.sourceId, task);
    }
  }

  const allNeedsResponse: InboxMessage[] = [
    ...gmail
      .filter((m) => m.needsResponse)
      .map((m) => ({
        id: m.id,
        source: "gmail" as const,
        sender: extractDisplayName(m.from),
        channelOrSubject: m.subject,
        snippet: m.preview,
        timestamp: m.receivedAt,
        linkedTaskId: taskBySourceId.get(m.id)?.id,
      })),
    ...slack
      .filter((m) => m.needsResponse)
      .map((m) => ({
        id: m.id,
        source: "slack" as const,
        sender: m.author,
        channelOrSubject: m.channel,
        snippet: m.text,
        timestamp: m.sentAt,
        linkedTaskId: taskBySourceId.get(m.id)?.id,
      })),
  ].sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  const pendingResponses = allNeedsResponse.filter((m) => !respondedSet.has(m.id));

  // Schedule sorted chronologically
  const sortedSchedule = [...calendar].sort((a, b) =>
    a.startsAt.localeCompare(b.startsAt)
  );

  // Waiting on someone else
  const waitingItems = tasks
    .filter((t) => t.status !== "done" && (t.status === "blocked" || Boolean(t.waitingOn?.trim())))
    .sort((a, b) => (a.dueAt ?? "9999").localeCompare(b.dueAt ?? "9999"));

  // Upcoming deadlines (open tasks with dueAt)
  const upcomingDeadlines = tasks
    .filter((t) => t.status !== "done" && Boolean(t.dueAt))
    .sort((a, b) => (a.dueAt ?? "").localeCompare(b.dueAt ?? ""))
    .slice(0, 5);

  return (
    <section aria-labelledby="overview-heading" className="space-y-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="overview-heading" className="text-xl font-bold tracking-tight text-[#191c24]">
          Day at a glance
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
        {/* Top priorities */}
        <article className="bento-card flex flex-col overflow-hidden lg:col-span-5">
          <div className="acrylic-coral flex items-center justify-between gap-2 border-b px-5 py-3.5">
            <h3 className="text-base font-bold text-[#191c24]">Top priorities</h3>
            <span className="font-mono-tabular shrink-0 whitespace-nowrap rounded-full bg-white/85 px-2.5 py-0.5 text-xs font-semibold text-[#9b1e14]">
              {urgentTasks.length > 0 ? `${urgentTasks.length} urgent` : `${topPriorities.length} up next`}
            </span>
          </div>

          <div className="flex flex-1 flex-col divide-y divide-[rgba(25,28,36,0.07)] p-2">
            {topPriorities.length === 0 ? (
              <div className="flex flex-1 items-center justify-center p-6 text-sm text-[#535968]">
                No open priorities right now.
              </div>
            ) : (
              topPriorities.map((task) => {
                const due = formatDueBadge(task.dueAt);
                return (
                  <div
                    key={task.id}
                    className="flex items-start gap-3 rounded-2xl p-3 transition hover:bg-[#faf8f4]"
                  >
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(task.id, "done")}
                      aria-label={`Mark "${task.title}" done`}
                      className="mt-0.5 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#f14a3b] bg-white text-transparent transition hover:bg-[#ffece9] hover:text-[#9b1e14]"
                    >
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </button>

                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onOpenTask(task.id)}
                        className="block w-full cursor-pointer text-left text-sm font-semibold text-[#191c24] hover:text-[#2045db]"
                      >
                        {task.title}
                      </button>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <SourceBadge source={task.source} />
                        {task.person && (
                          <span className="text-xs font-medium text-[#535968]">
                            {task.person}
                          </span>
                        )}
                        <span
                          className={`font-mono-tabular text-xs font-semibold ${
                            due.urgency === "imminent" ? "text-[#b72216]" : "text-[#535968]"
                          }`}
                        >
                          {due.label}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </article>

        {/* Messages needing a response */}
        <article className="bento-card flex flex-col overflow-hidden lg:col-span-7">
          <div className="acrylic-blush flex items-center justify-between gap-2 border-b px-5 py-3.5">
            <h3 className="text-base font-bold text-[#191c24]">Messages needing a response</h3>
            <span className="font-mono-tabular shrink-0 whitespace-nowrap rounded-full bg-white/85 px-2.5 py-0.5 text-xs font-semibold text-[#9e2148]">
              {pendingResponses.length} pending
            </span>
          </div>

          <div className="flex flex-1 flex-col divide-y divide-[rgba(25,28,36,0.07)] p-2">
            {pendingResponses.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center text-sm text-[#535968]">
                <CheckCircle2 className="h-6 w-6 text-[#688708]" aria-hidden="true" />
                <p>All flagged Slack and Gmail messages are handled.</p>
                {respondedMessageIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      respondedMessageIds.forEach((id) => onToggleMessageResponded(id))
                    }
                    className="cursor-pointer text-xs font-semibold text-[#2045db] underline underline-offset-2"
                  >
                    Restore {respondedMessageIds.length} handled message
                    {respondedMessageIds.length === 1 ? "" : "s"}
                  </button>
                )}
              </div>
            ) : (
              pendingResponses.map((msg) => (
                <div
                  key={msg.id}
                  className="flex flex-col justify-between gap-2.5 rounded-2xl p-3 transition hover:bg-[#faf8f4] sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <SourceBadge
                        source={msg.source}
                        detail={msg.source === "slack" ? msg.channelOrSubject : "Gmail"}
                      />
                      <span className="text-sm font-semibold text-[#191c24]">
                        {msg.sender}
                      </span>
                      {msg.source === "gmail" && (
                        <span className="truncate text-sm font-medium text-[#535968]">
                          · {msg.channelOrSubject}
                        </span>
                      )}
                      <span className="font-mono-tabular text-xs text-[#6c7282]">
                        {formatClockTime(msg.timestamp)}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-[#535968]">
                      {msg.snippet}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {msg.linkedTaskId && (
                      <button
                        type="button"
                        onClick={() => onOpenTask(msg.linkedTaskId!)}
                        className="cursor-pointer rounded-full border border-[rgba(25,28,36,0.12)] bg-white px-3 py-1 text-xs font-semibold text-[#191c24] transition hover:bg-[#e8eeff] hover:text-[#1733a8]"
                      >
                        Open task
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onToggleMessageResponded(msg.id)}
                      className="cursor-pointer rounded-full bg-[#f5f3ec] px-3 py-1 text-xs font-semibold text-[#535968] transition hover:bg-[#f3f9d4] hover:text-[#2c3807]"
                    >
                      Mark replied
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </article>

        {/* Schedule */}
        <article className="bento-card flex flex-col overflow-hidden lg:col-span-4">
          <div className="acrylic-lime flex items-center justify-between gap-2 border-b px-5 py-3.5">
            <h3 className="text-base font-bold text-[#191c24]">Schedule</h3>
            <span className="font-mono-tabular shrink-0 whitespace-nowrap rounded-full bg-white/85 px-2.5 py-0.5 text-xs font-semibold text-[#2c3807]">
              {sortedSchedule.filter((e) => isReferenceToday(e.startsAt)).length} today
            </span>
          </div>

          <ul className="flex flex-1 flex-col divide-y divide-[rgba(25,28,36,0.07)] p-2">
            {sortedSchedule.map((ev, index) => {
              const today = isReferenceToday(ev.startsAt);
              const isNextUp = index === 0 && today;
              return (
                <li
                  key={ev.id}
                  className={`rounded-2xl p-3 ${isNextUp ? "bg-[#f7fbe6]" : ""}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tabular text-xs font-semibold text-[#2c3807]">
                      {today ? formatTimeRange(ev.startsAt, ev.endsAt) : `Tomorrow · ${formatTimeRange(ev.startsAt, ev.endsAt)}`}
                    </span>
                    {isNextUp && (
                      <span className="rounded-full bg-[#c8e635] px-2 py-0.5 text-[11px] font-bold text-[#242e05]">
                        Next
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#191c24]">{ev.title}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#535968]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" aria-hidden="true" />
                      {ev.location}
                    </span>
                    {ev.attendees.length > 0 && (
                      <span>with {ev.attendees.join(", ")}</span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </article>

        {/* Waiting on someone else */}
        <article className="bento-card flex flex-col overflow-hidden lg:col-span-4">
          <div className="acrylic-butter flex items-center justify-between gap-2 border-b px-5 py-3.5">
            <h3 className="text-base font-bold text-[#191c24]">Waiting on someone</h3>
            <span className="font-mono-tabular shrink-0 whitespace-nowrap rounded-full bg-white/85 px-2.5 py-0.5 text-xs font-semibold text-[#5c4500]">
              {waitingItems.length} waiting
            </span>
          </div>

          <div className="flex flex-1 flex-col divide-y divide-[rgba(25,28,36,0.07)] p-2">
            {waitingItems.length === 0 ? (
              <div className="flex flex-1 items-center justify-center p-6 text-sm text-[#535968]">
                Nothing waiting on others.
              </div>
            ) : (
              waitingItems.map((task) => {
                const due = formatDueBadge(task.dueAt);
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => onOpenTask(task.id)}
                    className="flex w-full cursor-pointer items-start gap-3 rounded-2xl p-3 text-left transition hover:bg-[#faf8f4]"
                  >
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#fff4ca] text-xs font-bold text-[#5c4500] ring-1 ring-[#eed781]">
                      {(task.waitingOn ?? task.person ?? "?").slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#5c4500]">
                          <Hourglass className="h-3 w-3" aria-hidden="true" />
                          {task.waitingOn || task.person || "Someone else"}
                        </span>
                        <span className="font-mono-tabular text-xs text-[#6c7282]">
                          {due.label}
                        </span>
                      </div>
                      <p className="mt-0.5 text-sm font-semibold text-[#191c24]">
                        {task.title}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </article>

        {/* Deadlines */}
        <article className="bento-card flex flex-col overflow-hidden lg:col-span-4">
          <div className="acrylic-cobalt flex items-center justify-between gap-2 border-b px-5 py-3.5">
            <h3 className="text-base font-bold text-[#191c24]">Deadlines</h3>
            <span className="font-mono-tabular shrink-0 whitespace-nowrap rounded-full bg-white/85 px-2.5 py-0.5 text-xs font-semibold text-[#1733a8]">
              Next {upcomingDeadlines.length}
            </span>
          </div>

          <div className="flex flex-1 flex-col divide-y divide-[rgba(25,28,36,0.07)] p-2">
            {upcomingDeadlines.length === 0 ? (
              <div className="flex flex-1 items-center justify-center p-6 text-sm text-[#535968]">
                No upcoming deadlines.
              </div>
            ) : (
              upcomingDeadlines.map((task) => {
                const due = formatDueBadge(task.dueAt);
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => onOpenTask(task.id)}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl p-3 text-left transition hover:bg-[#faf8f4]"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#191c24]">
                        {task.title}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <SourceBadge source={task.source} />
                        {task.person && (
                          <span className="text-xs text-[#535968]">{task.person}</span>
                        )}
                      </div>
                    </div>
                    <span
                      className={`font-mono-tabular inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        due.urgency === "imminent"
                          ? "bg-[#ffece9] text-[#9b1e14]"
                          : "bg-[#f5f3ec] text-[#535968]"
                      }`}
                    >
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {due.label}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </article>
      </div>
    </section>
  );
}
