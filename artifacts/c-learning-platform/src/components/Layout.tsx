import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import {
  BookOpen, Code, LayoutDashboard, Search, MessageSquare,
  Settings, LogOut, Menu, X, Moon, Sun, Shield, ChevronRight, User
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  requiresAuth?: boolean;
  requiresAdmin?: boolean;
}

const navItems: NavItem[] = [
  { label: "Dashboard", path: "/dashboard", icon: <LayoutDashboard size={18} />, requiresAuth: true },
  { label: "Modules", path: "/modules", icon: <BookOpen size={18} /> },
  { label: "Programs", path: "/programs", icon: <Code size={18} /> },
  { label: "AI Chatbot", path: "/chatbot", icon: <MessageSquare size={18} />, requiresAuth: true },
  { label: "Search", path: "/search", icon: <Search size={18} /> },
  { label: "Profile", path: "/profile", icon: <User size={18} />, requiresAuth: true },
  { label: "Admin Panel", path: "/admin", icon: <Shield size={18} />, requiresAdmin: true },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [location, setLocation] = useLocation();

  const visibleItems = navItems.filter((item) => {
    if (item.requiresAdmin) return isAdmin;
    if (item.requiresAuth) return isAuthenticated;
    return true;
  });

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-sidebar-border">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-sidebar-primary rounded-md flex items-center justify-center">
            <Code size={16} className="text-sidebar-primary-foreground" />
          </div>
          <div>
            <div className="font-semibold text-sidebar-foreground text-sm leading-tight">C Programming</div>
            <div className="text-xs text-sidebar-foreground/60">Learning Platform</div>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {visibleItems.map((item) => {
          const isActive = location === item.path || location.startsWith(item.path + "/");
          return (
            <Link
              key={item.path}
              href={item.path}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-primary/15 text-sidebar-primary"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
              data-testid={`nav-${item.label.toLowerCase().replace(/\s/g, "-")}`}
            >
              {item.icon}
              <span>{item.label}</span>
              {isActive && <ChevronRight size={14} className="ml-auto" />}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-sidebar-border space-y-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleTheme}
          className="w-full justify-start gap-3 text-sidebar-foreground/70 hover:text-sidebar-accent-foreground hover:bg-sidebar-accent"
          data-testid="button-toggle-theme"
        >
          {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
          <span>{theme === "light" ? "Dark Mode" : "Light Mode"}</span>
        </Button>

        {isAuthenticated ? (
          <>
            <div className="px-3 py-2">
              <div className="text-xs font-medium text-sidebar-foreground/80 truncate">{user?.name}</div>
              <div className="text-xs text-sidebar-foreground/50 truncate">{user?.email}</div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { logout(); setLocation("/"); setSidebarOpen(false); }}
              className="w-full justify-start gap-3 text-destructive/70 hover:text-destructive hover:bg-destructive/10"
              data-testid="button-logout"
            >
              <LogOut size={16} />
              <span>Sign Out</span>
            </Button>
          </>
        ) : (
          <div className="flex gap-2 px-1">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => { setLocation("/login"); setSidebarOpen(false); }}
              className="flex-1 text-sidebar-foreground/70"
              data-testid="button-login"
            >
              Sign In
            </Button>
            <Button
              size="sm"
              onClick={() => { setLocation("/register"); setSidebarOpen(false); }}
              className="flex-1 bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90"
              data-testid="button-register"
            >
              Sign Up
            </Button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-60 flex-col bg-sidebar shrink-0 border-r border-sidebar-border">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-sidebar shadow-xl flex flex-col">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header */}
        <header className="md:hidden flex items-center gap-3 px-4 py-3 bg-card border-b border-border">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(true)}
            className="p-1"
            data-testid="button-menu"
          >
            <Menu size={20} />
          </Button>
          <div className="flex items-center gap-2">
            <Code size={16} className="text-primary" />
            <span className="font-semibold text-sm">C Learning Platform</span>
          </div>
          <div className="ml-auto flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={toggleTheme} className="p-1" data-testid="button-theme-mobile">
              {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
            </Button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
