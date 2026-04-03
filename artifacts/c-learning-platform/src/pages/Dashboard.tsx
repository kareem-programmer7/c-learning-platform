import { Link, useLocation } from "wouter";
import { useGetDashboardSummary, useGetModules } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { Progress } from "@/components/ui/progress";
import { BookOpen, Code, TrendingUp, ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { data: summary, isLoading } = useGetDashboardSummary();
  const { data: modules } = useGetModules();

  if (isLoading) {
    return (
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-28 rounded-lg" />)}
        </div>
        <Skeleton className="h-48 rounded-lg" />
      </div>
    );
  }

  const pct = summary?.completionPercentage ?? 0;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Welcome back, {user?.name?.split(" ")[0]}</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Continue your C programming journey</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card border border-card-border rounded-lg p-4" data-testid="stat-completed">
          <div className="flex items-center gap-2 text-primary mb-1">
            <CheckCircle2 size={16} />
            <span className="text-xs font-medium uppercase tracking-wide">Completed</span>
          </div>
          <div className="text-2xl font-bold">{summary?.completedLessons ?? 0}</div>
          <div className="text-xs text-muted-foreground">of {summary?.totalLessons ?? 0} lessons</div>
        </div>

        <div className="bg-card border border-card-border rounded-lg p-4" data-testid="stat-progress">
          <div className="flex items-center gap-2 text-green-500 mb-1">
            <TrendingUp size={16} />
            <span className="text-xs font-medium uppercase tracking-wide">Progress</span>
          </div>
          <div className="text-2xl font-bold">{pct}%</div>
          <Progress value={pct} className="mt-2 h-1.5" />
        </div>

        <div className="bg-card border border-card-border rounded-lg p-4" data-testid="stat-programs">
          <div className="flex items-center gap-2 text-orange-500 mb-1">
            <Code size={16} />
            <span className="text-xs font-medium uppercase tracking-wide">Programs</span>
          </div>
          <div className="text-2xl font-bold">{summary?.totalPrograms ?? 0}</div>
          <div className="text-xs text-muted-foreground">code examples available</div>
        </div>
      </div>

      {/* Next lesson */}
      {summary?.nextLesson && (
        <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-primary mb-1 flex items-center gap-1.5">
              <BookOpen size={12} /> Continue Learning
            </div>
            <div className="font-semibold">{summary.nextLesson.title}</div>
            <div className="text-xs text-muted-foreground">Module {summary.nextLesson.moduleNumber}</div>
          </div>
          <Button size="sm" asChild>
            <Link href={`/lessons/${summary.nextLesson.id}`}>
              Continue <ArrowRight size={14} className="ml-1" />
            </Link>
          </Button>
        </div>
      )}

      {/* Module progress */}
      {modules && modules.length > 0 && (
        <div className="bg-card border border-card-border rounded-lg p-5">
          <h2 className="font-semibold mb-4">Module Progress</h2>
          <div className="space-y-3">
            {modules.map((mod) => {
              const pctMod = mod.lessonCount > 0
                ? Math.round((mod.completedCount / mod.lessonCount) * 100)
                : 0;
              return (
                <div key={mod.moduleNumber} className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-muted rounded text-xs font-bold flex items-center justify-center shrink-0">
                    {mod.moduleNumber}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium truncate">{mod.title}</span>
                      <span className="text-xs text-muted-foreground ml-2 shrink-0">
                        {mod.completedCount}/{mod.lessonCount}
                      </span>
                    </div>
                    <Progress value={pctMod} className="h-1.5" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent activity */}
      {summary?.recentProgress && summary.recentProgress.length > 0 && (
        <div className="bg-card border border-card-border rounded-lg p-5">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <Clock size={15} /> Recent Activity
          </h2>
          <div className="space-y-2">
            {summary.recentProgress.map((item) => (
              <Link
                key={item.lessonId}
                href={`/lessons/${item.lessonId}`}
                className="flex items-center gap-3 py-2 px-3 rounded-md hover:bg-muted/50 transition-colors group"
                data-testid={`activity-lesson-${item.lessonId}`}
              >
                <CheckCircle2 size={14} className="text-green-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{item.lessonTitle}</div>
                  <div className="text-xs text-muted-foreground">Module {item.moduleNumber}</div>
                </div>
                <ArrowRight size={12} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
