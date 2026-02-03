import { X, Phone, Mail, MapPin, Calendar, User, Tag, Link2, AlertTriangle, CheckCircle, Flag, Upload } from 'lucide-react';
import { CaseData, ThreatLevel, CaseStatus } from '@/types/dashboard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format } from 'date-fns';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface CaseDetailModalProps {
  caseData: CaseData | null;
  open: boolean;
  onClose: () => void;
}

const threatLevelStyles: Record<ThreatLevel, string> = {
  critical: 'threat-critical',
  high: 'threat-high',
  medium: 'threat-medium',
  low: 'threat-low',
};

const statusStyles: Record<CaseStatus, { label: string; className: string }> = {
  open: { label: 'Open', className: 'bg-primary/20 text-primary border-primary/30' },
  investigating: { label: 'Investigating', className: 'bg-warning/20 text-warning border-warning/30' },
  escalated: { label: 'Escalated', className: 'bg-destructive/20 text-destructive border-destructive/30' },
  closed: { label: 'Closed', className: 'bg-success/20 text-success border-success/30' },
  false_positive: { label: 'False Positive', className: 'bg-muted text-muted-foreground border-border' },
};

const evidenceTypeIcons = {
  screenshot: '🖼️',
  document: '📄',
  log: '📋',
  forensic: '🔬',
};

export function CaseDetailModal({ caseData, open, onClose }: CaseDetailModalProps) {
  if (!caseData) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col bg-card border-border">
        <DialogHeader className="border-b border-border pb-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-mono text-primary">{caseData.caseNumber}</p>
              <DialogTitle className="text-xl mt-1">{caseData.title}</DialogTitle>
              <div className="flex items-center gap-2 mt-2">
                <span className={`threat-badge ${threatLevelStyles[caseData.threatLevel]}`}>
                  {caseData.threatLevel}
                </span>
                <Badge 
                  variant="outline" 
                  className={`${statusStyles[caseData.status].className} border text-xs`}
                >
                  {statusStyles[caseData.status].label}
                </Badge>
              </div>
            </div>
          </div>
        </DialogHeader>

        <Tabs defaultValue="details" className="flex-1 overflow-hidden flex flex-col">
          <TabsList className="grid w-full grid-cols-3 bg-secondary/50">
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="evidence">Evidence ({caseData.evidence.length})</TabsTrigger>
            <TabsTrigger value="links">Linked Cases ({caseData.linkedCases.length})</TabsTrigger>
          </TabsList>
          
          <div className="flex-1 overflow-y-auto scrollbar-cyber p-1">
            <TabsContent value="details" className="mt-4 space-y-6">
              <div>
                <h4 className="text-sm font-semibold text-muted-foreground mb-2">DESCRIPTION</h4>
                <p className="text-sm leading-relaxed">{caseData.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-muted-foreground">SCAMMER INFO</h4>
                  {caseData.scammerPhone && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-destructive" />
                      <span className="font-mono">{caseData.scammerPhone}</span>
                    </div>
                  )}
                  {caseData.scammerEmail && (
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="h-4 w-4 text-destructive" />
                      <span className="font-mono text-xs">{caseData.scammerEmail}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-muted-foreground">VICTIM INFO</h4>
                  <div className="flex items-center gap-2 text-sm">
                    <User className="h-4 w-4 text-primary" />
                    <span>{caseData.victimName}</span>
                    <span className="text-xs text-muted-foreground font-mono">({caseData.victimId})</span>
                  </div>
                  {caseData.location && (
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-primary" />
                      <span>{caseData.location.city}, {caseData.location.country}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-muted-foreground">TIMELINE</h4>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Reported:</span>
                    <span className="font-mono text-xs">{format(new Date(caseData.reportedAt), 'MMM d, yyyy HH:mm')}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Updated:</span>
                    <span className="font-mono text-xs">{format(new Date(caseData.updatedAt), 'MMM d, yyyy HH:mm')}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-muted-foreground">ASSIGNED</h4>
                  {caseData.assignedTo ? (
                    <div className="flex items-center gap-2 text-sm">
                      <User className="h-4 w-4 text-primary" />
                      <span>{caseData.assignedTo}</span>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Unassigned</p>
                  )}
                </div>
              </div>

              {caseData.tags.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground mb-2">TAGS</h4>
                  <div className="flex flex-wrap gap-2">
                    {caseData.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="font-mono text-xs">
                        <Tag className="h-3 w-3 mr-1" />
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="evidence" className="mt-4">
              {caseData.evidence.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Upload className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No evidence uploaded yet</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {caseData.evidence.map((item) => (
                    <div
                      key={item.id}
                      className="border border-border rounded-lg p-3 hover:border-primary/50 transition-colors cursor-pointer group"
                    >
                      <div className="aspect-video bg-secondary/50 rounded mb-2 flex items-center justify-center text-4xl">
                        {evidenceTypeIcons[item.type]}
                      </div>
                      <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">
                        {item.filename}
                      </p>
                      <p className="text-xs text-muted-foreground font-mono">
                        {format(new Date(item.uploadedAt), 'MMM d, HH:mm')}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="links" className="mt-4">
              {caseData.linkedCases.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Link2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No linked cases</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {caseData.linkedCases.map((linkedId) => (
                    <div
                      key={linkedId}
                      className="flex items-center justify-between p-3 border border-border rounded-lg hover:border-primary/50 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <Link2 className="h-4 w-4 text-primary" />
                        <span className="font-mono text-sm">Case #{linkedId}</span>
                      </div>
                      <Button variant="ghost" size="sm">
                        View
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </div>
        </Tabs>

        <div className="border-t border-border pt-4 flex justify-between">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" className="text-warning border-warning/30 hover:bg-warning/10">
              <Flag className="h-4 w-4 mr-2" />
              False Positive
            </Button>
            <Button variant="outline" className="text-destructive border-destructive/30 hover:bg-destructive/10">
              <AlertTriangle className="h-4 w-4 mr-2" />
              Escalate to LEA
            </Button>
            <Button className="bg-success hover:bg-success/90 text-success-foreground">
              <CheckCircle className="h-4 w-4 mr-2" />
              Close Case
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
