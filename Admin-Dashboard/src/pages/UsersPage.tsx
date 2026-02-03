import { useState } from 'react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Users, 
  Search, 
  Plus, 
  MoreHorizontal,
  Shield,
  UserCheck,
  UserX,
  Mail,
  Edit,
  Trash2,
  Key
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'analyst' | 'agent' | 'viewer';
  status: 'active' | 'inactive' | 'suspended';
  lastActive: string;
  casesAssigned: number;
}

const mockUsers: User[] = [
  { id: '1', name: 'Agent Smith', email: 'smith@fraudintel.gov', role: 'admin', status: 'active', lastActive: '2024-01-16T14:30:00Z', casesAssigned: 12 },
  { id: '2', name: 'Agent Johnson', email: 'johnson@fraudintel.gov', role: 'agent', status: 'active', lastActive: '2024-01-16T13:45:00Z', casesAssigned: 8 },
  { id: '3', name: 'Agent Williams', email: 'williams@fraudintel.gov', role: 'agent', status: 'active', lastActive: '2024-01-16T12:00:00Z', casesAssigned: 15 },
  { id: '4', name: 'Sarah Chen', email: 'chen@fraudintel.gov', role: 'analyst', status: 'active', lastActive: '2024-01-16T11:30:00Z', casesAssigned: 5 },
  { id: '5', name: 'Mike Torres', email: 'torres@fraudintel.gov', role: 'analyst', status: 'inactive', lastActive: '2024-01-10T09:00:00Z', casesAssigned: 0 },
  { id: '6', name: 'Emily Brown', email: 'brown@fraudintel.gov', role: 'viewer', status: 'active', lastActive: '2024-01-16T10:00:00Z', casesAssigned: 0 },
  { id: '7', name: 'John Miller', email: 'miller@fraudintel.gov', role: 'agent', status: 'suspended', lastActive: '2024-01-05T15:00:00Z', casesAssigned: 3 },
];

const roleStyles: Record<string, { bg: string; text: string }> = {
  admin: { bg: 'bg-destructive/20', text: 'text-destructive' },
  agent: { bg: 'bg-primary/20', text: 'text-primary' },
  analyst: { bg: 'bg-warning/20', text: 'text-warning' },
  viewer: { bg: 'bg-muted', text: 'text-muted-foreground' },
};

const statusStyles: Record<string, { bg: string; dot: string }> = {
  active: { bg: 'bg-success/20 text-success', dot: 'bg-success' },
  inactive: { bg: 'bg-muted text-muted-foreground', dot: 'bg-muted-foreground' },
  suspended: { bg: 'bg-destructive/20 text-destructive', dot: 'bg-destructive' },
};

const UsersPage = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredUsers = mockUsers.filter(user =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    total: mockUsers.length,
    active: mockUsers.filter(u => u.status === 'active').length,
    admins: mockUsers.filter(u => u.role === 'admin').length,
    agents: mockUsers.filter(u => u.role === 'agent').length,
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background cyber-grid">
        <DashboardSidebar />
        
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm px-6 flex items-center gap-4">
            <SidebarTrigger />
            <Users className="h-5 w-5 text-primary" />
            <div>
              <h1 className="text-lg font-bold">User Management</h1>
              <p className="text-xs text-muted-foreground font-mono">{stats.total} users · {stats.active} active</p>
            </div>
            <div className="flex-1" />
            <Button size="sm" className="bg-primary text-primary-foreground">
              <Plus className="h-4 w-4 mr-2" />
              Add User
            </Button>
          </header>

          <main className="flex-1 p-6 overflow-auto scrollbar-cyber">
            <div className="max-w-[1400px] mx-auto space-y-6">
              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="data-card p-4">
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-2xl font-bold font-mono">{stats.total}</p>
                      <p className="text-xs text-muted-foreground">Total Users</p>
                    </div>
                  </div>
                </div>
                <div className="data-card p-4">
                  <div className="flex items-center gap-3">
                    <UserCheck className="h-5 w-5 text-success" />
                    <div>
                      <p className="text-2xl font-bold font-mono">{stats.active}</p>
                      <p className="text-xs text-muted-foreground">Active</p>
                    </div>
                  </div>
                </div>
                <div className="data-card p-4">
                  <div className="flex items-center gap-3">
                    <Shield className="h-5 w-5 text-destructive" />
                    <div>
                      <p className="text-2xl font-bold font-mono">{stats.admins}</p>
                      <p className="text-xs text-muted-foreground">Admins</p>
                    </div>
                  </div>
                </div>
                <div className="data-card p-4">
                  <div className="flex items-center gap-3">
                    <UserCheck className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-2xl font-bold font-mono">{stats.agents}</p>
                      <p className="text-xs text-muted-foreground">Field Agents</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Search */}
              <div className="data-card p-4">
                <div className="relative max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search users by name, email, or role..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-background/50 font-mono text-sm"
                  />
                </div>
              </div>

              {/* Users Table */}
              <div className="data-card overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent border-border">
                      <TableHead className="font-mono text-xs text-muted-foreground">USER</TableHead>
                      <TableHead className="font-mono text-xs text-muted-foreground">ROLE</TableHead>
                      <TableHead className="font-mono text-xs text-muted-foreground">STATUS</TableHead>
                      <TableHead className="font-mono text-xs text-muted-foreground">CASES</TableHead>
                      <TableHead className="font-mono text-xs text-muted-foreground">LAST ACTIVE</TableHead>
                      <TableHead className="font-mono text-xs text-muted-foreground w-10"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.id} className="border-border hover:bg-secondary/50">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9">
                              <AvatarFallback className="bg-secondary text-xs">
                                {user.name.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{user.name}</p>
                              <p className="text-xs text-muted-foreground font-mono">{user.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={`${roleStyles[user.role].bg} ${roleStyles[user.role].text} border-0 capitalize`}
                          >
                            {user.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${statusStyles[user.status].dot}`} />
                            <span className={`text-xs capitalize ${statusStyles[user.status].bg.includes('text') ? '' : 'text-muted-foreground'}`}>
                              {user.status}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="font-mono text-sm">{user.casesAssigned}</span>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground font-mono">
                          {formatDistanceToNow(new Date(user.lastActive), { addSuffix: true })}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit User
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Key className="h-4 w-4 mr-2" />
                                Reset Password
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Mail className="h-4 w-4 mr-2" />
                                Send Email
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-warning">
                                <UserX className="h-4 w-4 mr-2" />
                                Suspend User
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-destructive">
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete User
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default UsersPage;
