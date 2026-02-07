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
    primary: 'border-primary/20 bg-primary/5',
    destructive: 'border-destructive/20 bg-destructive/5',
    warning: 'border-warning/20 bg-warning/5',
    success: 'border-success/20 bg-success/5',
    none: ''
  };

  return (
    <div
      className={cn(
        "glass-panel rounded-xl transition-all duration-200",
        glowClasses[glowColor],
        hover && "hover:shadow-md hover:border-primary/30",
        className
      )}
    >
      {children}
    </div>
  );
}
