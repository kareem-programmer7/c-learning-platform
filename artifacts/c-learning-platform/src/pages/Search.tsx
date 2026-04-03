import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useSearch, getSearchQueryKey } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Search as SearchIcon, BookOpen, Code } from "lucide-react";

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function Search() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 400);

  const { data: results, isLoading } = useSearch(
    { q: debouncedQuery },
    {
      query: {
        enabled: debouncedQuery.length >= 2,
        queryKey: getSearchQueryKey({ q: debouncedQuery }),
      },
    }
  );

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Search</h1>
        <p className="text-muted-foreground text-sm mt-1">Search across all lessons and programs</p>
      </div>

      <div className="relative mb-6">
        <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search lessons, programs, topics..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-9 h-11"
          data-testid="input-search"
          autoFocus
        />
      </div>

      {isLoading && debouncedQuery.length >= 2 && (
        <div className="space-y-3">
          {[1,2,3,4].map((i) => <Skeleton key={i} className="h-16 rounded-lg" />)}
        </div>
      )}

      {results && debouncedQuery.length >= 2 && (
        <div className="space-y-6">
          {results.total === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No results found for "{debouncedQuery}"
            </div>
          )}

          {results.lessons.length > 0 && (
            <section>
              <div className="flex items-center gap-2 text-sm font-semibold mb-3">
                <BookOpen size={14} className="text-primary" />
                Lessons ({results.lessons.length})
              </div>
              <div className="space-y-2">
                {results.lessons.map((lesson) => (
                  <Link
                    key={lesson.id}
                    href={`/lessons/${lesson.id}`}
                    className="flex items-start gap-3 p-3 bg-card border border-card-border rounded-lg hover:border-primary/30 hover:shadow-sm transition-all"
                    data-testid={`search-lesson-${lesson.id}`}
                  >
                    <BookOpen size={14} className="text-muted-foreground mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <div className="font-medium text-sm">{lesson.title}</div>
                      <div className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{lesson.content}</div>
                      <Badge variant="secondary" className="mt-1.5 text-xs">Module {lesson.moduleNumber}</Badge>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results.programs.length > 0 && (
            <section>
              <div className="flex items-center gap-2 text-sm font-semibold mb-3">
                <Code size={14} className="text-primary" />
                Programs ({results.programs.length})
              </div>
              <div className="space-y-2">
                {results.programs.map((prog) => (
                  <Link
                    key={prog.id}
                    href={`/programs/${prog.id}`}
                    className="flex items-start gap-3 p-3 bg-card border border-card-border rounded-lg hover:border-primary/30 hover:shadow-sm transition-all"
                    data-testid={`search-program-${prog.id}`}
                  >
                    <Code size={14} className="text-muted-foreground mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <div className="font-medium text-sm">{prog.title}</div>
                      <div className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{prog.problemStatement}</div>
                      <Badge variant="secondary" className="mt-1.5 text-xs">{prog.category}</Badge>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {query.length > 0 && query.length < 2 && (
        <p className="text-sm text-muted-foreground text-center py-4">Type at least 2 characters to search</p>
      )}

      {!query && (
        <div className="text-center py-12 text-muted-foreground">
          <SearchIcon size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">Start typing to search across the entire course</p>
        </div>
      )}
    </div>
  );
}
