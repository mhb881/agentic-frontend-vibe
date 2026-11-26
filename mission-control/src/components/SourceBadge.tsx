import { Calendar, Mail, MessageSquare, PencilLine } from "lucide-react";
import { SOURCE_META } from "@/lib/constants";
import type { TaskSource } from "@/types";

interface SourceBadgeProps {
  source: TaskSource;
  detail?: string;
}

export function SourceBadge({ source, detail }: SourceBadgeProps) {
  const meta = SOURCE_META[source];

  const Icon =
    source === "slack"
      ? MessageSquare
      : source === "gmail"
        ? Mail
        : source === "calendar"
          ? Calendar
          : PencilLine;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.pillClass}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{detail ?? meta.label}</span>
    </span>
  );
}
