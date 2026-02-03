import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  glowColor?: 'primary' | 'destructive' | 'warning' | 'success' | 'none';
  hover?: boolean;
}

export function GlassCard({ 
  children, 
  className, 
  glowColor = 'none',
  hover = false 
}: GlassCardProps) {
  const glowClasses = {
    primary: 'neon-border-primary',
    destructive: 'neon-border-destructive',
    warning: 'border-warning/50 glow-warning',
    success: 'border-success/50 glow-success',
    none: ''
  };

  return (
    <div 
      className={cn(
        "glass-card p-4",
        glowClasses[glowColor],
        hover && "transition-all duration-300 hover:scale-[1.02] hover:border-primary/50",
        className
      )}
    >
      {children}
    </div>
  );
}
