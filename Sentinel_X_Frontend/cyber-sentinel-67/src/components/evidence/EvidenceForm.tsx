import { useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/button";
import { IncidentType } from "@/types/threat";
import { 
  Upload, 
  Camera, 
  Link, 
  Phone,
  FileText,
  ChevronDown,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";

interface EvidenceFormProps {
  onSubmit: (data: any) => void;
  isSubmitting?: boolean;
}

const incidentTypes: { value: IncidentType; label: string }[] = [
  { value: 'phishing', label: 'Phishing' },
  { value: 'malware', label: 'Malware' },
  { value: 'ransomware', label: 'Ransomware' },
  { value: 'ddos', label: 'DDoS Attack' },
  { value: 'data_breach', label: 'Data Breach' },
  { value: 'fraud', label: 'Fraud' },
  { value: 'other', label: 'Other' },
];

export function EvidenceForm({ onSubmit, isSubmitting = false }: EvidenceFormProps) {
  const [incidentType, setIncidentType] = useState<IncidentType>('phishing');
  const [description, setDescription] = useState('');
  const [indicator, setIndicator] = useState('');
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ incidentType, description, indicator });
  };

  return (
    <GlassCard className="p-4">
      <h2 className="text-lg font-semibold mb-4">Report Incident</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Incident Type */}
        <div>
          <label className="data-label block mb-2">Incident Type</label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowTypeDropdown(!showTypeDropdown)}
              className="w-full flex items-center justify-between px-4 py-3 bg-secondary border border-border rounded-lg text-left"
            >
              <span>{incidentTypes.find(t => t.value === incidentType)?.label}</span>
              <ChevronDown className={cn(
                "w-4 h-4 transition-transform",
                showTypeDropdown && "rotate-180"
              )} />
            </button>
            
            {showTypeDropdown && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-lg shadow-lg z-10 overflow-hidden">
                {incidentTypes.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => {
                      setIncidentType(type.value);
                      setShowTypeDropdown(false);
                    }}
                    className={cn(
                      "w-full px-4 py-2 text-left hover:bg-secondary transition-colors",
                      incidentType === type.value && "bg-primary/10 text-primary"
                    )}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="data-label block mb-2">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the incident in detail..."
            rows={4}
            className="w-full px-4 py-3 bg-secondary border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary resize-none"
          />
        </div>

        {/* Indicator */}
        <div>
          <label className="data-label block mb-2">Indicator (IP, URL, Hash, etc.)</label>
          <input
            type="text"
            value={indicator}
            onChange={(e) => setIndicator(e.target.value)}
            placeholder="e.g., 192.168.1.1 or malicious-domain.com"
            className="w-full px-4 py-3 bg-secondary border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary font-mono text-sm"
          />
        </div>

        {/* Evidence Upload */}
        <div>
          <label className="data-label block mb-2">Attach Evidence</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className="flex flex-col items-center gap-2 p-4 rounded-lg border-2 border-dashed border-border hover:border-primary/50 hover:bg-primary/5 transition-colors"
            >
              <Camera className="w-6 h-6 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Screenshot</span>
            </button>
            <button
              type="button"
              className="flex flex-col items-center gap-2 p-4 rounded-lg border-2 border-dashed border-border hover:border-primary/50 hover:bg-primary/5 transition-colors"
            >
              <Link className="w-6 h-6 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">URL</span>
            </button>
            <button
              type="button"
              className="flex flex-col items-center gap-2 p-4 rounded-lg border-2 border-dashed border-border hover:border-primary/50 hover:bg-primary/5 transition-colors"
            >
              <Phone className="w-6 h-6 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Call Data</span>
            </button>
            <button
              type="button"
              className="flex flex-col items-center gap-2 p-4 rounded-lg border-2 border-dashed border-border hover:border-primary/50 hover:bg-primary/5 transition-colors"
            >
              <FileText className="w-6 h-6 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Document</span>
            </button>
          </div>
        </div>

        <Button 
          type="submit" 
          className="w-full h-12 text-base font-semibold glow-primary"
          disabled={isSubmitting || !description.trim()}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Upload className="w-5 h-5 mr-2" />
              Submit Report
            </>
          )}
        </Button>
      </form>
    </GlassCard>
  );
}
