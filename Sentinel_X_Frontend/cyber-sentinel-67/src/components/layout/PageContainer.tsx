import { ReactNode } from "react";
import { Header } from "./Header";
import { BottomNav } from "./BottomNav";
import { cn } from "@/lib/utils";

interface PageContainerProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  noPadding?: boolean;
}

export function PageContainer({ 
  title, 
  subtitle, 
  children, 
  className,
  noPadding = false 
}: PageContainerProps) {
  return (
    <div className="min-h-screen bg-background cyber-grid">
      <Header title={title} subtitle={subtitle} />
      <main className={cn(
        "pb-20",
        !noPadding && "px-4 py-4",
        className
      )}>
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
