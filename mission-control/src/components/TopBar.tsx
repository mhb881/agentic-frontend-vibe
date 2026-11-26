import { useState } from "react";
import { NavLink } from "react-router";
import { Plus, RefreshCw, RotateCcw } from "lucide-react";
import { formatReferenceHeader } from "@/lib/date";

interface TopBarProps {
  referenceDate: string;
  timeZone: string;
  isRefreshing: boolean;
  onNewTask: () => void;
  onRefresh: () => void;
  onReset: () => void;
}

export function TopBar({
  referenceDate,
  timeZone,
  isRefreshing,
  onNewTask,
  onRefresh,
  onReset,
}: TopBarProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-[rgba(25,28,36,0.08)] bg-[#f5f3ec]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div
            className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#cdc5fd] bg-white shadow-xs"
            aria-hidden="true"
          >
            <span className="absolute top-1.5 left-1.5 h-3 w-3 rounded-md bg-[#f14a3b]" />
            <span className="absolute right-1.5 bottom-1.5 h-3 w-3 rounded-full bg-[#c8e635] ring-2 ring-white" />
            <span className="h-3.5 w-3.5 rounded-md bg-[#6456f5]" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-[#191c24] sm:text-xl">
              Mission Control
            </h1>
            <p className="font-mono-tabular text-xs font-medium text-[#535968]">
              {formatReferenceHeader(referenceDate, timeZone)}
            </p>
          </div>
        </div>

        <nav
          aria-label="Workspace views"
          className="order-3 flex w-full items-center gap-1 rounded-full border border-[rgba(25,28,36,0.09)] bg-white p-1 shadow-2xs sm:order-2 sm:w-auto"
        >
          {[
            { to: "/", label: "All", end: true },
            { to: "/overview", label: "Overview", end: false },
            { to: "/board", label: "Board", end: false },
          ].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex-1 rounded-full px-3.5 py-1.5 text-center text-sm font-semibold transition-colors sm:flex-none ${
                  isActive
                    ? "bg-[#191c24] text-white"
                    : "text-[#535968] hover:bg-[#f5f3ec] hover:text-[#191c24]"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="order-2 flex flex-wrap items-center gap-2 sm:order-3">
          <button
            type="button"
            onClick={onNewTask}
            className="tactile-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#2045db] px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-[#1938b5]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New task</span>
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="tactile-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[rgba(25,28,36,0.12)] bg-white px-3.5 py-2 text-sm font-semibold text-[#191c24] transition hover:bg-[#efedff] disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>

          {confirmingReset ? (
            <div className="inline-flex items-center gap-1 rounded-full border border-[#ffb9b0] bg-[#ffece9] p-1">
              <button
                type="button"
                onClick={() => {
                  onReset();
                  setConfirmingReset(false);
                }}
                className="cursor-pointer rounded-full bg-[#f14a3b] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#d63628]"
              >
                Confirm reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="cursor-pointer rounded-full px-2.5 py-1 text-xs font-semibold text-[#535968] hover:text-[#191c24]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="tactile-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[rgba(25,28,36,0.12)] bg-white px-3.5 py-2 text-sm font-semibold text-[#535968] transition hover:bg-[#ffece9] hover:text-[#9b1e14]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
