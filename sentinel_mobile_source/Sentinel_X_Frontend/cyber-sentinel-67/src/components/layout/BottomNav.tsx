import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Search,
  Network,
  Bell,
  FileText,
  MessageSquare
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Search, label: 'IOC Lookup', path: '/lookup' },
  { icon: MessageSquare, label: 'AI Chatbot', path: '/chatbot' },
  { icon: Bell, label: 'Alerts', path: '/alerts' },
  { icon: FileText, label: 'Evidence', path: '/evidence' },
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
                "relative flex flex-col items-center justify-center gap-1 py-1 px-3 rounded-lg transition-all duration-200 min-w-[64px]",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <item.icon className={cn(
                "w-5 h-5 transition-transform duration-200",
                isActive && "scale-105"
              )} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
