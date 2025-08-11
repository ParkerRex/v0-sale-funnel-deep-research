import { ProspectIdCard } from "./components/prospect-id-card";
import ProspectNotes from "./components/prospect-notes";
import { TimelineCard } from "./components/timeline-card";

export default function Page() {
  return (
    <div className="h-full bg-background">
      <div className="mx-auto h-full max-w-[1800px] p-3 md:p-4 lg:p-6">
        <div className="grid h-full gap-4 md:grid-cols-2 lg:gap-6">
          {/* Left Column - Prospect Info & Timeline */}
          <div className="md:col-span-1 h-full overflow-hidden">
            <div className="flex flex-col gap-4 h-full">
              <div className="flex-shrink-0">
                <ProspectIdCard />
              </div>
              <div className="flex-1 min-h-0 overflow-auto">
                <TimelineCard />
              </div>
            </div>
          </div>
          
          {/* Right Column - Notes (takes up remaining space) */}
          <div className="md:col-span-1 h-full overflow-hidden">
            <div className="h-full">
              <ProspectNotes />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}