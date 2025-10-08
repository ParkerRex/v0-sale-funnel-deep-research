"use client";

import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { useId, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { VAIWordmark } from "@/lib/logos";

export default function ProspectLobby() {
  const [_selectedDate, setSelectedDate] = useState<Date | undefined>(
    new Date(),
  );
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const patternId = useId();

  const timeSlots = [
    "11",
    "12",
    "13",
    "14",
    "15",
    "16",
    "17",
    "18",
    "19",
    "20",
    "21",
    "22",
    "23",
    "24",
    "25",
    "26",
    "27",
    "28",
    "29",
    "30",
    "31",
  ];

  return (
    <div className="flex min-h-screen bg-background">
      {/* Main Content Area */}
      <div className="relative flex-1 overflow-hidden">
        {/* Background with geometric patterns */}
        <div className="absolute inset-0 bg-gradient-to-br from-rose-950/20 via-background to-rose-900/20">
          <svg
            className="absolute inset-0 h-full w-full opacity-30"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Background pattern"
            role="presentation"
          >
            <defs>
              <pattern
                id={patternId}
                width="60"
                height="60"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 60 0 L 0 0 0 60"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.5"
                  className="text-rose-500/20"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${patternId})`} />
          </svg>
        </div>

        {/* VAI Logo */}
        <div className="-translate-x-1/2 -translate-y-1/2 absolute top-1/3 left-1/2 z-10">
          <VAIWordmark className="h-[40px] w-[200px] text-amber-500/80" />
        </div>

        {/* Contact Card */}
        <div className="-translate-x-1/2 absolute bottom-20 left-1/2 z-20">
          <Card className="min-w-[400px] border-border/50 bg-card/95 shadow-2xl backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src="/placeholder.svg" alt="Parker Rex" />
                  <AvatarFallback>PR</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold text-lg">Parker Rex</h3>
                  <p className="text-muted-foreground text-sm">VAI</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom gradient effect */}
        <div className="absolute right-0 bottom-0 left-0 h-32 bg-gradient-to-t from-rose-500/20 to-transparent" />
      </div>

      {/* Right Sidebar - Meeting Scheduler */}
      <aside className="w-96 overflow-y-auto border-border/50 border-l bg-card/50 p-6 backdrop-blur">
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h2 className="mb-2 font-semibold text-xl">Meet with Parker</h2>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Clock className="h-4 w-4" />
              <span>8 mins • Roam-hi</span>
            </div>
            <div className="mt-1 flex items-center gap-2 text-muted-foreground text-sm">
              <span>Room HQ</span>
            </div>
            <div className="mt-1 text-muted-foreground text-sm">
              Denver (MDT) 🌐
            </div>
          </div>

          {/* Date & Time Selection */}
          <div>
            <h3 className="mb-4 font-medium text-lg">Select a Date & Time</h3>

            {/* Month Navigation */}
            <div className="mb-4 flex items-center justify-between">
              <h4 className="font-medium text-base">August 2025</h4>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => {
                    const newMonth = new Date(currentMonth);
                    newMonth.setMonth(newMonth.getMonth() - 1);
                    setCurrentMonth(newMonth);
                  }}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => {
                    const newMonth = new Date(currentMonth);
                    newMonth.setMonth(newMonth.getMonth() + 1);
                    setCurrentMonth(newMonth);
                  }}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div
                  key={day}
                  className="p-2 font-medium text-muted-foreground"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Date Grid */}
            <div className="grid grid-cols-7 gap-1">
              {/* Empty cells for start of month */}
              {[...Array(0)].map((_, i) => (
                <div key={`empty-${timeSlots[i]}`} className="p-2" />
              ))}

              {/* Date cells */}
              {[...Array(31)].map((_, i) => {
                const date = i + 1;
                const isSelected =
                  date === 14 ||
                  date === 15 ||
                  date === 18 ||
                  date === 19 ||
                  date === 20 ||
                  date === 21 ||
                  date === 22 ||
                  date === 25 ||
                  date === 26 ||
                  date === 27 ||
                  date === 28 ||
                  date === 29;
                const isToday = date === 11 || date === 12 || date === 13;

                return (
                  <Button
                    key={date}
                    variant={
                      isSelected ? "default" : isToday ? "secondary" : "ghost"
                    }
                    className={`h-10 w-10 p-0 font-normal ${
                      isSelected
                        ? "bg-blue-600 text-white hover:bg-blue-700"
                        : isToday
                          ? "bg-blue-600/20 text-blue-600 hover:bg-blue-600/30"
                          : ""
                    }`}
                    onClick={() => {
                      const newDate = new Date(currentMonth);
                      newDate.setDate(date);
                      setSelectedDate(newDate);
                    }}
                  >
                    {date}
                  </Button>
                );
              })}
            </div>

            {/* Connect Link */}
            <div className="mt-6 text-center">
              <Button variant="link" className="text-muted-foreground text-sm">
                LET'S GET CONNECTED →
              </Button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
