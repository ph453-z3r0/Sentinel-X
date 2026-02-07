import { useState, useRef } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/button";
import { IncidentType } from "@/types/threat";
import {
  Upload,
  Camera,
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
  const [description, setDescription] = useState('');
  const [indicator, setIndicator] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Default to 'other' so AI can classify it later
    onSubmit({ incidentType: 'other', description, indicator, file: selectedFile });
  };

  return (
    <GlassCard className="p-4">
      <h2 className="text-lg font-semibold mb-4">Report Incident</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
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
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
          {selectedFile && (
            <div className="mb-2 p-2 bg-primary/10 border border-primary/20 rounded-lg text-sm flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              <span className="truncate flex-1">{selectedFile.name}</span>
              <button
                type="button"
                onClick={() => setSelectedFile(null)}
                className="text-muted-foreground hover:text-destructive"
              >
                ×
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center gap-2 p-4 rounded-lg border-2 border-dashed border-border hover:border-primary/50 hover:bg-primary/5 transition-colors"
            >
              <Camera className="w-6 h-6 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Screenshot</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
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
