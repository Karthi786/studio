
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { PriorityBadge } from "@/components/ui/priority-badge";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, Clock, CheckCircle2, AlertCircle, Eye, TrendingUp, ThumbsUp, BarChart3, Star, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { calculatePriorityScore } from "@/lib/priority-engine";
import { Progress } from "@/components/ui/progress";

type Issue = {
  id: string;
  title: string;
  category: string;
  status: "PENDING" | "IN_PROGRESS" | "RESOLVED";
  createdAt: string;
  imageUrl: string;
  severityScore: number;
  repostCount: number;
};

const MOCK_ISSUES: Issue[] = [
  { id: "1", title: "Broken Streetlight", category: "Electricity", status: "PENDING", createdAt: "2024-03-20", imageUrl: "https://picsum.photos/seed/789/50/50", severityScore: 8, repostCount: 5 },
  { id: "2", title: "Garbage Overflow", category: "Waste Management", status: "IN_PROGRESS", createdAt: "2024-03-18", imageUrl: "https://picsum.photos/seed/456/50/50", severityScore: 6, repostCount: 15 },
  { id: "3", title: "Major Pothole", category: "Roads", status: "RESOLVED", createdAt: "2024-03-15", imageUrl: "https://picsum.photos/seed/123/50/50", severityScore: 5, repostCount: 2 },
  { id: "4", title: "Water Leakage", category: "Water Supply", status: "PENDING", createdAt: "2024-03-01", imageUrl: "https://picsum.photos/seed/111/50/50", severityScore: 4, repostCount: 1 },
];

export default function AdminDashboard() {
  const [issues, setIssues] = useState<Issue[]>([]);

  useEffect(() => {
    const sorted = [...MOCK_ISSUES].sort((a, b) => {
      const pA = calculatePriorityScore(a.severityScore, a.repostCount, a.createdAt).score;
      const pB = calculatePriorityScore(b.severityScore, b.repostCount, b.createdAt).score;
      return pB - pA;
    });
    setIssues(sorted);
  }, []);

  const stats = {
    total: issues.length,
    pending: issues.filter(i => i.status === "PENDING").length,
    inProgress: issues.filter(i => i.status === "IN_PROGRESS").length,
    resolved: issues.filter(i => i.status === "RESOLVED").length,
    critical: issues.filter(i => calculatePriorityScore(i.severityScore, i.repostCount, i.createdAt).score >= 10).length,
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header isAdmin />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Admin Command Center</h1>
            <p className="text-muted-foreground">Monitoring civic governance & department efficiency</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="border-primary text-primary hover:bg-primary/10">
              <BarChart3 className="w-4 h-4 mr-2" />
              Download Report
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard title="Total Issues" value={stats.total} icon={<LayoutDashboard className="text-primary" />} />
          <StatCard title="Critical/Escalated" value={stats.critical} icon={<TrendingUp className="text-red-500" />} />
          <StatCard title="Citizen Rating" value="4.8" sub="AVG STARS" icon={<Star className="text-yellow-500 fill-yellow-500" />} />
          <StatCard title="SLA Compliance" value="92%" sub="ON TIME" icon={<ShieldCheck className="text-green-500" />} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <Card className="lg:col-span-2 border-none shadow-md rounded-2xl overflow-hidden">
            <CardHeader className="bg-white px-6 py-4 border-b flex flex-row items-center justify-between">
              <CardTitle className="text-xl font-bold">Priority Queue</CardTitle>
              <div className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-md">
                Sorted by AI Priority Score
              </div>
            </CardHeader>
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="w-[80px]">Issue</TableHead>
                  <TableHead>Details</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {issues.map((issue) => {
                  const { score, isEscalated } = calculatePriorityScore(issue.severityScore, issue.repostCount, issue.createdAt);
                  return (
                    <TableRow key={issue.id} className="hover:bg-muted/20 transition-colors">
                      <TableCell>
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden border">
                          <Image src={issue.imageUrl} alt="" fill className="object-cover" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-bold text-sm">{issue.title}</span>
                          <span className="text-xs text-muted-foreground">{issue.category} • {issue.createdAt}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <PriorityBadge score={score} isEscalated={isEscalated} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={issue.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" asChild>
                          <Link href={`/admin/issue/${issue.id}`}>
                            <Eye className="w-4 h-4 text-primary" />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>

          <Card className="border-none shadow-md rounded-2xl overflow-hidden">
            <CardHeader className="bg-primary text-white px-6 py-4">
              <CardTitle className="text-lg">Department Efficiency</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <DepartmentProgress label="Electrical Dept" solved={24} total={30} />
              <DepartmentProgress label="Waste Management" solved={45} total={52} />
              <DepartmentProgress label="Road Authority" solved={12} total={25} />
              <DepartmentProgress label="Water Supply" solved={18} total={20} />
              
              <div className="pt-4 border-t space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Avg Resolution Time</span>
                  <span className="text-sm font-bold">2.4 Days</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Verified Proof Rate</span>
                  <span className="text-sm font-bold">100%</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, sub, icon }: { title: string; value: string | number; sub?: string; icon: React.ReactNode }) {
  return (
    <Card className="border-none shadow-sm rounded-2xl hover:shadow-md transition-shadow">
      <CardContent className="p-6 flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-muted/50 flex items-center justify-center">
          {icon}
        </div>
        <div>
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-bold">{value}</p>
            {sub && <span className="text-[10px] font-bold text-muted-foreground">{sub}</span>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function DepartmentProgress({ label, solved, total }: { label: string; solved: number; total: number }) {
  const percentage = (solved / total) * 100;
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs font-bold uppercase tracking-tight">
        <span>{label}</span>
        <span className="text-primary">{solved}/{total} Fixed</span>
      </div>
      <Progress value={percentage} className="h-2 bg-muted" />
    </div>
  );
}
