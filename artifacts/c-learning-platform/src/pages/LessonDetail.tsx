import { useRoute, Link } from "wouter";
import {
  useGetLesson, useGetLessons, useGetUserProgress, useMarkLessonComplete, useMarkLessonIncomplete,
  getGetUserProgressQueryKey, getGetDashboardSummaryQueryKey, getGetModulesQueryKey, getGetLessonQueryKey
} from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { CodeBlock } from "@/components/CodeBlock";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle, ChevronLeft, ChevronRight, BookOpen, Terminal, StickyNote, Code } from "lucide-react";

export default function LessonDetail() {
  const [, params] = useRoute("/lessons/:id");
  const id = params?.id ? parseInt(params.id) : 0;
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: lesson, isLoading } = useGetLesson(id, { query: { enabled: !!id, queryKey: getGetLessonQueryKey(id) } });
  const { data: allLessons } = useGetLessons();
  const { data: progress } = useGetUserProgress({ query: { enabled: isAuthenticated, queryKey: getGetUserProgressQueryKey() } });
  const markComplete = useMarkLessonComplete();
  const markIncomplete = useMarkLessonIncomplete();

  const isCompleted = progress?.some((p) => p.lessonId === id && p.completed) ?? false;

  const sortedLessons = allLessons?.slice().sort((a, b) =>
    a.moduleNumber !== b.moduleNumber ? a.moduleNumber - b.moduleNumber : a.orderIndex - b.orderIndex
  ) ?? [];

  const currentIdx = sortedLessons.findIndex((l) => l.id === id);
  const prevLesson = currentIdx > 0 ? sortedLessons[currentIdx - 1] : null;
  const nextLesson = currentIdx < sortedLessons.length - 1 ? sortedLessons[currentIdx + 1] : null;

  const toggleComplete = async () => {
    if (isCompleted) {
      await markIncomplete.mutateAsync({ lessonId: id });
      toast({ title: "Lesson marked as incomplete" });
    } else {
      await markComplete.mutateAsync({ lessonId: id });
      toast({ title: "Lesson completed!", description: "Keep up the great work." });
    }
    queryClient.invalidateQueries({ queryKey: getGetUserProgressQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetModulesQueryKey() });
  };

  if (isLoading) {
    return (
      <div className="p-6 max-w-3xl mx-auto space-y-4">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="p-6 text-center">
        <p className="text-muted-foreground">Lesson not found.</p>
        <Button variant="outline" className="mt-4" asChild><Link href="/modules">Back to Modules</Link></Button>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <Link href="/modules" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mb-3">
          <ChevronLeft size={12} /> Back to Modules
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs text-primary font-medium mb-1">Module {lesson.moduleNumber}</div>
            <h1 className="text-2xl font-bold">{lesson.title}</h1>
          </div>
          {isAuthenticated && (
            <Button
              size="sm"
              variant={isCompleted ? "outline" : "default"}
              onClick={toggleComplete}
              disabled={markComplete.isPending || markIncomplete.isPending}
              className="shrink-0"
              data-testid="button-toggle-complete"
            >
              {isCompleted
                ? <><Circle size={14} className="mr-1.5" /> Mark Incomplete</>
                : <><CheckCircle2 size={14} className="mr-1.5" /> Mark Complete</>
              }
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="space-y-6">
        <section>
          <div className="flex items-center gap-2 text-sm font-semibold mb-3">
            <BookOpen size={15} className="text-primary" /> Overview
          </div>
          <div className="prose prose-sm max-w-none text-foreground leading-relaxed whitespace-pre-wrap">
            {lesson.content}
          </div>
        </section>

        {lesson.syntax && (
          <section>
            <div className="flex items-center gap-2 text-sm font-semibold mb-3">
              <Code size={15} className="text-primary" /> Syntax
            </div>
            <CodeBlock code={lesson.syntax} label="Syntax" />
          </section>
        )}

        {lesson.example && (
          <section>
            <div className="flex items-center gap-2 text-sm font-semibold mb-3">
              <Code size={15} className="text-primary" /> Example Program
            </div>
            <CodeBlock code={lesson.example} label="C Program" />
          </section>
        )}

        {lesson.output && (
          <section>
            <div className="flex items-center gap-2 text-sm font-semibold mb-3">
              <Terminal size={15} className="text-primary" /> Output
            </div>
            <div className="bg-sidebar text-sidebar-foreground rounded-lg p-4 font-mono text-sm whitespace-pre-wrap border border-sidebar-border">
              {lesson.output}
            </div>
          </section>
        )}

        {lesson.notes && (
          <section>
            <div className="flex items-center gap-2 text-sm font-semibold mb-3">
              <StickyNote size={15} className="text-yellow-500" /> Notes
            </div>
            <div className="bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800/40 rounded-lg p-4 text-sm text-foreground whitespace-pre-wrap">
              {lesson.notes}
            </div>
          </section>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-10 pt-6 border-t border-border">
        {prevLesson ? (
          <Button variant="outline" size="sm" asChild>
            <Link href={`/lessons/${prevLesson.id}`}>
              <ChevronLeft size={14} className="mr-1" /> {prevLesson.title}
            </Link>
          </Button>
        ) : <div />}
        {nextLesson ? (
          <Button size="sm" asChild>
            <Link href={`/lessons/${nextLesson.id}`}>
              {nextLesson.title} <ChevronRight size={14} className="ml-1" />
            </Link>
          </Button>
        ) : <div />}
      </div>
    </div>
  );
}

