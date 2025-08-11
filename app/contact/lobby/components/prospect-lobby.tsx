"use client";

import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ProspectLobby() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    new Date(),
  );
  const [currentMonth, setCurrentMonth] = useState(new Date());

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
    <div className="min-h-screen bg-background flex">
      {/* Main Content Area */}
      <div className="flex-1 relative overflow-hidden">
        {/* Background with geometric patterns */}
        <div className="absolute inset-0 bg-gradient-to-br from-rose-950/20 via-background to-rose-900/20">
          <svg
            className="absolute inset-0 w-full h-full opacity-30"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Background pattern"
          >
            <defs>
              <pattern
                id="grid"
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
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        {/* Vercel Logo */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
          <Image
            src="/vercel-wordmark.svg"
            alt="Vercel"
            width={200}
            height={40}
            className="text-amber-500/80"
          />
        </div>

        {/* Contact Card */}
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20">
          <Card className="bg-card/95 backdrop-blur border-border/50 shadow-2xl min-w-[400px]">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src="/placeholder.svg" alt="Parker Rex" />
                  <AvatarFallback>PR</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-lg font-semibold">Parker Rex</h3>
                  <p className="text-sm text-muted-foreground">Vercel</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom gradient effect */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-rose-500/20 to-transparent" />
      </div>

      {/* Right Sidebar - Meeting Scheduler */}
      <aside className="w-96 bg-card/50 backdrop-blur border-l border-border/50 p-6 overflow-y-auto">
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h2 className="text-xl font-semibold mb-2">Meet with Parker</h2>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>8 mins • Roam-hi</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
              <span>Room HQ</span>
            </div>
            <div className="text-sm text-muted-foreground mt-1">
              Denver (MDT) 🌐
            </div>
          </div>

          {/* Date & Time Selection */}
          <div>
            <h3 className="text-lg font-medium mb-4">Select a Date & Time</h3>

            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-base font-medium">August 2025</h4>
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
            <div className="grid grid-cols-7 gap-1 text-center text-xs mb-2">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div
                  key={day}
                  className="p-2 text-muted-foreground font-medium"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Date Grid */}
            <div className="grid grid-cols-7 gap-1">
              {/* Empty cells for start of month */}
              {[...Array(0)].map((_, i) => (
                <div key={`empty-${i}`} className="p-2" />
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
                        ? "bg-blue-600 hover:bg-blue-700 text-white"
                        : isToday
                          ? "bg-blue-600/20 hover:bg-blue-600/30 text-blue-600"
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
              <Button variant="link" className="text-sm text-muted-foreground">
                LET'S GET CONNECTED →
              </Button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
