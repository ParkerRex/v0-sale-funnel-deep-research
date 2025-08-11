import { ProspectIdCard } from "./components/prospect-id-card";
import ProspectNotes from "./components/prospect-notes";
import { TimelineCard } from "./components/timeline-card";

export default function Page() {
  return (
    <div className="container mx-auto p-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <ProspectIdCard />
        </div>
        <div className="lg:col-span-1">
          <TimelineCard />
        </div>
        <div className="lg:col-span-1">
          <ProspectNotes />
        </div>
      </div>
    </div>
  );
}
