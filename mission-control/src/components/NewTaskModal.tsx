import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { BOARD_COLUMNS } from "@/lib/constants";
import { localChicagoInputToIso } from "@/lib/date";
import type { TaskItem, TaskStatus } from "@/types";

interface NewTaskModalProps {
  open: boolean;
  defaultStatus: TaskStatus;
  onClose: () => void;
  onCreate: (task: TaskItem) => void;
}

export function NewTaskModal({
  open,
  defaultStatus,
  onClose,
  onCreate,
}: NewTaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [person, setPerson] = useState("");
  const [waitingOn, setWaitingOn] = useState("");
  const [dueLocal, setDueLocal] = useState("2026-08-11T15:00");
  const [error, setError] = useState("");

  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setTitle("");
    setDescription("");
    setStatus(defaultStatus);
    setPerson("");
    setWaitingOn("");
    setDueLocal("2026-08-11T15:00");
    setError("");
    const timer = window.setTimeout(() => titleInputRef.current?.focus(), 20);
    return () => window.clearTimeout(timer);
  }, [open, defaultStatus]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError("Enter a task title.");
      titleInputRef.current?.focus();
      return;
    }

    const nowIso = new Date().toISOString();
    const newTask: TaskItem = {
      id: `manual-${Date.now()}`,
      title: cleanTitle,
      description: description.trim() || "Manual task added in Mission Control.",
      status,
      source: "manual",
      person: person.trim() || undefined,
      waitingOn: waitingOn.trim() || undefined,
      dueAt: dueLocal ? localChicagoInputToIso(dueLocal) : undefined,
      isManual: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    onCreate(newTask);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#191c24]/35 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-task-heading"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-[24px] border border-[rgba(25,28,36,0.12)] bg-[#fcfbf8] p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="new-task-heading" className="text-lg font-bold text-[#191c24]">
            New task
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close new task modal"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[rgba(25,28,36,0.12)] bg-white text-[#535968] hover:bg-[#f5f3ec]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
          <div>
            <label
              htmlFor="new-task-title"
              className="mb-1 block text-xs font-semibold text-[#191c24]"
            >
              Title
            </label>
            <input
              ref={titleInputRef}
              id="new-task-title"
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError("");
              }}
              placeholder="e.g. Share updated schedule notes"
              className="w-full rounded-xl border border-[rgba(25,28,36,0.16)] bg-white px-3.5 py-2 text-sm text-[#191c24]"
            />
            {error && (
              <p className="mt-1 text-xs font-semibold text-[#b72216]">{error}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="new-task-desc"
              className="mb-1 block text-xs font-semibold text-[#191c24]"
            >
              Details
            </label>
            <textarea
              id="new-task-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional context or next step"
              className="w-full rounded-xl border border-[rgba(25,28,36,0.16)] bg-white px-3.5 py-2 text-sm text-[#191c24]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="new-task-status"
                className="mb-1 block text-xs font-semibold text-[#191c24]"
              >
                Column
              </label>
              <select
                id="new-task-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full rounded-xl border border-[rgba(25,28,36,0.16)] bg-white px-3 py-2 text-sm font-medium text-[#191c24]"
              >
                {BOARD_COLUMNS.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="new-task-due"
                className="mb-1 block text-xs font-semibold text-[#191c24]"
              >
                Due (CT)
              </label>
              <input
                id="new-task-due"
                type="datetime-local"
                value={dueLocal}
                onChange={(e) => setDueLocal(e.target.value)}
                className="font-mono-tabular w-full rounded-xl border border-[rgba(25,28,36,0.16)] bg-white px-3 py-2 text-sm text-[#191c24]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="new-task-person"
                className="mb-1 block text-xs font-semibold text-[#191c24]"
              >
                Person
              </label>
              <input
                id="new-task-person"
                type="text"
                value={person}
                onChange={(e) => setPerson(e.target.value)}
                placeholder="e.g. Avery"
                className="w-full rounded-xl border border-[rgba(25,28,36,0.16)] bg-white px-3.5 py-2 text-sm text-[#191c24]"
              />
            </div>

            <div>
              <label
                htmlFor="new-task-waiting"
                className="mb-1 block text-xs font-semibold text-[#191c24]"
              >
                Waiting on
              </label>
              <input
                id="new-task-waiting"
                type="text"
                value={waitingOn}
                onChange={(e) => setWaitingOn(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-xl border border-[rgba(25,28,36,0.16)] bg-white px-3.5 py-2 text-sm text-[#191c24]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full border border-[rgba(25,28,36,0.14)] bg-white px-4 py-2 text-sm font-semibold text-[#535968] hover:bg-[#f5f3ec]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="tactile-pill cursor-pointer rounded-full bg-[#2045db] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1938b5]"
            >
              Create task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
