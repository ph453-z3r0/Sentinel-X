import { cn } from "@/lib/utils";

interface LoadingSkeletonProps {
  className?: string;
  variant?: 'text' | 'card' | 'circle' | 'gauge';
}

export function LoadingSkeleton({ className, variant = 'text' }: LoadingSkeletonProps) {
  const baseClasses = "bg-gradient-to-r from-muted via-muted/50 to-muted bg-[length:200%_100%] animate-shimmer rounded";

  const variantClasses = {
    text: "h-4 w-full",
    card: "h-32 w-full rounded-xl",
    circle: "h-12 w-12 rounded-full",
    gauge: "h-40 w-40 rounded-full"
  };

  return (
    <div className={cn(baseClasses, variantClasses[variant], className)} />
  );
}

export function CardSkeleton() {
  return (
    <div className="glass-card p-4 space-y-3">
      <LoadingSkeleton variant="text" className="w-1/3" />
      <LoadingSkeleton variant="text" className="w-full" />
      <LoadingSkeleton variant="text" className="w-2/3" />
    </div>
  );
}

export function AlertCardSkeleton() {
  return (
    <div className="glass-card p-4 flex items-start gap-4">
      <LoadingSkeleton variant="circle" className="h-10 w-10" />
      <div className="flex-1 space-y-2">
        <LoadingSkeleton variant="text" className="w-1/2" />
        <LoadingSkeleton variant="text" className="w-full" />
        <LoadingSkeleton variant="text" className="w-1/4" />
      </div>
    </div>
  );
}
