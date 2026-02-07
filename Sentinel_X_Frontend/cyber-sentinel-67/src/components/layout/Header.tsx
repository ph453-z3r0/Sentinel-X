import { Bell, Shield, User, LogOut, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { evidence } from "@/services/api";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  const navigate = useNavigate();
  const [evidenceList, setEvidenceList] = useState<any[]>([]);

  useEffect(() => {
    const loadEvidence = async () => {
      try {
        const data = await evidence.fetchAll();
        setEvidenceList(data);
      } catch (error) {
        console.error("Failed to load evidence updates", error);
      }
    };
    loadEvidence();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-40 glass-panel border-b-0 rounded-none px-4 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative flex-shrink-0">
            <Shield className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 sm:w-2.5 sm:h-2.5 bg-green-500 rounded-full border-2 border-background" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-lg font-bold tracking-tight text-foreground truncate">{title}</h1>
            {subtitle && (
              <p className="text-[10px] sm:text-xs text-muted-foreground truncate">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="relative p-2 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground outline-none"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 glass-panel">
              <DropdownMenuLabel>New Evidence</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {evidenceList.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">No new updates</div>
              ) : (
                evidenceList.slice(0, 3).map((item, i) => (
                  <DropdownMenuItem key={i} className="flex flex-col items-start gap-1 p-3 cursor-pointer" onClick={() => navigate('/evidence')}>
                    <div className="flex items-center justify-between w-full">
                      <span className="font-medium text-sm truncate pr-2">{item.description || 'New Capture'}</span>
                      <span className="text-[10px] text-muted-foreground whitespace-nowrap">{item.timestamp ? new Date(item.timestamp).toLocaleTimeString() : 'Recent'}</span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1">{item.filename || 'Evidence File'}</p>
                  </DropdownMenuItem>
                ))
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => navigate('/evidence')}
                className="justify-center text-primary font-medium cursor-pointer"
              >
                View all evidence
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-2 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground outline-none">
                <User className="w-5 h-5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 glass-panel">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => {
                console.log("Navigating to settings...");
                navigate('/settings');
              }} className="cursor-pointer">
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive cursor-pointer">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
