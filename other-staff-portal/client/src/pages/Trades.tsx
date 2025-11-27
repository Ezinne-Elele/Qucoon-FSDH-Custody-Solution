import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, Filter, RefreshCw } from "lucide-react";
import { format } from "date-fns";

interface Trade {
  id: string;
  tradeReference: string;
  tradeDate: string;
  clientId: string;
  instrumentId: string;
  tradeType: string;
  quantity: number;
  price: string;
  totalValue: string;
  status: string;
  counterparty: string;
}

export default function Trades() {
  const { data: trades, isLoading } = useQuery({
    queryKey: ['trades'],
    queryFn: async () => {
      const response = await fetch('/api/trades');
      if (!response.ok) throw new Error('Failed to fetch trades');
      return response.json();
    }
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Settled': return 'bg-green-500/10 text-green-700 hover:bg-green-500/20 border-green-200';
      case 'Matched': return 'bg-blue-500/10 text-blue-700 hover:bg-blue-500/20 border-blue-200';
      case 'Validated': return 'bg-yellow-500/10 text-yellow-700 hover:bg-yellow-500/20 border-yellow-200';
      case 'Failed': return 'bg-red-500/10 text-red-700 hover:bg-red-500/20 border-red-200';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-display">Trade Operations</h1>
          <p className="text-muted-foreground mt-1">Manage and monitor trade lifecycle from capture to settlement.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" data-testid="button-sync-cscs">
            <RefreshCw className="h-4 w-4 mr-2" />
            Sync CSCS
          </Button>
          <Button data-testid="button-capture-trade">
            <Plus className="h-4 w-4 mr-2" />
            Capture Trade
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle>Recent Trades</CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative w-64">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search by Ref, ISIN..." className="pl-8" data-testid="input-search-trades" />
              </div>
              <Button variant="outline" size="icon" data-testid="button-filter">
                <Filter className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  <TableHead>Trade Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Counterparty</TableHead>
                  <TableHead className="text-right">Quantity</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Value (NGN)</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="h-24 text-center">
                      Loading trades...
                    </TableCell>
                  </TableRow>
                ) : trades?.map((trade: Trade) => (
                  <TableRow key={trade.id} data-testid={`row-trade-${trade.id}`}>
                    <TableCell className="font-mono text-xs font-medium" data-testid={`text-reference-${trade.id}`}>
                      {trade.tradeReference}
                    </TableCell>
                    <TableCell>{format(new Date(trade.tradeDate), 'yyyy-MM-dd')}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-normal">{trade.tradeType}</Badge>
                    </TableCell>
                    <TableCell className="max-w-[150px] truncate" title={trade.counterparty}>
                      {trade.counterparty}
                    </TableCell>
                    <TableCell className="text-right font-mono">{parseInt(trade.quantity.toString()).toLocaleString()}</TableCell>
                    <TableCell className="text-right font-mono">{parseFloat(trade.price).toFixed(2)}</TableCell>
                    <TableCell className="text-right font-mono font-medium">
                      {parseFloat(trade.totalValue).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getStatusColor(trade.status)} data-testid={`status-${trade.id}`}>
                        {trade.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
