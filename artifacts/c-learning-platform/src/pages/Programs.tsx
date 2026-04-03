import { useState } from "react";
import { Link } from "wouter";
import { useGetPrograms, useGetProgramCategories, getGetProgramsQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Code, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Programs() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const { data: categories } = useGetProgramCategories();
  const { data: programs, isLoading } = useGetPrograms(
    selectedCategory ? { category: selectedCategory } : undefined,
    { query: { queryKey: getGetProgramsQueryKey(selectedCategory ? { category: selectedCategory } : undefined) } }
  );

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">C Program Examples</h1>
        <p className="text-muted-foreground text-sm mt-1">
          50+ categorized C programs with step-by-step explanations
        </p>
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setSelectedCategory(null)}
          className={cn(
            "px-3 py-1.5 rounded-md text-xs font-medium transition-colors border",
            !selectedCategory
              ? "bg-primary text-primary-foreground border-primary"
              : "border-border hover:bg-muted"
          )}
          data-testid="filter-all"
        >
          All Programs
        </button>
        {categories?.map((cat) => (
          <button
            key={cat.category}
            onClick={() => setSelectedCategory(cat.category)}
            className={cn(
              "px-3 py-1.5 rounded-md text-xs font-medium transition-colors border",
              selectedCategory === cat.category
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border hover:bg-muted"
            )}
            data-testid={`filter-${cat.category}`}
          >
            {cat.category} ({cat.count})
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1,2,3,4,5,6].map((i) => <Skeleton key={i} className="h-32 rounded-lg" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {programs?.map((prog) => (
            <Link
              key={prog.id}
              href={`/programs/${prog.id}`}
              className="bg-card border border-card-border rounded-lg p-4 hover:shadow-md transition-all hover:border-primary/30 group"
              data-testid={`card-program-${prog.id}`}
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-primary/10 text-primary rounded-md flex items-center justify-center shrink-0">
                  <Code size={14} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm mb-1 group-hover:text-primary transition-colors">{prog.title}</div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{prog.problemStatement}</p>
                  <div className="flex items-center justify-between mt-2">
                    <Badge variant="secondary" className="text-xs">{prog.category}</Badge>
                    <ArrowRight size={12} className="text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {!isLoading && programs?.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No programs found in this category.
        </div>
      )}
    </div>
  );
}
