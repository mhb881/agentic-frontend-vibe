import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useSearchParams } from "react-router";
import { DayAtAGlance } from "@/components/DayAtAGlance";
import { NewTaskModal } from "@/components/NewTaskModal";
import { TaskBoard } from "@/components/TaskBoard";
import { TaskDetailDrawer } from "@/components/TaskDetailDrawer";
import { TopBar } from "@/components/TopBar";
import { fetchLatestFixtures, mergeRefreshedFixtures } from "@/lib/fixtures";
import {
  loadDurableState,
  resetDurableState,
  saveDurableState,
} from "@/lib/storage";
import type { PersistedState, SourceFilter, TaskItem, TaskStatus } from "@/types";

const VALID_SOURCES: Set<string> = new Set([
  "all",
  "slack",
  "gmail",
  "calendar",
  "manual",
]);

function MissionControlShell({ mode }: { mode: "all" | "overview" | "board" }) {
  const [state, setState] = useState<PersistedState>(() => loadDurableState());
  const [searchParams, setSearchParams] = useSearchParams();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [notice, setNotice] = useState<string>("");
  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [newTaskDefaultStatus, setNewTaskDefaultStatus] =
    useState<TaskStatus>("todo");

  const rawSource = searchParams.get("source") ?? "all";
  const sourceFilter: SourceFilter = VALID_SOURCES.has(rawSource)
    ? (rawSource as SourceFilter)
    : "all";

  const selectedTaskId = searchParams.get("task");
  const selectedTask = selectedTaskId
    ? state.tasks.find((t) => t.id === selectedTaskId) ?? null
    : null;

  useEffect(() => {
    saveDurableState(state);
  }, [state]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function setSourceFilter(next: SourceFilter) {
    const updated = new URLSearchParams(searchParams);
    if (next === "all") {
      updated.delete("source");
    } else {
      updated.set("source", next);
    }
    setSearchParams(updated, { replace: true });
  }

  function openTask(taskId: string) {
    const updated = new URLSearchParams(searchParams);
    updated.set("task", taskId);
    setSearchParams(updated);
  }

  function closeTask() {
    const updated = new URLSearchParams(searchParams);
    updated.delete("task");
    setSearchParams(updated, { replace: true });
  }

  function handleUpdateTask(taskId: string, patch: Partial<TaskItem>) {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? { ...t, ...patch, updatedAt: new Date().toISOString() }
          : t
      ),
    }));
  }

  function handleUpdateStatus(taskId: string, status: TaskStatus) {
    handleUpdateTask(taskId, { status });
  }

  function handleCreateTask(task: TaskItem) {
    setState((prev) => ({
      ...prev,
      tasks: [task, ...prev.tasks],
    }));
    setNotice(`Added "${task.title}"`);
  }

  function handleDeleteTask(taskId: string) {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
    closeTask();
    setNotice("Manual task deleted");
  }

  function handleToggleMessageResponded(messageId: string) {
    setState((prev) => {
      const exists = prev.respondedMessageIds.includes(messageId);
      return {
        ...prev,
        respondedMessageIds: exists
          ? prev.respondedMessageIds.filter((id) => id !== messageId)
          : [...prev.respondedMessageIds, messageId],
      };
    });
  }

  async function handleRefresh() {
    setIsRefreshing(true);
    try {
      const fresh = await fetchLatestFixtures();
      setState((prev) => {
        const summary = mergeRefreshedFixtures(prev, fresh);
        const totalAdded =
          summary.addedTasks +
          summary.addedSlack +
          summary.addedGmail +
          summary.addedCalendar;
        setNotice(
          totalAdded > 0
            ? `Refreshed fixtures (+${totalAdded} item${totalAdded === 1 ? "" : "s"}); manual tasks kept`
            : "Fixtures refreshed; manual tasks and statuses kept"
        );
        return summary.nextState;
      });
    } finally {
      setIsRefreshing(false);
    }
  }

  function handleReset() {
    const restored = resetDurableState();
    setState(restored);
    closeTask();
    setNotice("Demo data reset to original state");
  }

  return (
    <div className="min-h-screen">
      <TopBar
        referenceDate={state.referenceDate}
        timeZone={state.timeZone}
        isRefreshing={isRefreshing}
        onNewTask={() => {
          setNewTaskDefaultStatus("todo");
          setNewTaskOpen(true);
        }}
        onRefresh={handleRefresh}
        onReset={handleReset}
      />

      <main className="mx-auto max-w-[1400px] space-y-8 px-4 py-6 sm:px-6 lg:px-8">
        {notice && (
          <div
            role="status"
            aria-live="polite"
            className="inline-flex items-center rounded-full border border-[#cdc5fd] bg-[#efedff] px-4 py-1.5 text-xs font-semibold text-[#3c2fc2]"
          >
            {notice}
          </div>
        )}

        {(mode === "all" || mode === "overview") && (
          <DayAtAGlance
            tasks={state.tasks}
            slack={state.slack}
            gmail={state.gmail}
            calendar={state.calendar}
            respondedMessageIds={state.respondedMessageIds}
            onOpenTask={openTask}
            onUpdateStatus={handleUpdateStatus}
            onToggleMessageResponded={handleToggleMessageResponded}
          />
        )}

        {(mode === "all" || mode === "board") && (
          <TaskBoard
            tasks={state.tasks}
            sourceFilter={sourceFilter}
            onSourceFilterChange={setSourceFilter}
            onOpenTask={openTask}
            onUpdateStatus={handleUpdateStatus}
            onNewTaskInColumn={(status) => {
              setNewTaskDefaultStatus(status);
              setNewTaskOpen(true);
            }}
          />
        )}
      </main>

      <TaskDetailDrawer
        task={selectedTask}
        slack={state.slack}
        gmail={state.gmail}
        calendar={state.calendar}
        onClose={closeTask}
        onUpdateTask={handleUpdateTask}
        onDeleteTask={handleDeleteTask}
      />

      <NewTaskModal
        open={newTaskOpen}
        defaultStatus={newTaskDefaultStatus}
        onClose={() => setNewTaskOpen(false)}
        onCreate={handleCreateTask}
      />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<MissionControlShell mode="all" />} />
      <Route path="/overview" element={<MissionControlShell mode="overview" />} />
      <Route path="/board" element={<MissionControlShell mode="board" />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
