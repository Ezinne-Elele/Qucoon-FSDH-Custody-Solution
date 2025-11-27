import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText, Download, Calendar, Filter } from "lucide-react";

export default function Reports() {
  const reports = [
    { id: 1, name: "Daily Settlement Reconciliation", type: "PDF", date: "2025-11-27", size: "2.4 MB" },
    { id: 2, name: "Client Portfolio Valuation", type: "Excel", date: "2025-11-27", size: "1.1 MB" },
    { id: 3, name: "Trade Exceptions Report", type: "CSV", date: "2025-11-26", size: "450 KB" },
    { id: 4, name: "Monthly Custody Fee Billing", type: "PDF", date: "2025-10-31", size: "3.8 MB" },
    { id: 5, name: "Withholding Tax Summary", type: "Excel", date: "2025-10-31", size: "1.5 MB" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-display">Reporting & Analytics</h1>
          <p className="text-muted-foreground mt-1">Generate and download operational reports.</p>
        </div>
        <Button>
          <FileText className="h-4 w-4 mr-2" />
          Generate New Report
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {['Settlement', 'Reconciliation', 'Client Assets', 'Audit'].map((category) => (
          <Card key={category} className="hover:bg-accent/50 transition-colors cursor-pointer">
            <CardHeader className="p-4">
              <CardTitle className="text-sm font-medium text-muted-foreground">{category}</CardTitle>
              <div className="text-2xl font-bold font-display mt-1">
                {Math.floor(Math.random() * 10) + 2} Templates
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Generated Reports</CardTitle>
              <CardDescription>Recently generated documents available for download.</CardDescription>
            </div>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Report Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Date Generated</TableHead>
                <TableHead>Size</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell className="font-medium flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    {report.name}
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-secondary text-secondary-foreground">
                      {report.type}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {report.date}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm font-mono text-muted-foreground">{report.size}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
