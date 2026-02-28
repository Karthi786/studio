
"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { AlertTriangle } from "lucide-react";
import { useTranslations } from "next-intl";

interface PriorityBadgeProps {
  score: number;
  isEscalated?: boolean;
}

export function PriorityBadge({ score, isEscalated }: PriorityBadgeProps) {
  const t = useTranslations("Priorities");
  let variantClass = "bg-green-100 text-green-700 border-green-200";
  let label = t("Low");

  if (score >= 15) {
    variantClass = "bg-red-100 text-red-700 border-red-200 animate-pulse";
    label = t("Critical");
  } else if (score >= 10) {
    variantClass = "bg-orange-100 text-orange-700 border-orange-200";
    label = t("High");
  } else if (score >= 5) {
    variantClass = "bg-yellow-100 text-yellow-700 border-yellow-200";
    label = t("Medium");
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Badge variant="outline" className={cn("px-2 py-0.5 font-bold uppercase tracking-wider text-[10px]", variantClass)}>
        {label} ({score})
      </Badge>
      {isEscalated && (
        <span className="flex items-center text-[10px] text-red-600 font-bold">
          <AlertTriangle className="w-3 h-3 mr-0.5" />
          {t("Escalated")}
        </span>
      )}
    </div>
  );
}

    