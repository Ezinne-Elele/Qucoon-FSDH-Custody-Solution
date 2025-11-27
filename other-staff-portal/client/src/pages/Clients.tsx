import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, UserPlus, MoreHorizontal, Wallet } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Client {
  id: string;
  clientCode: string;
  name: string;
  portfolioValue: string;
  cashBalance: string;
  accountStatus: string;
  kycStatus: string;
}

export default function Clients() {
  const { data: clients, isLoading } = useQuery({
    queryKey: ['clients'],
    queryFn: async () => {
      const response = await fetch('/api/clients');
      if (!response.ok) throw new Error('Failed to fetch clients');
      return response.json();
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-display">Client Management</h1>
          <p className="text-muted-foreground mt-1">Manage portfolios, KYC status, and account hierarchies.</p>
        </div>
        <Button data-testid="button-onboard-client">
          <UserPlus className="h-4 w-4 mr-2" />
          Onboard Client
        </Button>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search clients..." className="pl-8" data-testid="input-search-clients" />
        </div>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <p>Loading clients...</p>
        ) : clients?.map((client: Client) => (
          <Card key={client.id} className="overflow-hidden" data-testid={`card-client-${client.id}`}>
            <div className="flex items-center p-6 gap-6">
              <Avatar className="h-12 w-12 border border-border">
                <AvatarFallback className="bg-primary/10 text-primary text-lg">
                  {client.name.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
                <div className="md:col-span-1">
                  <h3 className="font-semibold truncate" data-testid={`text-client-name-${client.id}`}>
                    {client.name}
                  </h3>
                  <p className="text-xs text-muted-foreground font-mono">{client.clientCode}</p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground mb-1">Total Portfolio Value</p>
                  <p className="font-mono font-medium text-lg" data-testid={`text-portfolio-${client.id}`}>
                    ₦{(parseFloat(client.portfolioValue) / 1000000).toFixed(2)}m
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground mb-1">Cash Balance</p>
                  <div className="flex items-center gap-2">
                    <Wallet className="h-3 w-3 text-muted-foreground" />
                    <p className="font-mono font-medium" data-testid={`text-cash-${client.id}`}>
                      ₦{(parseFloat(client.cashBalance) / 1000000).toFixed(2)}m
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-green-500/10 text-green-700 border-green-200">
                    {client.accountStatus}
                  </Badge>
                  <Badge variant="outline" className="bg-blue-500/10 text-blue-700 border-blue-200">
                    KYC: {client.kycStatus}
                  </Badge>
                </div>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" data-testid={`button-menu-${client.id}`}>
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                  <DropdownMenuItem>View Portfolio</DropdownMenuItem>
                  <DropdownMenuItem>Edit Profile</DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive">Suspend Account</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
