"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, Clock, CheckCircle2, AlertCircle, Eye } from "lucide-react";
import Image from "next/image";

type Issue = {
  id: string;
  title: string;
  category: string;
  status: "PENDING" | "IN_PROGRESS" | "RESOLVED";
  createdAt: string;
  imageUrl: string;
};

const MOCK_ISSUES: Issue[] = [
  { id: "1", title: "Broken Streetlight", category: "Electricity", status: "PENDING", createdAt: "2024-03-20", imageUrl: "https://picsum.photos/seed/789/50/50" },
  { id: "2", title: "Garbage Overflow", category: "Waste Management", status: "IN_PROGRESS", createdAt: "2024-03-18", imageUrl: "https://picsum.photos/seed/456/50/50" },
  { id: "3", title: "Major Pothole", category: "Roads", status: "RESOLVED", createdAt: "2024-03-15", imageUrl: "https://picsum.photos/seed/123/50/50" },
  { id: "4", title: "Water Leakage", category: "Water Supply", status: "PENDING", createdAt: "2024-03-21", imageUrl: "https://picsum.photos/seed/111/50/50" },
];

export default function AdminDashboard() {
  const [issues, setIssues] = useState<Issue[]>([]);

  useEffect(() => {
    setIssues(MOCK_ISSUES);
  }, []);

  const stats = {
    total: issues.length,
    pending: issues.filter(i => i.status === "PENDING").length,
    inProgress: issues.filter(i => i.status === "IN_PROGRESS").length,
    resolved: issues.filter(i => i.status === "RESOLVED").length,
  };

  return (
    <div className="min-h-screen bg-background">
      <Header isAdmin />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Admin Command Center</h1>
          <p className="text-muted-foreground">Manage and resolve reported civic issues across Madurai</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard title="Total Issues" value={stats.total} icon={<LayoutDashboard className="text-primary" />} />
          <StatCard title="Pending" value={stats.pending} icon={<AlertCircle className="text-amber-500" />} />
          <StatCard title="In Progress" value={stats.inProgress} icon={<Clock className="text-blue-500" />} />
          <StatCard title="Resolved" value={stats.resolved} icon={<CheckCircle2 className="text-green-500" />} />
        </div>

        <Card className="border-none shadow-md rounded-2xl overflow-hidden">
          <CardHeader className="bg-white px-6 py-4 border-b">
            <CardTitle className="text-xl font-bold">Issue Queue</CardTitle>
          </CardHeader>
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="w-[80px]">Image</TableHead>
                <TableHead>Title</TableHead>
                <TableHead className="hidden md:table-cell">Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden md:table-cell text-right">Date</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {issues.map((issue) => (
                <TableRow key={issue.id} className="hover:bg-muted/20 transition-colors">
                  <TableCell>
                    <div className="relative w-10 h-10 rounded-lg overflow-hidden border">
                      <Image src={issue.imageUrl} alt="" fill className="object-cover" />
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold">{issue.title}</TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground">{issue.category}</TableCell>
                  <TableCell>
                    <StatusBadge status={issue.status} />
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-right text-muted-foreground font-mono text-xs">{issue.createdAt}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" asChild>
                      <Link href={`/admin/issue/${issue.id}`}>
                        <Eye className="w-4 h-4 text-primary" />
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </main>
    </div>
  );
}

function StatCard({ title, value, icon }: { title: string; value: number; icon: React.ReactNode }) {
  return (
    <Card className="border-none shadow-sm rounded-2xl hover:shadow-md transition-shadow">
      <CardContent className="p-6 flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-muted/50 flex items-center justify-center">
          {icon}
        </div>
        <div>
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}