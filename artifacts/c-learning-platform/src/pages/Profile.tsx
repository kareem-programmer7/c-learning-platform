import { useAuth } from "@/contexts/AuthContext";
import { useGetDashboardSummary, useGetModules } from "@workspace/api-client-react";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { User, Calendar, BookOpen, TrendingUp, Award } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export default function Profile() {
  const { user, isAuthenticated, logout } = useAuth();
  const [, setLocation] = useLocation();
  const { data: summary, isLoading } = useGetDashboardSummary({ query: { enabled: isAuthenticated } });
  const { data: modules } = useGetModules({ query: { enabled: isAuthenticated } });

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-96 p-6">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Sign in to view your profile</p>
          <Button asChild><Link href="/login">Sign In</Link></Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-6 max-w-2xl mx-auto space-y-4">
        <Skeleton className="h-24 rounded-lg" />
        <Skeleton className="h-40 rounded-lg" />
      </div>
    );
  }

  const joinDate = user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long" }) : "";
  const pct = summary?.completionPercentage ?? 0;

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-5">
      {/* Profile card */}
      <div className="bg-card border border-card-border rounded-lg p-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center">
            <User size={24} className="text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold">{user?.name}</h1>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
            <div className="flex items-center gap-2 mt-1.5">
              <Badge variant="secondary" className="text-xs capitalize">{user?.role}</Badge>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Calendar size={10} /> Joined {joinDate}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Progress overview */}
      <div className="bg-card border border-card-border rounded-lg p-5">
        <h2 className="font-semibold mb-4 flex items-center gap-2">
          <TrendingUp size={15} /> Learning Progress
        </h2>
        <div className="grid grid-cols-2 gap-4 mb-5">
          <div className="bg-muted/40 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-primary">{pct}%</div>
            <div className="text-xs text-muted-foreground mt-0.5">Overall completion</div>
          </div>
          <div className="bg-muted/40 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold">{summary?.completedLessons ?? 0}</div>
            <div className="text-xs text-muted-foreground mt-0.5">of {summary?.totalLessons ?? 0} lessons done</div>
          </div>
        </div>
        <Progress value={pct} className="h-2" />
      </div>

      {/* Module breakdown */}
      {modules && (
        <div className="bg-card border border-card-border rounded-lg p-5">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <BookOpen size={15} /> Module Breakdown
          </h2>
          <div className="space-y-3">
            {modules.map((mod) => {
              const modPct = mod.lessonCount > 0 ? Math.round((mod.completedCount / mod.lessonCount) * 100) : 0;
              const isComplete = modPct === 100;
              return (
                <div key={mod.moduleNumber} className="flex items-center gap-3">
                  <div className="flex items-center gap-2 w-40 shrink-0">
                    {isComplete && <Award size={12} className="text-yellow-500" />}
                    <span className="text-xs truncate">{mod.title}</span>
                  </div>
                  <Progress value={modPct} className="h-1.5 flex-1" />
                  <span className="text-xs text-muted-foreground w-12 text-right shrink-0">
                    {mod.completedCount}/{mod.lessonCount}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <Button variant="outline" className="w-full text-destructive border-destructive/30 hover:bg-destructive/10" onClick={() => { logout(); setLocation("/"); }}>
        Sign Out
      </Button>
    </div>
  );
}
