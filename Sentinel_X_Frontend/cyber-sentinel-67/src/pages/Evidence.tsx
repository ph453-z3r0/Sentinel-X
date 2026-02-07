import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { PageContainer } from "@/components/layout/PageContainer";
import { EvidenceForm } from "@/components/evidence/EvidenceForm";
import { CustodyTimeline } from "@/components/evidence/CustodyTimeline";
import { GlassCard } from "@/components/ui/GlassCard";
import { cn } from "@/lib/utils";
import { FileText, Upload, RefreshCw, ChevronRight } from "lucide-react";
import { evidence } from "@/services/api";
import { useToast } from "@/components/ui/use-toast";

// Define strict types matching backend response
interface EvidenceItem {
  id: string;
  filename: string | null;
  file_path: string | null;
  hash_sha256: string | null;
  timestamp: string;
  description: string | null;
  incident_id: string;
  evidence_type: string;
  metadata: Record<string, any>;
  status: string;
  origin_tags?: {
    upload_ip?: string;
    user_agent?: string;
    file_size_bytes?: number;
    [key: string]: any;
  };
  geo_location?: {
    city?: string;
    country?: string;
    lat?: number;
    lon?: number;
    source?: string;
  };
}

export default function EvidencePage() {
  const [activeTab, setActiveTab] = useState<'report' | 'view'>('report');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [evidenceList, setEvidenceList] = useState<EvidenceItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const loadEvidence = async () => {
    setIsLoading(true);
    try {
      const data = await evidence.fetchAll();
      setEvidenceList(data);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load evidence items."
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Load evidence when switching to view tab
  useEffect(() => {
    if (activeTab === 'view') {
      loadEvidence();
    }
  }, [activeTab]);

  const handleSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      // 1. Create Incident Report
      // map frontend types to backend Enum
      let backendScamType = 'Other';
      switch (data.incidentType) {
        case 'phishing': backendScamType = 'UPI Phishing'; break;
        case 'malware': backendScamType = 'Malware'; break;
        case 'ransomware': backendScamType = 'Ransomware'; break;
        case 'ddos': backendScamType = 'DDoS Attack'; break;
        case 'data_breach': backendScamType = 'Data Breach'; break;
        case 'fraud': backendScamType = 'Other'; break;
        default: backendScamType = 'Other';
      }

      console.log("Creating incident report with type:", backendScamType);
      const reportResponse = await evidence.createReport({
        scam_type: backendScamType,
        description: data.description,
        text_evidence: data.indicator ? [data.indicator] : [],
        phone_numbers: [],
        urls: []
      });

      // 2. Upload Evidence (if file exists)
      if (data.file && reportResponse?.id) {
        if (!(data.file instanceof File)) {
          console.error("Data.file is not a File instance:", data.file);
          throw new Error("Invalid file object selected.");
        }

        console.log("Uploading evidence for report ID:", reportResponse.id);
        const formData = new FormData();
        formData.append('file', data.file);
        if (data.description) formData.append('description', data.description);
        formData.append('incident_id', reportResponse.id);

        await evidence.upload(formData);
      } else if (data.file && !reportResponse?.id) {
        throw new Error("Failed to create report: Missing Incident ID");
      }

      toast({
        title: "Success",
        description: "Report submitted and evidence secured."
      });

      // Switch to view tab to show new upload
      setActiveTab('view');
    } catch (error: any) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Submission Failed",
        description: error.message || "Could not submit report. Please try again."
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageContainer
      title="Evidence Locker"
      subtitle="Chain of Custody & Asset Management"
    >
      <div className="space-y-6">
        {/* Tab Switcher */}
        <GlassCard className="p-1 flex gap-1 max-w-md mx-auto">
          <button
            onClick={() => setActiveTab('report')}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all",
              activeTab === 'report'
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-secondary/50"
            )}
          >
            <Upload className="w-4 h-4" />
            Upload
          </button>
          <button
            onClick={() => setActiveTab('view')}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all",
              activeTab === 'view'
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-secondary/50"
            )}
          >
            <FileText className="w-4 h-4" />
            Repository
          </button>
        </GlassCard>

        {/* Content Area */}
        <div className="min-h-[400px] pb-24">
          {activeTab === 'report' ? (
            <div className="max-w-2xl mx-auto">
              <EvidenceForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  onClick={loadEvidence}
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  <RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin")} />
                  Refresh List
                </button>
              </div>

              {isLoading && evidenceList.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">Loading evidence locker...</div>
              ) : evidenceList.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">No evidence items found. Upload one to get started.</div>
              ) : (
                <div className="flex flex-col gap-2">
                  {evidenceList.map((item) => (
                    <Link
                      key={item.id}
                      to={`/evidence/${item.id}`}
                      className="group"
                    >
                      <GlassCard className="p-2.5 flex items-center justify-between gap-3 hover:bg-secondary/40 transition-all border-border/40">
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div className="bg-primary/10 p-1.5 rounded-lg shrink-0 group-hover:bg-primary/20 transition-colors">
                            <FileText className="w-5 h-5 text-primary" />
                          </div>
                          <div className="overflow-hidden">
                            <h3 className="text-sm font-semibold truncate leading-tight group-hover:text-primary transition-colors" title={item.filename || 'Unnamed File'}>
                              {item.filename || 'Evidence File'}
                            </h3>
                            <div className="flex items-center gap-2 mt-0.5">
                              <p className="text-[11px] text-muted-foreground truncate max-w-[150px] sm:max-w-md">
                                {item.description || "No description provided"}
                              </p>
                              <span className="text-[10px] text-muted-foreground/60">•</span>
                              <span className="text-[10px] text-muted-foreground/60">
                                {new Date(item.timestamp).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="shrink-0 flex items-center gap-3 px-1">
                          <div className="hidden sm:flex flex-col items-end">
                            <span className="text-[9px] text-muted-foreground font-mono uppercase tracking-tighter">SHA256</span>
                            <span className="text-[10px] text-muted-foreground/80 font-mono">
                              {item.hash_sha256 ? item.hash_sha256.substring(0, 8) : 'N/A'}
                            </span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-muted-foreground/50 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                        </div>
                      </GlassCard>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </PageContainer>
  );
}
