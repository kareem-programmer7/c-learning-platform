import { useRoute, Link } from "wouter";
import { useGetProgram, getGetProgramQueryKey } from "@workspace/api-client-react";
import { CodeBlock } from "@/components/CodeBlock";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Terminal, BookOpen, Lightbulb } from "lucide-react";

export default function ProgramDetail() {
  const [, params] = useRoute("/programs/:id");
  const id = params?.id ? parseInt(params.id) : 0;

  const { data: program, isLoading } = useGetProgram(id, { query: { enabled: !!id, queryKey: getGetProgramQueryKey(id) } });

  if (isLoading) {
    return (
      <div className="p-6 max-w-3xl mx-auto space-y-4">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-48" />
        <Skeleton className="h-32" />
      </div>
    );
  }

  if (!program) {
    return (
      <div className="p-6 text-center">
        <p className="text-muted-foreground">Program not found.</p>
        <Button variant="outline" className="mt-4" asChild><Link href="/programs">Back to Programs</Link></Button>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <Link href="/programs" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mb-4">
        <ChevronLeft size={12} /> Back to Programs
      </Link>

      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-2">{program.title}</h1>
          <Badge variant="secondary">{program.category}</Badge>
        </div>
      </div>

      <div className="space-y-6">
        <section>
          <div className="flex items-center gap-2 text-sm font-semibold mb-2">
            <BookOpen size={14} className="text-primary" /> Problem Statement
          </div>
          <div className="bg-muted/50 border border-border rounded-lg p-4 text-sm leading-relaxed whitespace-pre-wrap">
            {program.problemStatement}
          </div>
        </section>

        <section>
          <div className="flex items-center gap-2 text-sm font-semibold mb-2">
            <Terminal size={14} className="text-primary" /> C Program Code
          </div>
          <CodeBlock code={program.code} label="C Program" />
        </section>

        <section>
          <div className="flex items-center gap-2 text-sm font-semibold mb-2">
            <Terminal size={14} className="text-green-500" /> Output
          </div>
          <div className="bg-sidebar text-sidebar-foreground rounded-lg p-4 font-mono text-sm whitespace-pre-wrap border border-sidebar-border">
            {program.output}
          </div>
        </section>

        <section>
          <div className="flex items-center gap-2 text-sm font-semibold mb-2">
            <Lightbulb size={14} className="text-yellow-500" /> Step-by-Step Explanation
          </div>
          <div className="bg-card border border-card-border rounded-lg p-4 text-sm leading-relaxed whitespace-pre-wrap">
            {program.explanation}
          </div>
        </section>
      </div>
    </div>
  );
}
