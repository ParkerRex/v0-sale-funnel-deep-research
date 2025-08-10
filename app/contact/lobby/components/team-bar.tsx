"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export type TeamBarProps = {
  members?: string[];
  className?: string;
};

const defaultMembers = [
  "Ava",
  "Ben",
  "Cam",
  "Devon",
  "Eli",
  "Finn",
  "Gray",
  "Harper",
  "Indy",
  "Jules",
];

export default function TeamBar({ members, className }: TeamBarProps) {
  const list = members?.length ? members : defaultMembers;

  return (
    <div className={cn("grid grid-cols-5 gap-3", className)}>
      {list.map((name, index) => {
        const url = `https://i.pravatar.cc/64?u=${encodeURIComponent(`${name}-${index}`)}`;
        return (
          <div key={name} className="group flex flex-col items-center">
            <Avatar className="h-12 w-12 shadow-[0_6px_18px_rgba(0,0,0,0.15)] dark:shadow-[0_6px_18px_rgba(0,0,0,0.35)] ring-1 ring-border">
              <AvatarImage
                src={url || "/placeholder.svg"}
                alt={`${name} avatar`}
              />
              <AvatarFallback>{name[0]}</AvatarFallback>
            </Avatar>
            <span
              className={cn(
                "mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium",
                "bg-secondary/90 dark:bg-[linear-gradient(to_bottom,rgba(40,40,44,0.9),rgba(18,18,20,0.9))]",
                "text-foreground",
                "ring-1 ring-border",
                "shadow-sm dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_2px_10px_rgba(0,0,0,0.35)]",
                "transition-colors hover:ring-ring",
              )}
            >
              {name}
            </span>
          </div>
        );
      })}
    </div>
  );
}
