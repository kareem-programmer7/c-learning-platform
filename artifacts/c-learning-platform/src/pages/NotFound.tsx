import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Code } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-96 flex items-center justify-center p-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Code size={28} className="text-primary" />
        </div>
        <div className="font-mono text-6xl font-bold text-muted-foreground/30 mb-4">404</div>
        <h1 className="text-xl font-semibold mb-2">Page Not Found</h1>
        <p className="text-sm text-muted-foreground mb-6">The page you're looking for doesn't exist.</p>
        <Button asChild>
          <Link href="/">Go Home</Link>
        </Button>
      </div>
    </div>
  );
}
