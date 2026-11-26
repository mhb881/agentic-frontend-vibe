import type { SourceFilter, TaskSource, TaskStatus } from "@/types";

export interface ColumnConfig {
  id: TaskStatus;
  title: string;
  accentDotClass: string;
  headerClass: string;
  badgeClass: string;
  activePillClass: string;
}

export const BOARD_COLUMNS: ColumnConfig[] = [
  {
    id: "urgent",
    title: "Urgent",
    accentDotClass: "bg-[#f14a3b]",
    headerClass: "acrylic-coral",
    badgeClass: "bg-[#ffece9] text-[#9b1e14] border-[#ffb9b0]",
    activePillClass: "bg-[#f14a3b] text-white border-[#f14a3b]",
  },
  {
    id: "todo",
    title: "To do",
    accentDotClass: "bg-[#2045db]",
    headerClass: "acrylic-cobalt",
    badgeClass: "bg-[#e8eeff] text-[#1733a8] border-[#b8c8ff]",
    activePillClass: "bg-[#2045db] text-white border-[#2045db]",
  },
  {
    id: "blocked",
    title: "Blocked",
    accentDotClass: "bg-[#d9a600]",
    headerClass: "acrylic-butter",
    badgeClass: "bg-[#fff7d6] text-[#5c4500] border-[#eed781]",
    activePillClass: "bg-[#f3ce42] text-[#2b2000] border-[#d9b326]",
  },
  {
    id: "backlog",
    title: "Backlog",
    accentDotClass: "bg-[#6456f5]",
    headerClass: "acrylic-violet",
    badgeClass: "bg-[#efedff] text-[#3c2fc2] border-[#cdc5fd]",
    activePillClass: "bg-[#6456f5] text-white border-[#6456f5]",
  },
  {
    id: "done",
    title: "Done",
    accentDotClass: "bg-[#7c9c0d]",
    headerClass: "acrylic-lime",
    badgeClass: "bg-[#f3f9d4] text-[#2c3807] border-[#d5e67d]",
    activePillClass: "bg-[#c8e635] text-[#242e05] border-[#accb1c]",
  },
];

export const STATUS_LABEL: Record<TaskStatus, string> = {
  urgent: "Urgent",
  todo: "To do",
  blocked: "Blocked",
  backlog: "Backlog",
  done: "Done",
};

export const SOURCE_META: Record<
  TaskSource,
  { label: string; pillClass: string; dotClass: string }
> = {
  slack: {
    label: "Slack",
    pillClass: "bg-[#efedff] text-[#3c2fc2] border-[#cdc5fd]",
    dotClass: "bg-[#6456f5]",
  },
  gmail: {
    label: "Gmail",
    pillClass: "bg-[#ffedf2] text-[#9e2148] border-[#f8bfd0]",
    dotClass: "bg-[#ef7496]",
  },
  calendar: {
    label: "Calendar",
    pillClass: "bg-[#f3f9d4] text-[#2c3807] border-[#d5e67d]",
    dotClass: "bg-[#8eb312]",
  },
  manual: {
    label: "Manual",
    pillClass: "bg-[#e8eeff] text-[#1733a8] border-[#b8c8ff]",
    dotClass: "bg-[#2045db]",
  },
};

export const SOURCE_FILTER_OPTIONS: { id: SourceFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "slack", label: "Slack" },
  { id: "gmail", label: "Gmail" },
  { id: "calendar", label: "Calendar" },
  { id: "manual", label: "Manual" },
];
