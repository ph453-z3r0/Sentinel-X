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
    <div className="h-[100dvh] flex flex-col overflow-hidden glass-background">
      <Header title={title} subtitle={subtitle} />
      <main className={cn(
        "flex-1 overflow-y-auto pb-6",
        !noPadding && "px-4 py-4",
        className
      )}>
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
