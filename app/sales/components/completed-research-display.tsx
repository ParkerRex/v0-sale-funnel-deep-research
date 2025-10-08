"use client";

import { AlertCircle, CheckCircle, FileText, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Markdown } from "@/components/markdown";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";

interface CompletedResearchResult {
  status: "pending" | "completed" | "error";
  result?: {
    content?: string;
    title?: string;
    completedAt?: string;
    requestId?: string;
    error?: string;
  };
}

interface CompletedResearchDisplayProps {
  prospectId: string;
  className?: string;
}

export function CompletedResearchDisplay({
  prospectId,
  className,
}: CompletedResearchDisplayProps) {
  const [researchResult, setResearchResult] =
    useState<CompletedResearchResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchResearchResult = useCallback(async () => {
    if (!prospectId) {
      setResearchResult(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/prospects/research?prospectId=${prospectId}`,
      );
      if (!response.ok) {
        throw new Error(`Failed to fetch research: ${response.statusText}`);
      }

      const data = await response.json();
      setResearchResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch research results",
      );
    } finally {
      setIsLoading(false);
    }
  }, [prospectId]);

  useEffect(() => {
    if (prospectId) {
      void fetchResearchResult();
    }
  }, [prospectId, fetchResearchResult]);

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert className={className}>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription className="flex items-center justify-between">
          <span>{error}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchResearchResult}
            className="ml-2"
          >
            <RefreshCw className="mr-1 h-3 w-3" />
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (!researchResult || researchResult.status === "pending") {
    return null; // No completed research to show
  }

  if (researchResult.status === "error") {
    return (
      <Alert className={className} variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Research failed: {researchResult.result?.error || "Unknown error"}
        </AlertDescription>
      </Alert>
    );
  }

  const result = researchResult.result;
  if (!result?.content) {
    return null;
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="h-4 w-4" />
            {result.title || "Research Report"}
          </CardTitle>
          <div className="flex items-center gap-1 text-green-600 text-sm">
            <CheckCircle className="h-3 w-3" />
            Complete
          </div>
        </div>
        {result.completedAt && (
          <p className="text-muted-foreground text-sm">
            Completed {new Date(result.completedAt).toLocaleString()}
          </p>
        )}
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px]">
          <div className="prose prose-sm max-w-none">
            <Markdown>{result.content}</Markdown>
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

// Hook for easier integration
export function useCompletedResearch(prospectId: string) {
  const [researchResult, setResearchResult] =
    useState<CompletedResearchResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchResearchResult = useCallback(async () => {
    if (!prospectId) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/prospects/research?prospectId=${prospectId}`,
      );
      if (!response.ok) {
        throw new Error(`Failed to fetch research: ${response.statusText}`);
      }

      const data = await response.json();
      setResearchResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch research results",
      );
    } finally {
      setIsLoading(false);
    }
  }, [prospectId]);

  useEffect(() => {
    void fetchResearchResult();
  }, [fetchResearchResult]);

  return {
    researchResult,
    isLoading,
    error,
    refetch: fetchResearchResult,
    hasCompletedResearch:
      researchResult?.status === "completed" &&
      Boolean(researchResult.result?.content),
  };
}
