import { useState } from 'react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Settings, 
  Bell, 
  Shield, 
  Database, 
  Key, 
  Globe,
  Mail,
  Save,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';

const SettingsPage = () => {
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    criticalOnly: false,
    dailyDigest: true,
    caseUpdates: true,
  });

  const [security, setSecurity] = useState({
    twoFactor: true,
    sessionTimeout: '30',
    ipWhitelist: false,
  });

  const handleSave = () => {
    toast.success('Settings saved successfully');
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background cyber-grid">
        <DashboardSidebar />
        
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm px-6 flex items-center gap-4">
            <SidebarTrigger />
            <Settings className="h-5 w-5 text-primary" />
            <div>
              <h1 className="text-lg font-bold">Settings</h1>
              <p className="text-xs text-muted-foreground">Manage your preferences and configuration</p>
            </div>
            <div className="flex-1" />
            <Button onClick={handleSave}>
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
          </header>

          <main className="flex-1 p-6 overflow-auto scrollbar-cyber">
            <div className="max-w-[1000px] mx-auto">
              <Tabs defaultValue="general" className="space-y-6">
                <TabsList className="bg-card border border-border">
                  <TabsTrigger value="general">General</TabsTrigger>
                  <TabsTrigger value="notifications">Notifications</TabsTrigger>
                  <TabsTrigger value="security">Security</TabsTrigger>
                  <TabsTrigger value="integrations">Integrations</TabsTrigger>
                  <TabsTrigger value="api">API Keys</TabsTrigger>
                </TabsList>

                <TabsContent value="general" className="space-y-6">
                  <div className="data-card p-6 space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold mb-4">General Settings</h3>
                      <div className="grid gap-4">
                        <div className="grid gap-2">
                          <Label htmlFor="org-name">Organization Name</Label>
                          <Input id="org-name" defaultValue="Fraud Intelligence Unit" className="max-w-md" />
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="timezone">Timezone</Label>
                          <Select defaultValue="utc">
                            <SelectTrigger className="max-w-md">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="utc">UTC (Coordinated Universal Time)</SelectItem>
                              <SelectItem value="est">EST (Eastern Standard Time)</SelectItem>
                              <SelectItem value="pst">PST (Pacific Standard Time)</SelectItem>
                              <SelectItem value="gmt">GMT (Greenwich Mean Time)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid gap-2">
                          <Label htmlFor="language">Language</Label>
                          <Select defaultValue="en">
                            <SelectTrigger className="max-w-md">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="en">English</SelectItem>
                              <SelectItem value="es">Spanish</SelectItem>
                              <SelectItem value="fr">French</SelectItem>
                              <SelectItem value="de">German</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="notifications" className="space-y-6">
                  <div className="data-card p-6 space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <Bell className="h-5 w-5 text-primary" />
                        Notification Preferences
                      </h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between py-3 border-b border-border">
                          <div>
                            <p className="font-medium">Email Alerts</p>
                            <p className="text-sm text-muted-foreground">Receive email notifications for important events</p>
                          </div>
                          <Switch 
                            checked={notifications.emailAlerts}
                            onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, emailAlerts: checked }))}
                          />
                        </div>
                        <div className="flex items-center justify-between py-3 border-b border-border">
                          <div>
                            <p className="font-medium">Critical Alerts Only</p>
                            <p className="text-sm text-muted-foreground">Only notify for critical-level threats</p>
                          </div>
                          <Switch 
                            checked={notifications.criticalOnly}
                            onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, criticalOnly: checked }))}
                          />
                        </div>
                        <div className="flex items-center justify-between py-3 border-b border-border">
                          <div>
                            <p className="font-medium">Daily Digest</p>
                            <p className="text-sm text-muted-foreground">Receive a daily summary of activities</p>
                          </div>
                          <Switch 
                            checked={notifications.dailyDigest}
                            onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, dailyDigest: checked }))}
                          />
                        </div>
                        <div className="flex items-center justify-between py-3">
                          <div>
                            <p className="font-medium">Case Updates</p>
                            <p className="text-sm text-muted-foreground">Get notified when cases are updated</p>
                          </div>
                          <Switch 
                            checked={notifications.caseUpdates}
                            onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, caseUpdates: checked }))}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="security" className="space-y-6">
                  <div className="data-card p-6 space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <Shield className="h-5 w-5 text-primary" />
                        Security Settings
                      </h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between py-3 border-b border-border">
                          <div>
                            <p className="font-medium">Two-Factor Authentication</p>
                            <p className="text-sm text-muted-foreground">Require 2FA for all user logins</p>
                          </div>
                          <Switch 
                            checked={security.twoFactor}
                            onCheckedChange={(checked) => setSecurity(prev => ({ ...prev, twoFactor: checked }))}
                          />
                        </div>
                        <div className="py-3 border-b border-border">
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <p className="font-medium">Session Timeout</p>
                              <p className="text-sm text-muted-foreground">Automatically log out after inactivity</p>
                            </div>
                          </div>
                          <Select 
                            value={security.sessionTimeout}
                            onValueChange={(value) => setSecurity(prev => ({ ...prev, sessionTimeout: value }))}
                          >
                            <SelectTrigger className="max-w-[200px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="15">15 minutes</SelectItem>
                              <SelectItem value="30">30 minutes</SelectItem>
                              <SelectItem value="60">1 hour</SelectItem>
                              <SelectItem value="120">2 hours</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex items-center justify-between py-3">
                          <div>
                            <p className="font-medium">IP Whitelist</p>
                            <p className="text-sm text-muted-foreground">Restrict access to specific IP addresses</p>
                          </div>
                          <Switch 
                            checked={security.ipWhitelist}
                            onCheckedChange={(checked) => setSecurity(prev => ({ ...prev, ipWhitelist: checked }))}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="integrations" className="space-y-6">
                  <div className="data-card p-6 space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <Globe className="h-5 w-5 text-primary" />
                        External Integrations
                      </h3>
                      <div className="space-y-4">
                        <div className="p-4 rounded-lg border border-border flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <Database className="h-8 w-8 text-success" />
                            <div>
                              <p className="font-medium">MongoDB Atlas</p>
                              <p className="text-sm text-muted-foreground">Connected · Last sync 5 min ago</p>
                            </div>
                          </div>
                          <Button variant="outline" size="sm">
                            <RefreshCw className="h-4 w-4 mr-2" />
                            Sync
                          </Button>
                        </div>
                        <div className="p-4 rounded-lg border border-border flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <Mail className="h-8 w-8 text-primary" />
                            <div>
                              <p className="font-medium">SendGrid</p>
                              <p className="text-sm text-muted-foreground">Connected · Email notifications enabled</p>
                            </div>
                          </div>
                          <Button variant="outline" size="sm">Configure</Button>
                        </div>
                        <div className="p-4 rounded-lg border border-dashed border-border flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <Shield className="h-8 w-8 text-muted-foreground" />
                            <div>
                              <p className="font-medium text-muted-foreground">LEA Portal</p>
                              <p className="text-sm text-muted-foreground">Not connected</p>
                            </div>
                          </div>
                          <Button variant="outline" size="sm">Connect</Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="api" className="space-y-6">
                  <div className="data-card p-6 space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <Key className="h-5 w-5 text-primary" />
                        API Keys
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Manage API keys for external integrations and automation.
                      </p>
                      <div className="space-y-4">
                        <div className="p-4 rounded-lg border border-border">
                          <div className="flex items-center justify-between mb-2">
                            <p className="font-medium">Production API Key</p>
                            <Button variant="ghost" size="sm">Regenerate</Button>
                          </div>
                          <code className="text-xs bg-secondary px-3 py-2 rounded block font-mono text-muted-foreground">
                            frd_live_••••••••••••••••••••••••
                          </code>
                          <p className="text-xs text-muted-foreground mt-2">Created: Jan 1, 2024 · Last used: 5 min ago</p>
                        </div>
                        <div className="p-4 rounded-lg border border-border">
                          <div className="flex items-center justify-between mb-2">
                            <p className="font-medium">Development API Key</p>
                            <Button variant="ghost" size="sm">Regenerate</Button>
                          </div>
                          <code className="text-xs bg-secondary px-3 py-2 rounded block font-mono text-muted-foreground">
                            frd_test_••••••••••••••••••••••••
                          </code>
                          <p className="text-xs text-muted-foreground mt-2">Created: Jan 1, 2024 · Last used: 1 hour ago</p>
                        </div>
                        <Button variant="outline">
                          <Key className="h-4 w-4 mr-2" />
                          Create New API Key
                        </Button>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default SettingsPage;
