import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function ProspectIdCardSkeleton() {
  return (
    <div className="space-y-4">
      {/* VCard skeleton */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <Skeleton className="size-16 rounded-full" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
        </CardContent>
      </Card>
      {/* Action buttons skeleton */}
      <div className="flex gap-2">
        <Skeleton className="h-10 w-20 rounded-lg" />
        <Skeleton className="h-10 w-20 rounded-lg" />
        <Skeleton className="h-10 w-24 rounded-lg" />
      </div>
    </div>
  );
}

export function TimelineCardSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-5 w-20" />
      </CardHeader>
      <CardContent>
        <ul className="space-y-4">
          {[1, 2, 3].map((i) => (
            <li key={i} className="flex items-start gap-3">
              <div className="mt-0.5">
                <Skeleton className="h-5 w-12 rounded-full" />
              </div>
              <div className="flex-1 space-y-1">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-2 w-20" />
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

export function ProspectNotesSkeleton() {
  return (
    <div className="min-h-[400px] min-w-[600px] overflow-y-auto rounded-lg border border-border bg-card p-4 shadow-sm">
      <div className="space-y-4">
        {/* Heading skeletons */}
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-7 w-28" />
        <Skeleton className="h-6 w-24" />
        
        {/* Paragraph content */}
        <div className="space-y-2 pt-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </div>
        
        {/* Task list skeleton */}
        <div className="space-y-2 pt-2">
          <div className="flex items-start gap-2">
            <Skeleton className="h-4 w-4 mt-0.5" />
            <Skeleton className="h-4 w-48" />
          </div>
          <div className="flex items-start gap-2">
            <Skeleton className="h-4 w-4 mt-0.5" />
            <Skeleton className="h-4 w-36" />
          </div>
        </div>
        
        {/* List skeleton */}
        <div className="space-y-2 pt-2">
          <div className="flex items-start gap-2">
            <Skeleton className="h-1.5 w-1.5 mt-2 rounded-full" />
            <Skeleton className="h-4 w-56" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProspectListSkeleton() {
  return (
    <div className="space-y-0.5 p-1">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div
          key={i}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-3"
        >
          <Skeleton className="size-8 rounded-full" />
          <div className="min-w-0 flex-1">
            <Skeleton className="h-3.5 w-28 mb-1" />
            <Skeleton className="h-2.5 w-36" />
          </div>
          <div className="ml-2">
            <Skeleton className="h-2 w-12" />
          </div>
        </div>
      ))}
    </div>
  );
}