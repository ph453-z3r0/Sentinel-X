import React, { useState } from 'react';
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/button";
import {
    Calendar as CalendarIcon,
    Clock,
    Plus,
    MoreVertical,
    CheckCircle2,
    AlertCircle,
    Timer,
    Play,
    Settings2
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Task {
    id: string;
    name: string;
    type: 'Scan' | 'Report' | 'Evidence' | 'AI Analysis';
    time: string;
    status: 'Pending' | 'Running' | 'Completed' | 'Failed';
    priority: 'High' | 'Medium' | 'Low';
}

export function TaskScheduler() {
    const [tasks, setTasks] = useState<Task[]>([
        { id: '1', name: 'Weekly System Audit', type: 'Scan', time: 'Mon, 03:00 AM', status: 'Pending', priority: 'High' },
        { id: '2', name: 'Campaign Intelligence Export', type: 'Report', time: 'Daily, 11:00 PM', status: 'Completed', priority: 'Medium' },
        { id: '3', name: 'Subnet Intelligence Crawl', type: 'AI Analysis', time: 'In 2 hours', status: 'Running', priority: 'High' },
        { id: '4', name: 'Evidence Hash Verification', type: 'Evidence', time: 'Scheduled', status: 'Failed', priority: 'Low' },
    ]);

    const StatusIcon = ({ status }: { status: Task['status'] }) => {
        switch (status) {
            case 'Completed': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
            case 'Failed': return <AlertCircle className="w-4 h-4 text-destructive" />;
            case 'Running': return <Timer className="w-4 h-4 text-primary animate-spin-slow" />;
            case 'Pending': return <Clock className="w-4 h-4 text-muted-foreground" />;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <CalendarIcon className="w-5 h-5 text-primary" />
                    <h2 className="text-lg font-bold tracking-tight">System Operations Scheduler</h2>
                </div>
                <Button size="sm" className="gap-2">
                    <Plus className="w-4 h-4" />
                    New Task
                </Button>
            </div>

            <div className="grid gap-3">
                {tasks.map((task) => (
                    <GlassCard key={task.id} className="p-4 hover:border-primary/30 transition-colors group">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className={cn(
                                    "w-10 h-10 rounded-full flex items-center justify-center border",
                                    task.status === 'Running' ? "bg-primary/10 border-primary/30" : "bg-secondary/50 border-border/10"
                                )}>
                                    <Play className={cn("w-4 h-4", task.status === 'Running' ? "text-primary" : "text-muted-foreground")} />
                                </div>

                                <div>
                                    <div className="flex items-center gap-2">
                                        <h4 className="font-semibold text-sm">{task.name}</h4>
                                        <span className={cn(
                                            "text-[9px] uppercase font-bold px-1.5 py-0.5 rounded-sm",
                                            task.priority === 'High' ? "bg-destructive/10 text-destructive" :
                                                task.priority === 'Medium' ? "bg-orange-500/10 text-orange-500" :
                                                    "bg-blue-500/10 text-blue-500"
                                        )}>
                                            {task.priority}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3 mt-1 text-[11px] text-muted-foreground font-mono">
                                        <span className="flex items-center gap-1">
                                            <Settings2 className="w-3 h-3" />
                                            {task.type}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {task.time}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="flex items-center gap-1.5 min-w-[100px] justify-end">
                                    <StatusIcon status={task.status} />
                                    <span className="text-xs font-medium">{task.status}</span>
                                </div>
                                <button className="p-1 hover:bg-secondary rounded-md transition-colors opacity-0 group-hover:opacity-100">
                                    <MoreVertical className="w-4 h-4 text-muted-foreground" />
                                </button>
                            </div>
                        </div>
                    </GlassCard>
                ))}
            </div>
        </div>
    );
}
