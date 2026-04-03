import { Link } from "wouter";
import { Code, BookOpen, Cpu, MessageSquare, TrendingUp, Users, ArrowRight, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetModules } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";

const features = [
  { icon: <BookOpen size={20} />, title: "10 Complete Modules", desc: "Structured curriculum from basics to advanced C concepts" },
  { icon: <Code size={20} />, title: "50+ Code Examples", desc: "Real C programs with syntax highlighting and step-by-step explanations" },
  { icon: <MessageSquare size={20} />, title: "AI Chatbot Tutor", desc: "Get instant answers to your C programming questions" },
  { icon: <TrendingUp size={20} />, title: "Progress Tracking", desc: "Track your learning journey and completion across modules" },
  { icon: <Cpu size={20} />, title: "Syntax Highlighting", desc: "Beautiful code display with copy-to-clipboard functionality" },
  { icon: <Users size={20} />, title: "Admin Panel", desc: "Full content management system for administrators" },
];

const moduleList = [
  "Introduction to C",
  "Variables & Data Types",
  "Operators",
  "Control Statements",
  "Functions",
  "Arrays & Strings",
  "Pointers",
  "Structures & Unions",
  "File Handling",
  "Advanced Concepts",
];

export default function Landing() {
  const { isAuthenticated } = useAuth();
  const { data: modules } = useGetModules();

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-accent/20 py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-medium px-3 py-1.5 rounded-full mb-6">
            <Code size={12} />
            Complete C Programming Course
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 leading-tight">
            Master C Programming<br />from Scratch
          </h1>
          <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
            A structured learning platform with 10 modules, 50+ programs, an AI tutor, and progress tracking — everything you need to become proficient in C.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            {isAuthenticated ? (
              <Button size="lg" asChild>
                <Link href="/dashboard">
                  Go to Dashboard <ArrowRight size={16} className="ml-2" />
                </Link>
              </Button>
            ) : (
              <>
                <Button size="lg" asChild>
                  <Link href="/register">
                    Start Learning Free <ArrowRight size={16} className="ml-2" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/modules">Browse Modules</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-6 max-w-5xl mx-auto">
        <h2 className="text-2xl font-bold text-center mb-2">Everything You Need to Learn C</h2>
        <p className="text-muted-foreground text-center mb-10">A complete learning environment built for serious learners</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <div key={i} className="bg-card border border-card-border rounded-lg p-5">
              <div className="w-9 h-9 bg-primary/10 text-primary rounded-lg flex items-center justify-center mb-3">
                {f.icon}
              </div>
              <h3 className="font-semibold text-sm mb-1">{f.title}</h3>
              <p className="text-xs text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Curriculum overview */}
      <section className="py-16 px-6 bg-muted/30">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-2">Course Curriculum</h2>
          <p className="text-muted-foreground text-center mb-10">10 comprehensive modules covering all aspects of C programming</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {moduleList.map((title, i) => (
              <div key={i} className="flex items-center gap-3 bg-card border border-card-border rounded-lg px-4 py-3">
                <div className="w-7 h-7 bg-primary text-primary-foreground rounded-md flex items-center justify-center text-xs font-bold shrink-0">
                  {i + 1}
                </div>
                <span className="text-sm font-medium">{title}</span>
                <CheckCircle size={14} className="ml-auto text-muted-foreground/40" />
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Button variant="outline" asChild>
              <Link href="/modules">View All Lessons <ArrowRight size={14} className="ml-2" /></Link>
            </Button>
          </div>
        </div>
      </section>

      {/* CTA */}
      {!isAuthenticated && (
        <section className="py-16 px-6">
          <div className="max-w-xl mx-auto text-center bg-primary rounded-2xl p-10">
            <h2 className="text-2xl font-bold text-primary-foreground mb-3">Ready to Start?</h2>
            <p className="text-primary-foreground/80 mb-6 text-sm">
              Join learners mastering C programming with our structured curriculum and AI-powered assistance.
            </p>
            <Button size="lg" variant="secondary" asChild>
              <Link href="/register">Create Free Account <ArrowRight size={16} className="ml-2" /></Link>
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
