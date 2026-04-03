import { useState, useRef, useEffect } from "react";
import { useGetChatHistory, useAskChatbot, useClearChatHistory, getGetChatHistoryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Send, Trash2, Bot, User, Loader2, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

const SUGGESTIONS = [
  "Explain pointers in C with an example",
  "What is the difference between struct and union?",
  "How does malloc work in C?",
  "Write a program to reverse a string in C",
  "Explain recursion with an example",
];

export default function Chatbot() {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: history, isLoading } = useGetChatHistory({ query: { enabled: isAuthenticated, queryKey: getGetChatHistoryQueryKey() } });
  const askMutation = useAskChatbot();
  const clearMutation = useClearChatHistory();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => { scrollToBottom(); }, [history]);

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-96 p-6">
        <div className="text-center max-w-sm">
          <MessageSquare size={40} className="text-muted-foreground mx-auto mb-3" />
          <h2 className="font-semibold mb-2">AI Chatbot Tutor</h2>
          <p className="text-sm text-muted-foreground mb-4">Sign in to access the AI chatbot and ask C programming questions</p>
          <Button asChild><Link href="/login">Sign In</Link></Button>
        </div>
      </div>
    );
  }

  const handleSend = async (question: string = input) => {
    if (!question.trim()) return;
    setInput("");
    try {
      await askMutation.mutateAsync({ data: { question: question.trim() } });
      queryClient.invalidateQueries({ queryKey: getGetChatHistoryQueryKey() });
    } catch {
      toast({ title: "Failed to get response", description: "Please try again.", variant: "destructive" });
    }
  };

  const handleClear = async () => {
    await clearMutation.mutateAsync({});
    queryClient.invalidateQueries({ queryKey: getGetChatHistoryQueryKey() });
    toast({ title: "Chat history cleared" });
  };

  const formatContent = (content: string) => {
    return content.split("```").map((part, i) => {
      if (i % 2 === 1) {
        const lines = part.split("\n");
        const code = lines.slice(1).join("\n") || lines.join("\n");
        return (
          <div key={i} className="my-2 bg-sidebar rounded-md p-3 font-mono text-xs overflow-auto text-sidebar-foreground border border-sidebar-border">
            <pre>{code}</pre>
          </div>
        );
      }
      return <span key={i} className="whitespace-pre-wrap">{part}</span>;
    });
  };

  return (
    <div className="flex flex-col h-full max-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
            <Bot size={16} className="text-primary" />
          </div>
          <div>
            <div className="font-semibold text-sm">C Programming AI Tutor</div>
            <div className="text-xs text-muted-foreground">Ask any C programming question</div>
          </div>
        </div>
        {history && history.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            disabled={clearMutation.isPending}
            className="gap-1.5 text-muted-foreground hover:text-destructive"
            data-testid="button-clear-chat"
          >
            <Trash2 size={14} /> Clear
          </Button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isLoading && (
          <div className="space-y-3">
            <Skeleton className="h-12 w-3/4 ml-auto" />
            <Skeleton className="h-16 w-3/4" />
          </div>
        )}

        {!isLoading && (!history || history.length === 0) && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Bot size={40} className="text-muted-foreground mb-3" />
            <h3 className="font-semibold mb-1">C Programming Tutor</h3>
            <p className="text-sm text-muted-foreground mb-6">Ask me anything about C programming</p>
            <div className="grid grid-cols-1 gap-2 w-full max-w-md">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => handleSend(s)}
                  className="text-left text-sm px-4 py-2.5 rounded-lg border border-border hover:bg-muted/50 hover:border-primary/30 transition-colors"
                  data-testid={`suggestion-${s.slice(0, 20)}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {history?.map((msg) => (
          <div
            key={msg.id}
            className={cn("flex gap-3", msg.role === "user" ? "flex-row-reverse" : "flex-row")}
            data-testid={`message-${msg.id}`}
          >
            <div className={cn(
              "w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-1",
              msg.role === "user" ? "bg-primary" : "bg-muted"
            )}>
              {msg.role === "user"
                ? <User size={13} className="text-primary-foreground" />
                : <Bot size={13} className="text-muted-foreground" />
              }
            </div>
            <div className={cn(
              "max-w-[80%] rounded-xl px-4 py-3 text-sm",
              msg.role === "user"
                ? "bg-primary text-primary-foreground"
                : "bg-card border border-card-border"
            )}>
              {msg.role === "assistant" ? formatContent(msg.content) : msg.content}
            </div>
          </div>
        ))}

        {askMutation.isPending && (
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center shrink-0">
              <Loader2 size={13} className="animate-spin text-muted-foreground" />
            </div>
            <div className="bg-card border border-card-border rounded-xl px-4 py-3 text-sm text-muted-foreground">
              Thinking...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border">
        <form
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="flex gap-2"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a C programming question..."
            disabled={askMutation.isPending}
            className="flex-1"
            data-testid="input-chat-message"
          />
          <Button
            type="submit"
            disabled={askMutation.isPending || !input.trim()}
            size="icon"
            data-testid="button-send"
          >
            {askMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          </Button>
        </form>
      </div>
    </div>
  );
}
