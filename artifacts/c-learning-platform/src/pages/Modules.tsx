import { useState } from "react";
import { Link } from "wouter";
import { useGetModules, useGetLessons, useGetUserProgress, getGetUserProgressQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronDown, ChevronUp, BookOpen, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Modules() {
  const { isAuthenticated } = useAuth();
  const { data: modules, isLoading: modulesLoading } = useGetModules();
  const { data: allLessons } = useGetLessons();
  const { data: progress } = useGetUserProgress({ query: { enabled: isAuthenticated, queryKey: getGetUserProgressQueryKey() } });
  const [openModule, setOpenModule] = useState<number | null>(1);

  const completedSet = new Set(progress?.map((p) => p.lessonId) ?? []);

  if (modulesLoading) {
    return (
      <div className="p-6 max-w-3xl mx-auto space-y-3">
        <Skeleton className="h-8 w-48" />
        {[1,2,3,4,5].map((i) => <Skeleton key={i} className="h-20 rounded-lg" />)}
      </div>
    );
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Course Modules</h1>
        <p className="text-muted-foreground text-sm mt-1">
          10 comprehensive modules covering all aspects of C programming
        </p>
      </div>

      <div className="space-y-3">
        {modules?.map((mod) => {
          const isOpen = openModule === mod.moduleNumber;
          const moduleLessons = allLessons?.filter((l) => l.moduleNumber === mod.moduleNumber) ?? [];
          const pct = mod.lessonCount > 0 ? Math.round((mod.completedCount / mod.lessonCount) * 100) : 0;

          return (
            <div key={mod.moduleNumber} className="bg-card border border-card-border rounded-lg overflow-hidden">
              <button
                className="w-full flex items-center gap-4 p-4 hover:bg-muted/30 transition-colors text-left"
                onClick={() => setOpenModule(isOpen ? null : mod.moduleNumber)}
                data-testid={`module-header-${mod.moduleNumber}`}
              >
                <div className="w-10 h-10 bg-primary/10 text-primary rounded-lg flex items-center justify-center font-bold text-sm shrink-0">
                  {mod.moduleNumber}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm">{mod.title}</div>
                  <div className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{mod.description}</div>
                  {isAuthenticated && (
                    <div className="flex items-center gap-2 mt-1.5">
                      <Progress value={pct} className="h-1 flex-1 max-w-32" />
                      <span className="text-xs text-muted-foreground">{mod.completedCount}/{mod.lessonCount}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-muted-foreground">{mod.lessonCount} lessons</span>
                  {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              </button>

              {isOpen && moduleLessons.length > 0 && (
                <div className="border-t border-border divide-y divide-border">
                  {moduleLessons.map((lesson) => {
                    const isDone = completedSet.has(lesson.id);
                    return (
                      <Link
                        key={lesson.id}
                        href={`/lessons/${lesson.id}`}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors"
                        data-testid={`lesson-link-${lesson.id}`}
                      >
                        <div className={cn(
                          "w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0",
                          isDone ? "border-green-500 bg-green-500" : "border-muted-foreground/30"
                        )}>
                          {isDone && <CheckCircle2 size={10} className="text-white" />}
                        </div>
                        <BookOpen size={13} className="text-muted-foreground shrink-0" />
                        <span className="text-sm flex-1">{lesson.title}</span>
                      </Link>
                    );
                  })}
                </div>
              )}

              {isOpen && moduleLessons.length === 0 && (
                <div className="px-4 py-6 text-center text-sm text-muted-foreground border-t border-border">
                  No lessons in this module yet
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
