import { cn } from "@/lib/utils";
import {
  FileText,
  Search,
  Home,
  ShieldAlert,
  MessageSquare
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const navItems = [
  { icon: FileText, label: 'Evidence', path: '/evidence' },
  { icon: Search, label: 'Lookup', path: '/lookup' },
  { icon: Home, label: 'Home', path: '/' },
  { icon: ShieldAlert, label: 'Incidents', path: '/incidents' },
  { icon: MessageSquare, label: 'AI Chat', path: '/chatbot' },
];

export function BottomNav() {
  const location = useLocation();

  return (
    <nav className="glass-panel border-t rounded-none safe-area-bottom">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "relative flex flex-col items-center justify-center gap-0.5 min-w-[64px] transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]",
                isActive ? "text-primary -translate-y-0.5" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <div className={cn(
                "flex items-center justify-center rounded-full transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]",
                isActive
                  ? "bg-white text-black w-9 h-9 shadow-md shadow-primary/10 border border-primary/40"
                  : "w-9 h-9 bg-transparent text-current"
              )}>
                <item.icon className={cn(
                  "w-4 h-4 transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]",
                  isActive ? "scale-110" : "scale-100"
                )} />
              </div>
              <span className={cn(
                "text-[7.5px] font-bold uppercase tracking-tight transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]",
                isActive ? "opacity-100 max-h-4 mt-0.5" : "opacity-0 max-h-0 invisible overflow-hidden mt-0"
              )}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
