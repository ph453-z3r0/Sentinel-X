"""
SENTINEL X - Terminal User Interface
Interactive TUI for accessing all forensic intelligence functions
"""
import asyncio
import httpx
import json
import base64
from datetime import datetime
from pathlib import Path
from typing import Optional, Dict, Any

from rich.console import Console
from rich.panel import Panel
from rich.table import Table
from rich.prompt import Prompt, Confirm
from rich.layout import Layout
from rich.live import Live
from rich.text import Text
from rich.markdown import Markdown
from rich import box
from rich.progress import Progress, SpinnerColumn, TextColumn


class SentinelTUI:
    """SENTINEL X Terminal User Interface"""
    
    def __init__(self, api_url: str = "http://localhost:8000"):
        self.console = Console()
        self.api_url = api_url
        self.client = httpx.AsyncClient(timeout=30.0)
    
    def display_banner(self):
        """Display SENTINEL X banner"""
        banner = """
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   ███████╗███████╗███╗   ██╗████████╗██╗███╗   ██╗███████╗██╗ ║
║   ██╔════╝██╔════╝████╗  ██║╚══██╔══╝██║████╗  ██║██╔════╝██║ ║
║   ███████╗█████╗  ██╔██╗ ██║   ██║   ██║██╔██╗ ██║█████╗  ██║ ║
║   ╚════██║██╔══╝  ██║╚██╗██║   ██║   ██║██║╚██╗██║██╔══╝  ██║ ║
║   ███████║███████╗██║ ╚████║   ██║   ██║██║ ╚████║███████╗███████╗
║   ╚══════╝╚══════╝╚═╝  ╚═══╝   ╚═╝   ╚═╝╚═╝  ╚═══╝╚══════╝╚══════╝
║                                                               ║
║              Advanced Forensic Intelligence Platform          ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
        """
        self.console.print(banner, style="bold cyan")
    
    def display_menu(self):
        """Display main menu"""
        menu = Table(show_header=False, box=box.ROUNDED, border_style="cyan")
        menu.add_column("Option", style="bold yellow", width=8)
        menu.add_column("Description", style="white")
        
        menu.add_row("1", "📊 System Status & Health Check")
        menu.add_row("2", "🔍 Submit Evidence for Analysis (Legacy)")
        menu.add_row("3", "📄 View Case Report")
        menu.add_row("4", "🔗 Intelligence Correlation")
        menu.add_row("5", "📋 List Recent Cases")
        menu.add_row("6", "⚙️  API Documentation")
        menu.add_row("7", "🚨 Report Fraud Incident (New)")
        menu.add_row("8", "🔐 Upload Forensic Evidence (New)")
        menu.add_row("0", "🚪 Exit")
        
        self.console.print("\n")
        self.console.print(Panel(menu, title="[bold cyan]Main Menu[/bold cyan]", border_style="cyan"))
    
    async def check_system_status(self):
        """Check and display system status"""
        self.console.print("\n[bold cyan]Checking System Status...[/bold cyan]\n")
        
        try:
            # Check root endpoint
            response = await self.client.get(f"{self.api_url}/")
            root_data = response.json()
            
            # Check health
            health_response = await self.client.get(f"{self.api_url}/health")
            health_data = health_response.json()
            
            # Create status table
            status_table = Table(title="System Status", box=box.DOUBLE_EDGE, border_style="green")
            status_table.add_column("Component", style="cyan", width=20)
            status_table.add_column("Status", width=15)
            status_table.add_column("Details", style="dim")
            
            # API Status
            status_table.add_row(
                "API Server",
                "[green]✓ Online[/green]",
                f"v{root_data.get('version', 'unknown')}"
            )
            
            # Database statuses
            databases = health_data.get('databases', {})
            for db_name, db_status in databases.items():
                status_str = "[green]✓ Connected[/green]" if db_status else "[yellow]⚠ Offline[/yellow]"
                status_table.add_row(
                    db_name.upper(),
                    status_str,
                    "Graceful degradation" if not db_status else "Operational"
                )
            
            self.console.print(status_table)
            
            # Service info
            info_panel = Panel(
                f"[bold]Service:[/bold] {root_data.get('service', 'Unknown')}\n"
                f"[bold]Description:[/bold] {root_data.get('description', 'N/A')}\n"
                f"[bold]Status:[/bold] [green]{root_data.get('status', 'unknown')}[/green]\n"
                f"[bold]Documentation:[/bold] {self.api_url}{root_data.get('documentation', '/docs')}",
                title="[bold green]Service Information[/bold green]",
                border_style="green"
            )
            self.console.print("\n", info_panel)
            
        except Exception as e:
            self.console.print(f"[bold red]Error:[/bold red] {str(e)}")
    
    async def submit_evidence(self):
        """Submit evidence for analysis"""
        self.console.print("\n[bold cyan]Evidence Submission[/bold cyan]\n")
        
        # Gather evidence details
        case_id = Prompt.ask("[yellow]Case ID[/yellow]", default=f"CASE-{datetime.now().strftime('%Y%m%d-%H%M%S')}")
        
        evidence_types = ["file", "network", "memory", "disk", "log", "malware", "other"]
        self.console.print("\n[dim]Evidence Types: " + ", ".join(evidence_types) + "[/dim]")
        evidence_type = Prompt.ask("[yellow]Evidence Type[/yellow]", default="file")
        
        name = Prompt.ask("[yellow]Evidence Name[/yellow]")
        description = Prompt.ask("[yellow]Description[/yellow]", default="")
        
        # File handling
        file_content = None
        use_file = Confirm.ask("[yellow]Upload file content?[/yellow]", default=False)
        
        if use_file:
            file_path = Prompt.ask("[yellow]File path[/yellow]")
            try:
                with open(file_path, 'rb') as f:
                    file_bytes = f.read()
                    file_content = base64.b64encode(file_bytes).decode()
                self.console.print(f"[green]✓[/green] File loaded: {len(file_bytes)} bytes")
            except Exception as e:
                self.console.print(f"[red]Error loading file:[/red] {str(e)}")
                return
        
        # Metadata
        metadata = {}
        add_metadata = Confirm.ask("[yellow]Add metadata?[/yellow]", default=False)
        if add_metadata:
            while True:
                key = Prompt.ask("[yellow]Metadata key[/yellow] (or 'done')")
                if key.lower() == 'done':
                    break
                value = Prompt.ask(f"[yellow]Value for '{key}'[/yellow]")
                metadata[key] = value
        
        # Prepare submission
        evidence_data = {
            "case_id": case_id,
            "evidence_type": evidence_type,
            "name": name,
            "description": description,
            "metadata": metadata
        }
        
        if file_content:
            evidence_data["file_content"] = file_content
        
        # Submit
        self.console.print("\n[bold cyan]Submitting evidence for analysis...[/bold cyan]\n")
        
        try:
            with Progress(
                SpinnerColumn(),
                TextColumn("[progress.description]{task.description}"),
                console=self.console
            ) as progress:
                task = progress.add_task("Analyzing...", total=None)
                
                response = await self.client.post(
                    f"{self.api_url}/api/v1/intelligence/analyze",
                    json=evidence_data
                )
                
                progress.update(task, completed=True)
            
            if response.status_code == 201:
                result = response.json()
                self.display_analysis_result(result)
            else:
                self.console.print(f"[red]Error:[/red] {response.status_code} - {response.text}")
                
        except Exception as e:
            self.console.print(f"[bold red]Error:[/bold red] {str(e)}")
    
    def display_analysis_result(self, result: Dict[str, Any]):
        """Display evidence analysis results"""
        # Threat score with color coding
        threat_score = result.get('threat_score', 0)
        classification = result.get('classification', 'UNKNOWN')
        
        if threat_score >= 0.8:
            score_color = "red"
        elif threat_score >= 0.6:
            score_color = "orange1"
        elif threat_score >= 0.4:
            score_color = "yellow"
        else:
            score_color = "green"
        
        # Main results panel
        results_text = f"""
[bold]Evidence ID:[/bold] {result.get('evidence_id', 'N/A')}
[bold]Threat Score:[/bold] [{score_color}]{threat_score:.2f}[/{score_color}]
[bold]Classification:[/bold] [{score_color}]{classification}[/{score_color}]
[bold]Analysis Time:[/bold] {result.get('analyzed_at', 'N/A')}
        """
        
        self.console.print(Panel(
            results_text.strip(),
            title="[bold green]Analysis Results[/bold green]",
            border_style="green"
        ))
        
        # Indicators
        indicators = result.get('indicators', [])
        if indicators:
            indicator_table = Table(title="Indicators of Compromise", box=box.SIMPLE)
            indicator_table.add_column("#", style="dim", width=4)
            indicator_table.add_column("Indicator", style="cyan")
            
            for idx, indicator in enumerate(indicators, 1):
                indicator_table.add_row(str(idx), indicator)
            
            self.console.print("\n", indicator_table)
        
        # OSINT Data
        osint_data = result.get('osint_data', {})
        if osint_data:
            osint_text = "\n".join([f"[bold]{k}:[/bold] {v}" for k, v in osint_data.items()])
            self.console.print("\n", Panel(
                osint_text,
                title="[bold cyan]OSINT Intelligence[/bold cyan]",
                border_style="cyan"
            ))
        
        # Recommendations
        recommendations = result.get('recommendations', [])
        if recommendations:
            rec_text = "\n".join([f"• {rec}" for rec in recommendations])
            self.console.print("\n", Panel(
                rec_text,
                title="[bold yellow]Security Recommendations[/bold yellow]",
                border_style="yellow"
            ))
    
    async def view_case_report(self):
        """View case report"""
        self.console.print("\n[bold cyan]Case Report Viewer[/bold cyan]\n")
        
        case_id = Prompt.ask("[yellow]Enter Case ID[/yellow]")
        
        try:
            self.console.print(f"\n[dim]Fetching report for case: {case_id}...[/dim]\n")
            
            response = await self.client.get(
                f"{self.api_url}/api/v1/intelligence/report/{case_id}"
            )
            
            if response.status_code == 200:
                report = response.json()
                
                # Report header
                header = f"""
[bold]Case ID:[/bold] {report.get('case_id', 'N/A')}
[bold]Evidence Count:[/bold] {report.get('evidence_count', 0)}
[bold]Generated:[/bold] {report.get('generated_at', 'N/A')}
                """
                
                self.console.print(Panel(
                    header.strip(),
                    title="[bold green]Case Report[/bold green]",
                    border_style="green"
                ))
                
                # Evidence list
                evidence_list = report.get('evidence', [])
                if evidence_list:
                    evidence_table = Table(title="Evidence Items", box=box.ROUNDED)
                    evidence_table.add_column("Name", style="cyan")
                    evidence_table.add_column("Type", style="yellow")
                    evidence_table.add_column("Hash (SHA-256)", style="dim")
                    evidence_table.add_column("Status", style="green")
                    
                    for evidence in evidence_list:
                        evidence_table.add_row(
                            evidence.get('name', 'N/A'),
                            evidence.get('evidence_type', 'N/A'),
                            evidence.get('hash_sha256', 'N/A')[:16] + "...",
                            evidence.get('status', 'N/A')
                        )
                    
                    self.console.print("\n", evidence_table)
                
            elif response.status_code == 404:
                self.console.print(f"[yellow]No report found for case: {case_id}[/yellow]")
            else:
                self.console.print(f"[red]Error:[/red] {response.status_code} - {response.text}")
                
        except Exception as e:
            self.console.print(f"[bold red]Error:[/bold red] {str(e)}")
    
    async def intelligence_correlation(self):
        """Perform intelligence correlation"""
        self.console.print("\n[bold cyan]Intelligence Correlation[/bold cyan]\n")
        
        hash_value = Prompt.ask("[yellow]Enter hash or indicator[/yellow]")
        case_ids_input = Prompt.ask("[yellow]Case IDs (comma-separated)[/yellow]", default="")
        
        case_ids = [cid.strip() for cid in case_ids_input.split(',')] if case_ids_input else []
        
        correlation_data = {
            "hash": hash_value,
            "case_ids": case_ids
        }
        
        try:
            self.console.print("\n[dim]Correlating intelligence...[/dim]\n")
            
            response = await self.client.post(
                f"{self.api_url}/api/v1/intelligence/correlate",
                json=correlation_data
            )
            
            if response.status_code == 200:
                result = response.json()
                correlations = result.get('correlations', [])
                
                if correlations:
                    corr_table = Table(title="Correlation Results", box=box.DOUBLE_EDGE, border_style="cyan")
                    corr_table.add_column("Type", style="yellow")
                    corr_table.add_column("Confidence", style="green")
                    corr_table.add_column("Related Cases", style="cyan")
                    
                    for corr in correlations:
                        corr_table.add_row(
                            corr.get('type', 'N/A'),
                            f"{corr.get('confidence', 0):.2%}",
                            ", ".join(corr.get('related_cases', []))
                        )
                    
                    self.console.print(corr_table)
                else:
                    self.console.print("[yellow]No correlations found[/yellow]")
            else:
                self.console.print(f"[red]Error:[/red] {response.status_code} - {response.text}")
                
        except Exception as e:
            self.console.print(f"[bold red]Error:[/bold red] {str(e)}")
            
    async def report_fraud_incident(self):
        """Report a new fraud incident"""
        self.console.print("\n[bold red]🚨 REPORT FRAUD INCIDENT[/bold red]\n")
        
        # Scam Types
        scam_types = [
            "UPI Phishing", "KYC Fraud", "Job Scam", 
            "Investment Scam", "Sextortion", "Customer Care Fraud", "Other"
        ]
        
        scam_table = Table(title="Scam Types", box=box.SIMPLE)
        scam_table.add_column("#", style="dim")
        scam_table.add_column("Type", style="cyan")
        for idx, st in enumerate(scam_types, 1):
            scam_table.add_row(str(idx), st)
        self.console.print(scam_table)
        
        type_idx = Prompt.ask("[yellow]Select Scam Type[/yellow]", choices=[str(i) for i in range(1, len(scam_types)+1)])
        scam_type = scam_types[int(type_idx)-1]
        
        description = Prompt.ask("[yellow]Description of Incident[/yellow]")
        
        # Evidence Details
        self.console.print("\n[dim]Enter details (comma separated for multiple)[/dim]")
        urls_input = Prompt.ask("[yellow]Suspicious URLs[/yellow]", default="")
        urls = [u.strip() for u in urls_input.split(',')] if urls_input else []
        
        phones_input = Prompt.ask("[yellow]Suspicious Phone Numbers[/yellow]", default="")
        phones = [p.strip() for p in phones_input.split(',')] if phones_input else []
        
        text_input = Prompt.ask("[yellow]Text Message/Content[/yellow]", default="")
        text_evidence = [text_input] if text_input else []
        
        payload = {
            "scam_type": scam_type,
            "description": description,
            "text_evidence": text_evidence,
            "urls": urls,
            "phone_numbers": phones,
            "device_metadata": {"source": "TUI_CONSOLE"}
        }
        
        try:
            with Progress(SpinnerColumn(), TextColumn("[progress.description]{task.description}"), console=self.console) as progress:
                task = progress.add_task("Submitting Report...", total=None)
                response = await self.client.post(f"{self.api_url}/api/v1/report", json=payload)
                progress.update(task, completed=True)
                
            if response.status_code == 200:
                data = response.json()
                
                # Display Result
                result_panel = f"""
[bold]Incident ID:[/bold] {data.get('id')}
[bold]Risk Score:[/bold] {data.get('risk_score')}
[bold]Severity:[/bold] {data.get('severity')}
[bold]Status:[/bold] {data.get('status')}
                """
                
                color = "green"
                if data.get('severity') == "High": color = "red"
                elif data.get('severity') == "Medium": color = "yellow"
                
                self.console.print(Panel(result_panel.strip(), title=f"[bold {color}]Report Created Successfully[/bold {color}]", border_style=color))
                self.console.print(f"\n[dim]Use this Incident ID to upload evidence files.[/dim]")
                
            else:
                self.console.print(f"[red]Failed to create report: {response.text}[/red]")
                
        except Exception as e:
            self.console.print(f"[red]Error: {e}[/red]")

    async def upload_forensic_evidence(self):
        """Upload evidence file"""
        self.console.print("\n[bold cyan]🔐 UPLOAD FORENSIC EVIDENCE[/bold cyan]\n")
        
        incident_id = Prompt.ask("[yellow]Incident ID[/yellow]")
        file_path = Prompt.ask("[yellow]path/to/evidence.file[/yellow]")
        description = Prompt.ask("[yellow]Description[/yellow]", default="Evidence file")
        
        path = Path(file_path)
        if not path.exists():
            self.console.print(f"[red]File not found: {file_path}[/red]")
            return
            
        try:
            with open(path, "rb") as f:
                files = {'file': (path.name, f, 'application/octet-stream')}
                data = {'incident_id': incident_id, 'description': description}
                
                with Progress(SpinnerColumn(), TextColumn("[progress.description]{task.description}"), console=self.console) as progress:
                    task = progress.add_task("Uploading & Hashing...", total=None)
                    response = await self.client.post(f"{self.api_url}/api/v1/upload-evidence", data=data, files=files)
                    progress.update(task, completed=True)
            
            if response.status_code == 200:
                data = response.json()
                
                # Display Forensic Details
                forensic_text = f"""
[bold]Evidence ID:[/bold] {data.get('id')}
[bold]SHA-256 Hash:[/bold] {data.get('hash_sha256')}
[bold]Fingerprint:[/bold] {data.get('fingerprint')[:64]}...
[bold]Status:[/bold] {data.get('status')}
                """
                
                self.console.print(Panel(forensic_text.strip(), title="[bold green]Evidence Secured & Hashed[/bold green]", border_style="green"))
            else:
                self.console.print(f"[red]Upload failed: {response.text}[/red]")
                
        except Exception as e:
            self.console.print(f"[red]Error: {e}[/red]")

    async def list_recent_cases(self):
        """List live fraud cases"""
        self.console.print("\n[bold cyan]List Recent Cases (Real-time DB)[/bold cyan]\n")
        
        try:
            with Progress(SpinnerColumn(), TextColumn("[progress.description]{task.description}"), console=self.console) as progress:
                task = progress.add_task("Fetching from MongoDB...", total=None)
                response = await self.client.get(f"{self.api_url}/api/v1/cases")
                progress.update(task, completed=True)
            
            if response.status_code == 200:
                cases = response.json()
                if not cases:
                    self.console.print("[yellow]No cases found in database.[/yellow]")
                    return
                
                table = Table(title=f"Total Cases: {len(cases)}", box=box.ROUNDED)
                table.add_column("ID", style="cyan", max_width=12, overflow="ellipsis")
                table.add_column("Type", style="white")
                table.add_column("Status", style="green")
                table.add_column("Score", style="magenta")
                table.add_column("Severity", style="red")
                table.add_column("Date", style="dim")
                
                for c in cases:
                    table.add_row(
                        c.get("id"),
                        c.get("scam_type"),
                        c.get("status"),
                        str(c.get("risk_score")),
                        c.get("severity"),
                        c.get("occurred_at")
                    )
                self.console.print(table)
            else:
                self.console.print(f"[red]Error fetching cases: {response.status_code}[/red]")
        except Exception as e:
            self.console.print(f"[bold red]Connection Error:[/bold red] {e}")
    
    def show_api_docs(self):
        """Show API documentation info"""
        self.console.print("\n[bold cyan]API Documentation[/bold cyan]\n")
        
        docs_info = f"""
[bold]Interactive API Documentation:[/bold]

• Swagger UI: [link={self.api_url}/docs]{self.api_url}/docs[/link]
• ReDoc: [link={self.api_url}/redoc]{self.api_url}/redoc[/link]

[bold]Available Endpoints:[/bold]

• GET  /                                    - Service information
• GET  /health                              - Health check
• GET  /api/v1/intelligence/health          - Intelligence service health
• POST /api/v1/intelligence/analyze         - Submit evidence for analysis
• GET  /api/v1/intelligence/report/{{case_id}} - Get case report
• POST /api/v1/intelligence/correlate       - Correlate intelligence

[dim]Open the URLs above in your browser for interactive documentation.[/dim]
        """
        
        self.console.print(Panel(
            docs_info.strip(),
            title="[bold green]API Documentation[/bold green]",
            border_style="green"
        ))
    
    async def run(self):
        """Main TUI loop"""
        self.display_banner()
        
        # Check if API is available
        try:
            await self.client.get(f"{self.api_url}/health")
        except Exception as e:
            self.console.print(f"\n[bold red]Error:[/bold red] Cannot connect to API at {self.api_url}")
            self.console.print(f"[dim]Make sure the server is running: ./venv/bin/python main.py[/dim]\n")
            return
        
        while True:
            self.display_menu()
            
            choice = Prompt.ask("\n[bold yellow]Select option[/bold yellow]", default="0")
            
            if choice == "1":
                await self.check_system_status()
            elif choice == "2":
                await self.submit_evidence()
            elif choice == "3":
                await self.view_case_report()
            elif choice == "4":
                await self.intelligence_correlation()
            elif choice == "5":
                await self.list_recent_cases()
            elif choice == "6":
                self.show_api_docs()
            elif choice == "7":
                await self.report_fraud_incident()
            elif choice == "8":
                await self.upload_forensic_evidence()
            elif choice == "0":
                self.console.print("\n[bold cyan]Exiting SENTINEL X TUI...[/bold cyan]\n")
                await self.client.aclose()
                break
            else:
                self.console.print("[red]Invalid option. Please try again.[/red]")
            
            if choice != "0":
                Prompt.ask("\n[dim]Press Enter to continue[/dim]")
                self.console.clear()
                self.display_banner()


async def main():
    """Entry point"""
    tui = SentinelTUI()
    await tui.run()


if __name__ == "__main__":
    asyncio.run(main())
