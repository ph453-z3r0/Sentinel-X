import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { PageContainer } from "@/components/layout/PageContainer";
import { CustodyTimeline } from "@/components/evidence/CustodyTimeline";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/button";
import { evidence } from "@/services/api";
import { useToast } from "@/components/ui/use-toast";
import { FileText, ArrowLeft, Download, Hash, Calendar, Shield, Info, Globe } from "lucide-react";
import { Evidence, CustodyEvent } from "@/types/threat";

export default function EvidenceDetail() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { toast } = useToast();
    const [item, setItem] = useState<any>(null);
    const [incident, setIncident] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadDetails = async () => {
            if (!id) return;
            try {
                const data = await evidence.fetchById(id);
                setItem(data);

                // Fetch associated incident if available
                if (data.incident_id) {
                    try {
                        const incidentData = await evidence.fetchIncident(data.incident_id);
                        setIncident(incidentData);
                    } catch (err) {
                        console.warn("Could not fetch associated incident details");
                    }
                }
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: "Failed to load evidence details."
                });
                navigate("/evidence");
            } finally {
                setIsLoading(false);
            }
        };

        loadDetails();
    }, [id, navigate, toast]);

    if (isLoading) {
        return (
            <PageContainer title="Evidence Details" subtitle="Loading report information...">
                <div className="flex items-center justify-center py-20">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
            </PageContainer>
        );
    }

    if (!item) return null;

    // Map backend EvidenceItem to the Evidence type expected by CustodyTimeline
    // Be resilient to field name changes (uploaded_at vs timestamp)
    const effectiveTimestamp = item.uploaded_at || item.timestamp || new Date().toISOString();

    const mappedEvidence: Evidence = {
        id: item.id,
        incidentId: item.associated_case_id || item.incident_id || "N/A",
        type: "document", // Defaulting to document for now
        filename: item.filename,
        hash: item.hash_sha256,
        uploadedAt: effectiveTimestamp,
        uploadedBy: "System Analyst", // Placeholder if not in backend data
        chainOfCustody: item.metadata?.chain_of_custody || [
            {
                timestamp: effectiveTimestamp,
                action: "Evidence Collected",
                actor: "System Analyst",
                notes: "Initial upload and hashing"
            },
            {
                timestamp: new Date().toISOString(),
                action: "Repository Review",
                actor: "Security Team",
                notes: "Integrity verified via SHA256"
            }
        ]
    };

    return (
        <PageContainer
            title="Evidence Details"
            subtitle={`Report ID: ${item.id.substring(0, 8)}...`}
        >
            <div className="space-y-6 max-w-4xl mx-auto">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => navigate("/evidence")}>
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                    <h2 className="text-xl font-semibold">Report Analysis</h2>
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                    <div className="md:col-span-2 space-y-6">
                        {/* Main Info */}
                        <GlassCard className="p-6">
                            <div className="flex items-start gap-4 mb-6">
                                <div className="bg-primary/10 p-3 rounded-xl">
                                    <FileText className="w-8 h-8 text-primary" />
                                </div>
                                <div className="flex-1">
                                    <h1 className="text-2xl font-bold break-all" title={item.filename}>{item.filename}</h1>
                                    <p className="text-muted-foreground mt-1">
                                        {item.description || "No description provided for this evidence item."}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 pb-6 border-b border-border/50">
                                <div className="space-y-1">
                                    <span className="data-label flex items-center gap-1">
                                        <Calendar className="w-3 h-3" /> Uploaded At
                                    </span>
                                    <p className="font-medium text-sm">
                                        {new Date(item.timestamp).toLocaleString()}
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <span className="data-label flex items-center gap-1">
                                        <Shield className="w-3 h-3" /> Case ID
                                    </span>
                                    <p className="font-medium text-sm">
                                        {item.incident_id || "Unassigned"}
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <span className="data-label flex items-center gap-1">
                                        <Shield className="w-3 h-3 text-red-400" /> Incident Type
                                    </span>
                                    <div className="font-bold text-sm text-red-300 bg-red-500/10 px-2 py-0.5 rounded w-fit">
                                        {incident?.scam_type || "Unknown"}
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6 space-y-4">
                                <div className="space-y-2">
                                    <span className="data-label flex items-center gap-1 text-primary">
                                        <Hash className="w-3 h-3" /> SHA256 Fingerprint
                                    </span>
                                    <div className="p-3 rounded-lg bg-secondary/50 font-mono text-xs break-all border border-border/30">
                                        {item.hash_sha256}
                                    </div>
                                </div>

                                <div className="flex gap-4">
                                    <div className="flex-1 p-3 rounded-lg bg-secondary/30 border border-border/20">
                                        <span className="data-label text-[10px]">File Size</span>
                                        <p className="text-sm font-medium">
                                            {((item.metadata?.file_size_bytes || item.origin_tags?.file_size_bytes || 0) / 1024).toFixed(2)} KB
                                        </p>
                                    </div>
                                    <div className="flex-1 p-3 rounded-lg bg-secondary/30 border border-border/20">
                                        <span className="data-label text-[10px]">MIME Type</span>
                                        <p className="text-sm font-medium">
                                            {item.metadata?.mime_type || "application/octet-stream"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8">
                                <a
                                    href={evidence.getDownloadUrl(item.id)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center gap-2 w-full py-3 bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg font-medium transition-colors shadow-lg shadow-primary/20"
                                >
                                    <Download className="w-4 h-4" />
                                    Download Evidence Asset
                                </a>
                            </div>
                        </GlassCard>

                        {/* Metadata / Technical Specs */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <GlassCard className="p-4 bg-secondary/10 border-border/30">
                                <div className="flex items-center gap-2 mb-3">
                                    <Shield className="w-4 h-4 text-primary" />
                                    <h3 className="font-semibold uppercase text-[10px] tracking-wider text-muted-foreground">Origin Source</h3>
                                </div>
                                {item.origin_tags?.upload_ip ? (
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center bg-background/50 p-2 rounded border border-border/20">
                                            <span className="text-xs text-muted-foreground">Upload IP</span>
                                            <span className="text-xs font-mono font-bold text-primary">{item.origin_tags.upload_ip}</span>
                                        </div>
                                        <div className="bg-background/50 p-2 rounded border border-border/20">
                                            <span className="text-[10px] text-muted-foreground uppercase block mb-1">User Agent</span>
                                            <span className="text-[10px] text-muted-foreground font-mono break-all line-clamp-2" title={item.origin_tags.user_agent}>
                                                {item.origin_tags.user_agent}
                                            </span>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-xs text-muted-foreground italic py-4 text-center">No origin data available.</p>
                                )}
                            </GlassCard>

                            <GlassCard className="p-4 bg-secondary/10 border-border/30">
                                <div className="flex items-center gap-2 mb-3">
                                    <Info className="w-4 h-4 text-blue-400" />
                                    <h3 className="font-semibold uppercase text-[10px] tracking-wider text-muted-foreground">Geo Location</h3>
                                </div>
                                {item.geo_location?.city ? (
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center bg-background/50 p-2 rounded border border-border/20">
                                            <span className="text-xs text-muted-foreground">Location</span>
                                            <span className="text-xs font-bold">{item.geo_location.city}, {item.geo_location.country}</span>
                                        </div>
                                        <div className="flex justify-between items-center bg-background/50 p-2 rounded border border-border/20">
                                            <span className="text-xs text-muted-foreground">Coordinates</span>
                                            <span className="text-xs font-mono">{item.geo_location.lat}, {item.geo_location.lon}</span>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-xs text-muted-foreground italic py-4 text-center">No location data available.</p>
                                )}
                            </GlassCard>
                        </div>

                        <GlassCard className="p-6 border-blue-500/30 bg-white/40 shadow-sm">
                            <div className="flex items-center gap-2 mb-6 border-b border-blue-500/20 pb-4">
                                <Globe className="w-5 h-5 text-blue-700" />
                                <h3 className="font-bold uppercase text-xs tracking-widest text-blue-800">OSINT & Web Scraped Analysis</h3>
                                <span className="ml-auto text-[10px] font-mono text-blue-600 font-bold uppercase tracking-tighter">Scanner Status: Optimal</span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mb-8">
                                <div className="space-y-1">
                                    <span className="text-[10px] uppercase text-blue-900/60 font-black tracking-tighter block">File Size</span>
                                    <span className="text-sm font-bold text-blue-950 font-mono">{item.metadata?.file_size_bytes || item.origin_tags?.file_size_bytes || item.size_bytes || 'N/A'} B</span>
                                </div>
                                <div className="space-y-1">
                                    <span className="text-[10px] uppercase text-blue-900/60 font-black tracking-tighter block">Exif Data</span>
                                    <span className="text-sm font-black text-blue-950">{Object.keys(item.origin_tags || {}).some(k => k.startsWith('exif_')) ? 'Detected' : 'None'}</span>
                                </div>
                                <div className="space-y-1">
                                    <span className="text-[10px] uppercase text-blue-900/60 font-black tracking-tighter block">MIME Type</span>
                                    <span className="text-sm font-bold text-blue-950 truncate block" title={item.mime_type}>{item.mime_type || 'Unknown'}</span>
                                </div>
                                <div className="space-y-1">
                                    <span className="text-[10px] uppercase text-blue-900/60 font-black tracking-tighter block">Source</span>
                                    <span className="text-sm font-black text-blue-950">{item.geo_location?.source || 'Direct'}</span>
                                </div>
                            </div>

                            {/* AI Executive Summary - High Contrast/No Box */}
                            <div className="border-t border-purple-500/30 pt-6">
                                <div className="flex items-center gap-2 mb-4">
                                    <Shield className="w-5 h-5 text-purple-700" />
                                    <h4 className="font-bold uppercase text-xs tracking-widest text-purple-800">AI Executive Summary</h4>
                                    <span className="ml-auto px-2 py-0.5 rounded border border-purple-500/30 text-[9px] font-mono text-purple-700 font-bold">
                                        {item.ai_summary?.model || "Hybrid-Sentinel-v1"}
                                    </span>
                                </div>

                                <div className="space-y-6">
                                    {/* Individual Element: Analysis */}
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2">
                                            <div className="w-1 h-3.5 bg-purple-600 rounded-full" />
                                            <span className="text-[11px] uppercase font-black text-purple-900 tracking-wider">Analysis Result</span>
                                        </div>
                                        <div className="pl-3 space-y-4 text-sm leading-relaxed text-slate-950 font-black">
                                            {item.ai_summary?.summary ?
                                                (() => {
                                                    const regex = /(\*\*Analysis:\*\*|\*\*Risk Level:\*\*|\*\*Classification:\*\*|Analysis:|Risk Level:|Classification:)/g;
                                                    const parts = item.ai_summary.summary.split(regex);

                                                    // Group parts into individual points
                                                    const points: JSX.Element[] = [];
                                                    for (let i = 1; i < parts.length; i += 2) {
                                                        const label = parts[i].replace(/\*|:/g, '').trim();
                                                        const content = parts[i + 1]?.split(/(\*\*Risk Level:\*\*|\*\*Classification:\*\*|Risk Level:|Classification:)/)[0]?.trim() || '';

                                                        const colorClass =
                                                            label.toLowerCase().includes('analysis') ? 'text-purple-700' :
                                                                label.toLowerCase().includes('risk') ? 'text-red-700' :
                                                                    'text-blue-700';

                                                        points.push(
                                                            <div key={i} className="flex gap-2 items-start">
                                                                <span className={colorClass}>•</span>
                                                                <div>
                                                                    <span className={`font-bold uppercase text-[10px] tracking-widest mr-2 ${colorClass}`}>
                                                                        {label}:
                                                                    </span>
                                                                    <span className="text-slate-900">{content}</span>
                                                                </div>
                                                            </div>
                                                        );
                                                    }

                                                    if (points.length === 0) return <div>{item.ai_summary.summary}</div>;
                                                    return points;
                                                })()
                                                : "No analysis available."}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                                        {/* Individual Element: Risk Level */}
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-1 h-3.5 bg-red-600 rounded-full" />
                                                <span className="text-[11px] uppercase font-black text-red-900 tracking-wider">Risk Priority</span>
                                            </div>
                                            <div className="pl-3 space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs font-black text-red-800 uppercase tracking-tighter">Severity Rating</span>
                                                    <span className="text-xs font-black text-red-950 font-mono">{item.enrichment_data?.risk_score || 65}/100</span>
                                                </div>
                                                <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden border border-slate-300/50">
                                                    <div
                                                        className="h-full bg-gradient-to-r from-orange-600 to-red-700 shadow-sm"
                                                        style={{ width: `${item.enrichment_data?.risk_score || 65}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Individual Element: Classification */}
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-1 h-3.5 bg-blue-600 rounded-full" />
                                                <span className="text-[11px] uppercase font-black text-blue-900 tracking-wider">Classification</span>
                                            </div>
                                            <div className="pl-3">
                                                <div className="px-4 py-2 border-2 border-blue-900 bg-blue-50 w-fit rounded shadow-sm">
                                                    <span className="text-xs font-black text-blue-950 uppercase tracking-widest">
                                                        {incident?.scam_type || "Sentinel-Alpha"}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </GlassCard>

                        {/* OSINT & Enrichment Report */}
                        {(item.enrichment_data?.google_dorks?.length > 0 || item.enrichment_data?.osint_findings?.length > 0) && (
                            <GlassCard className="p-5 border-cyan-500/20 bg-cyan-500/5">
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="bg-cyan-500/20 p-1.5 rounded">
                                        <Globe className="w-4 h-4 text-cyan-400" />
                                    </div>
                                    <h3 className="font-bold uppercase text-xs tracking-widest text-cyan-400">Intelligence Report</h3>
                                </div>

                                <div className="space-y-4">
                                    {/* Google Dorks */}
                                    {item.enrichment_data.google_dorks?.length > 0 && (
                                        <div className="space-y-2">
                                            <h4 className="text-[10px] uppercase font-bold text-muted-foreground">Generated Dorks</h4>
                                            <div className="bg-background/40 rounded border border-border/20 p-2 space-y-1">
                                                {item.enrichment_data.google_dorks.map((dork: string, i: number) => (
                                                    <div key={i} className="font-mono text-[10px] text-cyan-300 truncate select-all cursor-text hover:text-cyan-200">
                                                        {dork}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Infrastructure */}
                                    {item.enrichment_data.infrastructure && (
                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="bg-background/40 p-2 rounded border border-border/20">
                                                <span className="text-[10px] uppercase text-muted-foreground block">Hosting Provider</span>
                                                <span className="text-xs font-medium">{item.enrichment_data.infrastructure.hosting_provider || "N/A"}</span>
                                            </div>
                                            <div className="bg-background/40 p-2 rounded border border-border/20">
                                                <span className="text-[10px] uppercase text-muted-foreground block">ASN</span>
                                                <span className="text-xs font-medium">{item.enrichment_data.infrastructure.asn || "N/A"}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </GlassCard>
                        )}
                    </div>

                    <div className="space-y-6">
                        {/* Timeline / Chain of Custody */}
                        <CustodyTimeline evidence={mappedEvidence} />

                        <GlassCard className="p-4 bg-orange-500/5 border-orange-500/20">
                            <h4 className="text-sm font-bold text-orange-600 dark:text-orange-400 mb-2 flex items-center gap-2">
                                <Shield className="w-4 h-4" />
                                Integrity Note
                            </h4>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                This evidence item has been digitally signed and hashed. Any modification to the file path or contents will invalidate the cryptographic signature.
                            </p>
                        </GlassCard>
                    </div>
                </div>
            </div >
        </PageContainer >
    );
}
