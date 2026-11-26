import { useEffect, useState } from "react";
import { ExternalLink, Trash2, X } from "lucide-react";
import { SourceBadge } from "@/components/SourceBadge";
import { BOARD_COLUMNS } from "@/lib/constants";
import {
  extractDisplayName,
  formatClockTime,
  formatDueBadge,
  formatTimeRange,
} from "@/lib/date";
import type {
  CalendarEvent,
  GmailMessage,
  SlackMessage,
  TaskItem,
  TaskStatus,
} from "@/types";

interface TaskDetailDrawerProps {
  task: TaskItem | null;
  slack: SlackMessage[];
  gmail: GmailMessage[];
  calendar: CalendarEvent[];
  onClose: () => void;
  onUpdateTask: (taskId: string, patch: Partial<TaskItem>) => void;
  onDeleteTask: (taskId: string) => void;
}

export function TaskDetailDrawer({
  task,
  slack,
  gmail,
  calendar,
  onClose,
  onUpdateTask,
  onDeleteTask,
}: TaskDetailDrawerProps) {
  const [titleDraft, setTitleDraft] = useState("");
  const [descriptionDraft, setDescriptionDraft] = useState("");
  const [waitingOnDraft, setWaitingOnDraft] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!task) return;
    setTitleDraft(task.title);
    setDescriptionDraft(task.description);
    setWaitingOnDraft(task.waitingOn ?? "");
    setConfirmDelete(false);
  }, [task]);

  useEffect(() => {
    if (!task) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [task, onClose]);

  if (!task) return null;

  const due = formatDueBadge(task.dueAt);
  const linkedSlack = task.sourceId
    ? slack.find((m) => m.id === task.sourceId)
    : undefined;
  const linkedGmail = task.sourceId
    ? gmail.find((m) => m.id === task.sourceId)
    : undefined;
  const linkedCalendar = task.sourceId
    ? calendar.find((e) => e.id === task.sourceId)
    : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#191c24]/30 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-detail-title"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-lg flex-col border-l border-[rgba(25,28,36,0.12)] bg-[#fcfbf8] shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[rgba(25,28,36,0.08)] bg-white px-6 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <SourceBadge source={task.source} />
            {task.isManual && (
              <span className="rounded-full bg-[#e8eeff] px-2.5 py-0.5 text-xs font-semibold text-[#1733a8]">
                Created manually
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close task details"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[rgba(25,28,36,0.12)] bg-white text-[#535968] hover:bg-[#f5f3ec] hover:text-[#191c24]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          <div>
            {task.isManual ? (
              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="detail-title-input"
                    className="mb-1 block text-xs font-semibold text-[#535968]"
                  >
                    Task title
                  </label>
                  <input
                    id="detail-title-input"
                    type="text"
                    value={titleDraft}
                    onChange={(e) => setTitleDraft(e.target.value)}
                    onBlur={() => {
                      const trimmed = titleDraft.trim();
                      if (trimmed && trimmed !== task.title) {
                        onUpdateTask(task.id, { title: trimmed });
                      }
                    }}
                    className="w-full rounded-xl border border-[rgba(25,28,36,0.15)] bg-white px-3.5 py-2 text-lg font-bold text-[#191c24]"
                  />
                  <h2 id="task-detail-title" className="sr-only">
                    {task.title}
                  </h2>
                </div>
                <div>
                  <label
                    htmlFor="detail-desc-input"
                    className="mb-1 block text-xs font-semibold text-[#535968]"
                  >
                    Notes
                  </label>
                  <textarea
                    id="detail-desc-input"
                    rows={3}
                    value={descriptionDraft}
                    onChange={(e) => setDescriptionDraft(e.target.value)}
                    onBlur={() => {
                      if (descriptionDraft !== task.description) {
                        onUpdateTask(task.id, { description: descriptionDraft });
                      }
                    }}
                    className="w-full rounded-xl border border-[rgba(25,28,36,0.15)] bg-white px-3.5 py-2 text-sm text-[#191c24]"
                  />
                </div>
              </div>
            ) : (
              <>
                <h2
                  id="task-detail-title"
                  className="text-xl font-bold leading-snug text-[#191c24]"
                >
                  {task.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#535968]">
                  {task.description}
                </p>
              </>
            )}
          </div>

          {/* Status switcher */}
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#535968]">
              Status
            </p>
            <div className="flex flex-wrap gap-2">
              {BOARD_COLUMNS.map((col) => {
                const active = task.status === col.id;
                return (
                  <button
                    key={col.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onUpdateTask(task.id, { status: col.id as TaskStatus })
                    }
                    className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? col.activePillClass
                        : "border-[rgba(25,28,36,0.12)] bg-white text-[#535968] hover:bg-[#f5f3ec]"
                    }`}
                  >
                    {col.title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Key metadata */}
          <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-[rgba(25,28,36,0.08)] bg-white p-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold text-[#6c7282]">Due</dt>
              <dd className="font-mono-tabular mt-0.5 text-sm font-semibold text-[#191c24]">
                {due.label}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-[#6c7282]">Person</dt>
              <dd className="mt-0.5 text-sm font-semibold text-[#191c24]">
                {task.person || "Unassigned"}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="detail-waiting-on"
                className="block text-xs font-semibold text-[#6c7282]"
              >
                Waiting on someone
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  id="detail-waiting-on"
                  type="text"
                  value={waitingOnDraft}
                  placeholder="Optional person name (e.g. Riley)"
                  onChange={(e) => setWaitingOnDraft(e.target.value)}
                  onBlur={() => {
                    const normalized = waitingOnDraft.trim() || undefined;
                    if (normalized !== task.waitingOn) {
                      onUpdateTask(task.id, { waitingOn: normalized });
                    }
                  }}
                  className="flex-1 rounded-xl border border-[rgba(25,28,36,0.14)] bg-[#faf8f4] px-3 py-1.5 text-sm text-[#191c24]"
                />
                {waitingOnDraft && (
                  <button
                    type="button"
                    onClick={() => {
                      setWaitingOnDraft("");
                      onUpdateTask(task.id, { waitingOn: undefined });
                    }}
                    className="cursor-pointer rounded-xl border border-[rgba(25,28,36,0.12)] px-3 py-1.5 text-xs font-semibold text-[#535968] hover:bg-[#f5f3ec]"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </dl>

          {/* Linked source context */}
          {linkedSlack && (
            <div className="acrylic-violet rounded-2xl border p-4">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#3c2fc2]">
                <span>
                  {linkedSlack.channel} · {linkedSlack.author}
                </span>
                <span className="font-mono-tabular">
                  {formatClockTime(linkedSlack.sentAt)}
                </span>
              </div>
              <p className="mt-2 text-sm text-[#191c24]">{linkedSlack.text}</p>
            </div>
          )}

          {linkedGmail && (
            <div className="acrylic-blush rounded-2xl border p-4">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#9e2148]">
                <span>From {extractDisplayName(linkedGmail.from)}</span>
                <span className="font-mono-tabular">
                  {formatClockTime(linkedGmail.receivedAt)}
                </span>
              </div>
              <p className="mt-1 text-sm font-bold text-[#191c24]">
                {linkedGmail.subject}
              </p>
              <p className="mt-1 text-sm text-[#535968]">{linkedGmail.preview}</p>
            </div>
          )}

          {linkedCalendar && (
            <div className="acrylic-lime rounded-2xl border p-4">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#2c3807]">
                <span>{linkedCalendar.location}</span>
                <span className="font-mono-tabular">
                  {formatTimeRange(linkedCalendar.startsAt, linkedCalendar.endsAt)}
                </span>
              </div>
              <p className="mt-1 text-sm font-bold text-[#191c24]">
                {linkedCalendar.title}
              </p>
              {linkedCalendar.attendees.length > 0 && (
                <p className="mt-1 text-xs text-[#2c3807]">
                  Attendees: {linkedCalendar.attendees.join(", ")}
                </p>
              )}
            </div>
          )}

          {task.url && (
            <a
              href={task.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2045db] underline underline-offset-4 hover:text-[#1733a8]"
            >
              <span>Open source item</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>

        {task.isManual && (
          <div className="flex items-center justify-between border-t border-[rgba(25,28,36,0.08)] bg-white px-6 py-4">
            {confirmDelete ? (
              <div className="flex w-full items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#9b1e14]">
                  Delete this manual task?
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    className="cursor-pointer rounded-full bg-[#f14a3b] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#d63628]"
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="cursor-pointer rounded-full border border-[rgba(25,28,36,0.12)] px-3.5 py-1.5 text-xs font-semibold text-[#535968]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#9b1e14] hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete manual task</span>
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
