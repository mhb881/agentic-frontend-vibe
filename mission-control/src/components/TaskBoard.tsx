import { useState } from "react";
import { Hourglass, Plus } from "lucide-react";
import { SourceBadge } from "@/components/SourceBadge";
import {
  BOARD_COLUMNS,
  SOURCE_FILTER_OPTIONS,
  STATUS_LABEL,
} from "@/lib/constants";
import { formatDueBadge } from "@/lib/date";
import type { SourceFilter, TaskItem, TaskStatus } from "@/types";

interface TaskBoardProps {
  tasks: TaskItem[];
  sourceFilter: SourceFilter;
  onSourceFilterChange: (source: SourceFilter) => void;
  onOpenTask: (taskId: string) => void;
  onUpdateStatus: (taskId: string, status: TaskStatus) => void;
  onNewTaskInColumn: (status: TaskStatus) => void;
}

export function TaskBoard({
  tasks,
  sourceFilter,
  onSourceFilterChange,
  onOpenTask,
  onUpdateStatus,
  onNewTaskInColumn,
}: TaskBoardProps) {
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<TaskStatus | null>(null);

  const countBySource: Record<SourceFilter, number> = {
    all: tasks.length,
    slack: tasks.filter((t) => t.source === "slack").length,
    gmail: tasks.filter((t) => t.source === "gmail").length,
    calendar: tasks.filter((t) => t.source === "calendar").length,
    manual: tasks.filter((t) => t.source === "manual").length,
  };

  const filteredTasks =
    sourceFilter === "all"
      ? tasks
      : tasks.filter((t) => t.source === sourceFilter);

  return (
    <section aria-labelledby="board-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="board-heading"
          className="text-xl font-bold tracking-tight text-[#191c24]"
        >
          Task board
        </h2>

        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter tasks by source"
        >
          {SOURCE_FILTER_OPTIONS.map((option) => {
            const active = sourceFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSourceFilterChange(option.id)}
                className={`tactile-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-[#191c24] bg-[#191c24] text-white"
                    : "border-[rgba(25,28,36,0.12)] bg-white text-[#535968] hover:bg-[#faf8f4] hover:text-[#191c24]"
                }`}
              >
                <span>{option.label}</span>
                <span
                  className={`font-mono-tabular rounded-full px-1.5 py-0.2 text-[11px] ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-[#f5f3ec] text-[#535968]"
                  }`}
                >
                  {countBySource[option.id]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {BOARD_COLUMNS.map((col) => {
          const columnTasks = filteredTasks
            .filter((t) => t.status === col.id)
            .sort((a, b) =>
              (a.dueAt ?? "9999").localeCompare(b.dueAt ?? "9999"),
            );

          const isDropActive = dragOverCol === col.id;

          return (
            <div
              key={col.id}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOverCol !== col.id) setDragOverCol(col.id);
              }}
              onDragLeave={() => {
                if (dragOverCol === col.id) setDragOverCol(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                const droppedId =
                  e.dataTransfer.getData("text/plain") || draggedTaskId;
                if (droppedId) {
                  onUpdateStatus(droppedId, col.id);
                }
                setDraggedTaskId(null);
                setDragOverCol(null);
              }}
              className={`flex min-h-[260px] flex-col rounded-[22px] border bg-[#fbf9f5] p-3 transition ${
                isDropActive
                  ? "border-[#2045db] ring-2 ring-[#2045db]/25"
                  : "border-[rgba(25,28,36,0.09)]"
              }`}
            >
              <div
                className={`mb-3 flex items-center justify-between rounded-2xl border px-3.5 py-2.5 ${col.headerClass}`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${col.accentDotClass}`}
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-bold text-[#191c24]">
                    {col.title}
                  </h3>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono-tabular rounded-full bg-white/85 px-2 py-0.5 text-xs font-semibold text-[#191c24]">
                    {columnTasks.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNewTaskInColumn(col.id)}
                    aria-label={`Add task to ${col.title}`}
                    className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/80 text-[#535968] transition hover:bg-white hover:text-[#191c24]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-2.5">
                {columnTasks.length === 0 ? (
                  <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-[rgba(25,28,36,0.12)] p-4 text-center text-xs font-medium text-[#6c7282]">
                    No tasks
                  </div>
                ) : (
                  columnTasks.map((task) => {
                    const due = formatDueBadge(task.dueAt);
                    return (
                      <article
                        key={task.id}
                        draggable
                        onDragStart={(e) => {
                          setDraggedTaskId(task.id);
                          e.dataTransfer.setData("text/plain", task.id);
                          e.dataTransfer.effectAllowed = "move";
                        }}
                        onDragEnd={() => {
                          setDraggedTaskId(null);
                          setDragOverCol(null);
                        }}
                        className={`bento-card group flex flex-col gap-2.5 rounded-2xl p-3.5 transition hover:-translate-y-0.5 hover:shadow-md ${
                          draggedTaskId === task.id ? "opacity-55" : ""
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <SourceBadge source={task.source} />
                          {task.dueAt && (
                            <span
                              className={`font-mono-tabular shrink-0 whitespace-nowrap text-[11px] font-semibold ${
                                task.status !== "done" &&
                                due.urgency === "imminent"
                                  ? "text-[#b72216]"
                                  : "text-[#6c7282]"
                              }`}
                            >
                              {due.label}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenTask(task.id)}
                          className="cursor-pointer text-left text-sm leading-snug font-semibold text-[#191c24] group-hover:text-[#2045db]"
                        >
                          {task.title}
                        </button>

                        {task.waitingOn && (
                          <p className="inline-flex items-center gap-1.5 rounded-xl bg-[#fff7d6] px-2.5 py-1 text-xs font-semibold text-[#5c4500]">
                            <Hourglass
                              className="h-3 w-3 shrink-0"
                              aria-hidden="true"
                            />
                            <span>Waiting on {task.waitingOn}</span>
                          </p>
                        )}

                        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[rgba(25,28,36,0.06)] pt-2">
                          <span className="truncate text-xs font-medium text-[#535968]">
                            {task.person ||
                              (task.isManual ? "Personal" : "Unassigned")}
                          </span>

                          <label
                            className="sr-only"
                            htmlFor={`status-${task.id}`}
                          >
                            Status for {task.title}
                          </label>
                          <select
                            id={`status-${task.id}`}
                            value={task.status}
                            onChange={(e) =>
                              onUpdateStatus(
                                task.id,
                                e.target.value as TaskStatus,
                              )
                            }
                            className="cursor-pointer rounded-full border border-[rgba(25,28,36,0.12)] bg-[#f5f3ec] px-2.5 py-0.5 text-xs font-semibold text-[#191c24] transition hover:border-[#2045db]"
                          >
                            {BOARD_COLUMNS.map((statusOption) => (
                              <option
                                key={statusOption.id}
                                value={statusOption.id}
                              >
                                {STATUS_LABEL[statusOption.id]}
                              </option>
                            ))}
                          </select>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
