import { ChevronRight, ExternalLink, Phone, Mail } from 'lucide-react';
import { CaseData, ThreatLevel, CaseStatus } from '@/types/dashboard';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';

interface CasesTableProps {
  cases: CaseData[];
  onSelectCase: (caseData: CaseData) => void;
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

export function CasesTable({ cases, onSelectCase }: CasesTableProps) {
  return (
    <div className="data-card overflow-hidden">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <h2 className="font-semibold">Recent Cases</h2>
        <span className="text-sm text-muted-foreground font-mono">{cases.length} cases</span>
      </div>
      <div className="overflow-x-auto scrollbar-cyber">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border">
              <TableHead className="font-mono text-xs text-muted-foreground">CASE #</TableHead>
              <TableHead className="font-mono text-xs text-muted-foreground">TITLE</TableHead>
              <TableHead className="font-mono text-xs text-muted-foreground">THREAT</TableHead>
              <TableHead className="font-mono text-xs text-muted-foreground">STATUS</TableHead>
              <TableHead className="font-mono text-xs text-muted-foreground">CONTACT</TableHead>
              <TableHead className="font-mono text-xs text-muted-foreground">REPORTED</TableHead>
              <TableHead className="font-mono text-xs text-muted-foreground w-10"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cases.map((caseData) => (
              <TableRow
                key={caseData.id}
                className="cursor-pointer hover:bg-secondary/50 border-border transition-colors group"
                onClick={() => onSelectCase(caseData)}
              >
                <TableCell className="font-mono text-sm text-primary">
                  {caseData.caseNumber}
                </TableCell>
                <TableCell>
                  <div className="max-w-xs">
                    <p className="font-medium truncate">{caseData.title}</p>
                    <p className="text-xs text-muted-foreground truncate">{caseData.victimName}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <span className={`threat-badge ${threatLevelStyles[caseData.threatLevel]}`}>
                    {caseData.threatLevel}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge 
                    variant="outline" 
                    className={`${statusStyles[caseData.status].className} border text-xs`}
                  >
                    {statusStyles[caseData.status].label}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    {caseData.scammerPhone && (
                      <div className="flex items-center gap-1 text-xs font-mono">
                        <Phone className="h-3 w-3" />
                        <span className="truncate max-w-[100px]">{caseData.scammerPhone}</span>
                      </div>
                    )}
                    {caseData.scammerEmail && !caseData.scammerPhone && (
                      <div className="flex items-center gap-1 text-xs font-mono">
                        <Mail className="h-3 w-3" />
                        <span className="truncate max-w-[100px]">{caseData.scammerEmail}</span>
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground font-mono">
                  {formatDistanceToNow(new Date(caseData.reportedAt), { addSuffix: true })}
                </TableCell>
                <TableCell>
                  <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
