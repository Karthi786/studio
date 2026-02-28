
"use client";

import { cn } from "@/lib/utils";
import { CheckCircle2, Clock, MapPin, MessageSquare, AlertCircle } from "lucide-react";

export type TimelineEvent = {
  id: string;
  status: string;
  timestamp: string;
  description?: string;
  descriptionKey?: string;
};

interface TimelineProps {
  events: TimelineEvent[];
}

export function Timeline({ events }: TimelineProps) {
  return (
    <div className="space-y-6">
      {events.map((event, index) => (
        <div key={event.id} className="relative pl-8 pb-2 last:pb-0">
          {index !== events.length - 1 && (
            <div className="absolute left-[11px] top-6 w-[2px] h-[calc(100%-16px)] bg-muted" />
          )}
          <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-white border-2 border-primary flex items-center justify-center z-10">
            {event.status === "PENDING" && <AlertCircle className="w-3 h-3 text-amber-500" />}
            {event.status === "IN_PROGRESS" && <Clock className="w-3 h-3 text-blue-500" />}
            {event.status === "RESOLVED" && <CheckCircle2 className="w-3 h-3 text-green-500" />}
            {event.status === "REPORTED" && <MapPin className="w-3 h-3 text-primary" />}
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              {event.timestamp}
            </span>
            <span className="font-bold text-foreground">
              {event.status.replace("_", " ")}
            </span>
            {event.description && (
              <p className="text-sm text-muted-foreground mt-1">
                {event.description}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
