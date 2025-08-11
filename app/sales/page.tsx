import { ProspectIdCard } from "./components/prospect-id-card";
import ProspectNotes from "./components/prospect-notes";
import { TimelineCard } from "./components/timeline-card";

export default function Page() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="md:col-span-1">
        <ProspectIdCard />
      </div>
      <div className="md:col-span-2">
        <TimelineCard />
      </div>
      <div className="md:col-span-3">
        <ProspectNotes />
      </div>
    </div>
  );
}
