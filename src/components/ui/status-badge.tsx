
"use client";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

type Status = "PENDING" | "IN_PROGRESS" | "RESOLVED";

export function StatusBadge({ status }: { status: Status }) {
  const t = useTranslations("Statuses");
  const variants: Record<Status, string> = {
    PENDING: "bg-amber-100 text-amber-700 border-amber-200",
    IN_PROGRESS: "bg-blue-100 text-blue-700 border-blue-200",
    RESOLVED: "bg-green-100 text-green-700 border-green-200",
  };

  return (
    <Badge variant="outline" className={cn("px-3 py-0.5 font-semibold", variants[status])}>
      {t(status)}
    </Badge>
  );
}

    