import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, CheckCircle2, AlertCircle, Clock } from "lucide-react";
import { format } from "date-fns";

interface CorporateAction {
  id: string;
  actionReference: string;
  actionType: string;
  description: string;
  exDate: string;
  paymentDate: string;
  status: string;
  instrumentId: string;
}

export default function CorporateActions() {
  const { data: actions, isLoading } = useQuery({
    queryKey: ['corporate-actions'],
    queryFn: async () => {
      const response = await fetch('/api/corporate-actions');
      if (!response.ok) throw new Error('Failed to fetch corporate actions');
      return response.json();
    }
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Paid': return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'Confirmed': return <CheckCircle2 className="h-4 w-4 text-blue-500" />;
      case 'Announced': return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      default: return <Clock className="h-4 w-4 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-display">Corporate Actions</h1>
          <p className="text-muted-foreground mt-1">Track entitlements, dividends, and mandatory events.</p>
        </div>
        <Button data-testid="button-import-swift">Import SWIFT MT564</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {isLoading ? (
          <p>Loading events...</p>
        ) : actions?.map((action: CorporateAction) => (
          <Card key={action.id} className="hover:shadow-md transition-shadow" data-testid={`card-action-${action.id}`}>
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <Badge variant="outline" className="mb-2">{action.actionType}</Badge>
                {getStatusIcon(action.status)}
              </div>
              <CardTitle className="text-base font-medium leading-snug">
                {action.description}
              </CardTitle>
              <p className="text-xs font-mono text-muted-foreground mt-1">{action.actionReference}</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm mt-2">
                <div>
                  <p className="text-muted-foreground text-xs">Ex-Date</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Calendar className="h-3 w-3 text-muted-foreground" />
                    <span className="font-medium">
                      {action.exDate ? format(new Date(action.exDate), 'yyyy-MM-dd') : 'N/A'}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Pay Date</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Calendar className="h-3 w-3 text-muted-foreground" />
                    <span className="font-medium">
                      {action.paymentDate ? format(new Date(action.paymentDate), 'yyyy-MM-dd') : 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Status</span>
                <Badge variant="secondary" className="font-normal text-xs">
                  {action.status}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
