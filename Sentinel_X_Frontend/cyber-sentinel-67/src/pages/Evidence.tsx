import { useState } from "react";
import { PageContainer } from "@/components/layout/PageContainer";
import { EvidenceForm } from "@/components/evidence/EvidenceForm";
import { CustodyTimeline } from "@/components/evidence/CustodyTimeline";
import { GlassCard } from "@/components/ui/GlassCard";
import { cn } from "@/lib/utils";
import { FileText, Upload } from "lucide-react";

type TabType = 'report' | 'view';

export default function Evidence() {
  const [activeTab, setActiveTab] = useState<TabType>('report');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: any) => {
    setIsSubmitting(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsSubmitting(false);
    console.log('Submitted:', data);
  };

  return (
    <PageContainer
      title="Evidence"
      subtitle="Capture & Chain of Custody"
    >
      <div className="space-y-4">
        {/* Tab Switcher */}
        <GlassCard className="p-1 flex gap-1">
          <button
            onClick={() => setActiveTab('report')}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all",
              activeTab === 'report'
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary"
            )}
          >
            <Upload className="w-4 h-4" />
            Report Incident
          </button>
          <button
            onClick={() => setActiveTab('view')}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all",
              activeTab === 'view'
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary"
            )}
          >
            <FileText className="w-4 h-4" />
            View Evidence
          </button>
        </GlassCard>

        {/* Tab Content */}
        {activeTab === 'report' ? (
          <EvidenceForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
        ) : (
          <CustodyTimeline evidence={[]} />
        )}
      </div>
    </PageContainer>
  );
}
