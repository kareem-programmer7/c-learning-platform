import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  useGetAdminUsers, useGetAdminStats, useDeleteUser,
  useCreateLesson, useCreateProgram, useGetLessons, useGetPrograms,
  getGetAdminUsersQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Shield, Users, BookOpen, Code, TrendingUp, Trash2, Plus, X } from "lucide-react";
import { useLocation } from "wouter";

type Tab = "stats" | "users" | "lessons" | "programs";

export default function Admin() {
  const { isAdmin } = useAuth();
  const [, setLocation] = useLocation();
  const [tab, setTab] = useState<Tab>("stats");
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [showProgramForm, setShowProgramForm] = useState(false);

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-96 p-6 text-center">
        <div>
          <Shield size={40} className="text-muted-foreground mx-auto mb-3" />
          <h2 className="font-semibold mb-1">Access Denied</h2>
          <p className="text-sm text-muted-foreground mb-4">Admin access required</p>
          <Button variant="outline" onClick={() => setLocation("/dashboard")}>Back to Dashboard</Button>
        </div>
      </div>
    );
  }

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: "stats", label: "Analytics", icon: <TrendingUp size={14} /> },
    { key: "users", label: "Users", icon: <Users size={14} /> },
    { key: "lessons", label: "Lessons", icon: <BookOpen size={14} /> },
    { key: "programs", label: "Programs", icon: <Code size={14} /> },
  ];

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-2.5 mb-6">
        <Shield size={20} className="text-primary" />
        <h1 className="text-2xl font-bold">Admin Panel</h1>
      </div>

      <div className="flex gap-2 mb-6 border-b border-border pb-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-t-md transition-colors ${
              tab === t.key ? "text-primary border-b-2 border-primary" : "text-muted-foreground hover:text-foreground"
            }`}
            data-testid={`admin-tab-${t.key}`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === "stats" && <AdminStats />}
      {tab === "users" && <AdminUsers />}
      {tab === "lessons" && (
        <div>
          <div className="flex justify-end mb-4">
            <Button size="sm" onClick={() => setShowLessonForm(!showLessonForm)} className="gap-1.5">
              {showLessonForm ? <X size={14} /> : <Plus size={14} />}
              {showLessonForm ? "Cancel" : "Add Lesson"}
            </Button>
          </div>
          {showLessonForm && <AddLessonForm onSuccess={() => setShowLessonForm(false)} />}
          <LessonsList />
        </div>
      )}
      {tab === "programs" && (
        <div>
          <div className="flex justify-end mb-4">
            <Button size="sm" onClick={() => setShowProgramForm(!showProgramForm)} className="gap-1.5">
              {showProgramForm ? <X size={14} /> : <Plus size={14} />}
              {showProgramForm ? "Cancel" : "Add Program"}
            </Button>
          </div>
          {showProgramForm && <AddProgramForm onSuccess={() => setShowProgramForm(false)} />}
          <ProgramsList />
        </div>
      )}
    </div>
  );
}

function AdminStats() {
  const { data: stats, isLoading } = useGetAdminStats();
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-24" />)}
      </div>
    );
  }

  const statItems = [
    { label: "Total Users", value: stats?.totalUsers ?? 0, icon: <Users size={16} /> },
    { label: "Total Lessons", value: stats?.totalLessons ?? 0, icon: <BookOpen size={16} /> },
    { label: "Total Programs", value: stats?.totalPrograms ?? 0, icon: <Code size={16} /> },
    { label: "Progress Records", value: stats?.totalProgressEntries ?? 0, icon: <TrendingUp size={16} /> },
    { label: "Active This Week", value: stats?.activeUsersThisWeek ?? 0, icon: <Users size={16} /> },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {statItems.map((s, i) => (
        <div key={i} className="bg-card border border-card-border rounded-lg p-4" data-testid={`admin-stat-${s.label.toLowerCase().replace(/\s/g, "-")}`}>
          <div className="flex items-center gap-2 text-primary mb-2">{s.icon}<span className="text-xs font-medium">{s.label}</span></div>
          <div className="text-2xl font-bold">{s.value}</div>
        </div>
      ))}
    </div>
  );
}

function AdminUsers() {
  const { data: users, isLoading } = useGetAdminUsers();
  const deleteUser = useDeleteUser();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    await deleteUser.mutateAsync({ id });
    queryClient.invalidateQueries({ queryKey: getGetAdminUsersQueryKey() });
    toast({ title: "User deleted" });
  };

  if (isLoading) {
    return <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-14" />)}</div>;
  }

  return (
    <div className="space-y-2">
      {users?.map((u) => (
        <div key={u.id} className="flex items-center gap-4 bg-card border border-card-border rounded-lg px-4 py-3" data-testid={`user-row-${u.id}`}>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium">{u.name}</div>
            <div className="text-xs text-muted-foreground">{u.email}</div>
          </div>
          <Badge variant="secondary" className="text-xs capitalize">{u.role}</Badge>
          <span className="text-xs text-muted-foreground">{u.completedLessons} lessons</span>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => handleDelete(u.id, u.name)}
            className="text-destructive hover:bg-destructive/10 p-1"
            disabled={deleteUser.isPending}
            data-testid={`button-delete-user-${u.id}`}
          >
            <Trash2 size={14} />
          </Button>
        </div>
      ))}
    </div>
  );
}

function LessonsList() {
  const { data: lessons, isLoading } = useGetLessons();
  if (isLoading) return <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-12" />)}</div>;
  return (
    <div className="space-y-2">
      {lessons?.map((l) => (
        <div key={l.id} className="flex items-center gap-3 bg-card border border-card-border rounded-lg px-4 py-2.5">
          <span className="w-6 h-6 bg-primary/10 text-primary text-xs font-bold rounded flex items-center justify-center shrink-0">{l.moduleNumber}</span>
          <span className="text-sm flex-1">{l.title}</span>
          <span className="text-xs text-muted-foreground">Order: {l.orderIndex}</span>
        </div>
      ))}
    </div>
  );
}

function ProgramsList() {
  const { data: programs, isLoading } = useGetPrograms();
  if (isLoading) return <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-12" />)}</div>;
  return (
    <div className="space-y-2">
      {programs?.map((p) => (
        <div key={p.id} className="flex items-center gap-3 bg-card border border-card-border rounded-lg px-4 py-2.5">
          <span className="text-sm flex-1 font-medium">{p.title}</span>
          <Badge variant="secondary" className="text-xs">{p.category}</Badge>
        </div>
      ))}
    </div>
  );
}

function AddLessonForm({ onSuccess }: { onSuccess: () => void }) {
  const createLesson = useCreateLesson();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [form, setForm] = useState({
    title: "", content: "", moduleNumber: 1, orderIndex: 1,
    syntax: "", example: "", output: "", notes: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createLesson.mutateAsync({
      data: {
        ...form,
        syntax: form.syntax || null,
        example: form.example || null,
        output: form.output || null,
        notes: form.notes || null
      }
    });
    queryClient.invalidateQueries();
    toast({ title: "Lesson created!" });
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} className="bg-card border border-card-border rounded-lg p-5 mb-5 space-y-3">
      <h3 className="font-semibold text-sm">Add New Lesson</h3>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">Title</Label>
          <Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Lesson title" required />
        </div>
        <div className="flex gap-2">
          <div className="flex-1">
            <Label className="text-xs">Module #</Label>
            <Input type="number" min={1} max={10} value={form.moduleNumber} onChange={e => setForm({...form, moduleNumber: parseInt(e.target.value)})} required />
          </div>
          <div className="flex-1">
            <Label className="text-xs">Order</Label>
            <Input type="number" min={1} value={form.orderIndex} onChange={e => setForm({...form, orderIndex: parseInt(e.target.value)})} required />
          </div>
        </div>
      </div>
      <div>
        <Label className="text-xs">Content</Label>
        <Textarea rows={3} value={form.content} onChange={e => setForm({...form, content: e.target.value})} placeholder="Lesson explanation..." required />
      </div>
      <div>
        <Label className="text-xs">Example Code (optional)</Label>
        <Textarea rows={3} value={form.example} onChange={e => setForm({...form, example: e.target.value})} placeholder="C code example..." className="font-mono text-xs" />
      </div>
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={createLesson.isPending}>
          {createLesson.isPending ? "Creating..." : "Create Lesson"}
        </Button>
      </div>
    </form>
  );
}

function AddProgramForm({ onSuccess }: { onSuccess: () => void }) {
  const createProgram = useCreateProgram();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [form, setForm] = useState({
    title: "", problemStatement: "", code: "", output: "", explanation: "", category: "Basic Programs"
  });

  const CATEGORIES = ["Basic Programs", "Pattern Programs", "Array Programs", "String Programs", "Pointer Programs", "File Handling Programs"];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createProgram.mutateAsync({ data: form });
    queryClient.invalidateQueries();
    toast({ title: "Program created!" });
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} className="bg-card border border-card-border rounded-lg p-5 mb-5 space-y-3">
      <h3 className="font-semibold text-sm">Add New Program</h3>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs">Title</Label>
          <Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Program title" required />
        </div>
        <div>
          <Label className="text-xs">Category</Label>
          <select
            value={form.category}
            onChange={e => setForm({...form, category: e.target.value})}
            className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>
      <div>
        <Label className="text-xs">Problem Statement</Label>
        <Textarea rows={2} value={form.problemStatement} onChange={e => setForm({...form, problemStatement: e.target.value})} required />
      </div>
      <div>
        <Label className="text-xs">C Code</Label>
        <Textarea rows={5} value={form.code} onChange={e => setForm({...form, code: e.target.value})} className="font-mono text-xs" required />
      </div>
      <div>
        <Label className="text-xs">Expected Output</Label>
        <Textarea rows={2} value={form.output} onChange={e => setForm({...form, output: e.target.value})} className="font-mono text-xs" required />
      </div>
      <div>
        <Label className="text-xs">Explanation</Label>
        <Textarea rows={3} value={form.explanation} onChange={e => setForm({...form, explanation: e.target.value})} required />
      </div>
      <Button type="submit" size="sm" disabled={createProgram.isPending}>
        {createProgram.isPending ? "Creating..." : "Create Program"}
      </Button>
    </form>
  );
}
