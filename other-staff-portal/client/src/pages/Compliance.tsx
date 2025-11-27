import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ShieldCheck, AlertTriangle, User, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

interface AuditLog {
  id: string;
  timestamp: string;
  action: string;
  userName: string;
  userRole: string;
  ipAddress: string;
}

export default function Compliance() {
  const { data: logs, isLoading } = useQuery({
    queryKey: ['audit-logs'],
    queryFn: async () => {
      const response = await fetch('/api/audit-logs?limit=50');
      if (!response.ok) throw new Error('Failed to fetch audit logs');
      return response.json();
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-display">Compliance & Security</h1>
          <p className="text-muted-foreground mt-1">System audit logs and security monitoring.</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">System Health</CardTitle>
            <div className="text-2xl font-bold font-display flex items-center gap-2">
              <ShieldCheck className="h-6 w-6 text-green-500" />
              Secure
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Last scan: 5 mins ago</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Sessions</CardTitle>
            <div className="text-2xl font-bold font-display flex items-center gap-2">
              <User className="h-6 w-6 text-blue-500" />
              12
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Across 3 departments</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-yellow-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Failed Logins (24h)</CardTitle>
            <div className="text-2xl font-bold font-display flex items-center gap-2">
              <Lock className="h-6 w-6 text-yellow-500" />
              0
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">IPs auto-blocked</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Audit Trail</CardTitle>
          <CardDescription>Immutable log of all system actions.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>IP Address</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    Loading audit logs...
                  </TableCell>
                </TableRow>
              ) : logs?.map((log: AuditLog) => (
                <TableRow key={log.id} data-testid={`row-audit-${log.id}`}>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {format(new Date(log.timestamp), 'HH:mm:ss')}
                  </TableCell>
                  <TableCell className="font-medium">{log.action}</TableCell>
                  <TableCell>{log.userName}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-normal text-xs">{log.userRole}</Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">{log.ipAddress || 'N/A'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
