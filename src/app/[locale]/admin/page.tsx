
"use client";

import { useEffect, useState } from "react";
import { Link } from "@/navigation";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { PriorityBadge } from "@/components/ui/priority-badge";
import { Button } from "@/components/ui/button";
import { 
  Eye, TrendingUp, BarChart3, ShieldCheck, 
  Sparkles, Navigation
} from "lucide-react";
import Image from "next/image";
import { calculatePriorityScore } from "@/lib/priority-engine";
import { optimizeRoute, type Point } from "@/lib/route-optimizer";
import { useToast } from "@/hooks/use-toast";

type Issue = {
  id: string;
  title: string;
  category: string;
  status: "PENDING" | "IN_PROGRESS" | "RESOLVED";
  createdAt: string;
  imageUrl: string;
  severityScore: number;
  repostCount: number;
  lat: number;
  lng: number;
  departmentAssigned: string;
};

const MOCK_ISSUES: Issue[] = [
  { id: "1", title: "Broken Streetlight", category: "electricity", status: "PENDING", createdAt: "2024-03-20", imageUrl: "https://picsum.photos/seed/789/50/50", severityScore: 8, repostCount: 5, lat: 9.9252, lng: 78.1198, departmentAssigned: "tneb" },
  { id: "2", title: "Garbage Overflow", category: "waste-management", status: "IN_PROGRESS", createdAt: "2024-03-18", imageUrl: "https://picsum.photos/seed/456/50/50", severityScore: 6, repostCount: 15, lat: 9.9282, lng: 78.1178, departmentAssigned: "corporation" },
  { id: "3", title: "Major Pothole", category: "roads", status: "RESOLVED", createdAt: "2024-03-15", imageUrl: "https://picsum.photos/seed/123/50/50", severityScore: 5, repostCount: 2, lat: 9.9152, lng: 78.1298, departmentAssigned: "corporation" },
  { id: "4", title: "Suspicious Activity", category: "law-and-order", status: "PENDING", createdAt: "2024-03-22", imageUrl: "https://picsum.photos/seed/112/50/50", severityScore: 7, repostCount: 1, lat: 9.9352, lng: 78.1098, departmentAssigned: "police" },
  { id: "5", title: "Transformer Fire", category: "fire-hazard", status: "RESOLVED", createdAt: "2024-03-19", imageUrl: "https://picsum.photos/seed/113/50/50", severityScore: 10, repostCount: 20, lat: 9.9352, lng: 78.1098, departmentAssigned: "fire" },
];

const departmentCategoryMap: Record<string, string[]> = {
  corporation: ['waste-management', 'roads', 'water-supply', 'public-health'],
  tneb: ['electricity'],
  police: ['law-and-order'],
  fire: ['fire-hazard'],
  city_monitor: [] // Can see all
};

const departmentNames: Record<string, string> = {
  corporation: 'Madurai Corporation',
  tneb: 'TNEB (Electricity Board)',
  police: 'Police Department',
  fire: 'Fire & Rescue',
  city_monitor: 'City-Wide Admin'
};


export default function AdminDashboard() {
  const { toast } = useToast();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [optimizedRoute, setOptimizedRoute] = useState<Point[] | null>(null);
  const [userDepartment, setUserDepartment] = useState<string | null>(null);

  useEffect(() => {
    // Simulate getting logged-in user's department
    const department = localStorage.getItem("userDepartment") || 'city_monitor';
    setUserDepartment(department);

    const relevantCategories = departmentCategoryMap[department];
    const filteredIssues = department === 'city_monitor' 
      ? MOCK_ISSUES
      : MOCK_ISSUES.filter(issue => relevantCategories.includes(issue.category));

    const sorted = [...filteredIssues].sort((a, b) => {
      const pA = calculatePriorityScore(a.category, a.repostCount, a.createdAt).score;
      const pB = calculatePriorityScore(b.category, b.repostCount, b.createdAt).score;
      return pB - pA;
    });
    setIssues(sorted);
  }, []);

  const handleOptimizeRoute = () => {
    const depot: Point = { id: 'depot', lat: 9.9252, lng: 78.1198, priority: 10 };
    const targets: Point[] = issues
      .filter(i => i.status !== "RESOLVED")
      .map(i => ({
        id: i.id,
        lat: i.lat,
        lng: i.lng,
        priority: calculatePriorityScore(i.category, i.repostCount, i.createdAt).score
      }));

    if(targets.length === 0) {
      toast({ title: "No pending issues to optimize.", variant: "default" });
      return;
    }

    const result = optimizeRoute(depot, targets);
    setOptimizedRoute(result);
    toast({
      title: "Route Optimized",
      description: `Best path generated for ${result.length - 1} pending collection points.`,
    });
  };

  const departmentName = userDepartment ? departmentNames[userDepartment] : "Loading...";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header isAdmin />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">{departmentName}</h1>
            <p className="text-muted-foreground">Departmental resource optimization and issue management</p>
          </div>
          {userDepartment === 'corporation' && (
            <Button variant="outline" onClick={handleOptimizeRoute} className="border-primary text-primary hover:bg-primary/5">
              <Navigation className="w-4 h-4 mr-2" />
              Optimize Collection Route
            </Button>
          )}
        </div>

        <Card className="border-none shadow-md rounded-2xl overflow-hidden">
          <CardHeader className="bg-white px-6 py-4 border-b flex flex-row items-center justify-between">
            <CardTitle className="text-xl font-bold">Priority Task Queue</CardTitle>
            <div className="flex gap-2">
              <div className="text-[10px] text-muted-foreground bg-muted px-2 py-1 rounded-md flex items-center">
                 <Sparkles className="w-3 h-3 mr-1 text-primary" /> AI Prioritized
              </div>
            </div>
          </CardHeader>
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="w-[80px]">Issue</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Supports</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {issues.map((issue) => {
                const { score, isEscalated } = calculatePriorityScore(issue.category, issue.repostCount, issue.createdAt);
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
                        <span className="text-xs text-muted-foreground capitalize">{issue.category.replace('-', ' ')} • {issue.createdAt}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <PriorityBadge score={score} isEscalated={isEscalated} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={issue.status} />
                    </TableCell>
                    <TableCell>
                      <span className="font-bold text-sm">{issue.severityScore}/10</span>
                    </TableCell>
                    <TableCell>
                      <span className="font-bold text-sm">{issue.repostCount}</span>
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
          {issues.length === 0 && (
            <div className="text-center p-20">
              <p className="text-muted-foreground">No issues assigned to this department.</p>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}
