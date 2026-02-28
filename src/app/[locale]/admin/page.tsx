
"use client";

import { useEffect, useState } from "react";
import { Link } from "@/navigation";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/status-badge";
import { PriorityBadge } from "@/components/ui/priority-badge";
import { Button } from "@/components/ui/button";
import { Eye, Sparkles, Navigation } from "lucide-react";
import Image from "next/image";
import { calculatePriorityScore } from "@/lib/priority-engine";
import { optimizeRoute, type Point } from "@/lib/route-optimizer";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { MOCK_ISSUES, type MockIssue } from "@/lib/mock-data";
import { useTranslations } from "next-intl";


const departmentNames: Record<string, string> = {
  corporation: 'Madurai Corporation',
  tneb: 'TNEB (Electricity Board)',
  police: 'Police Department',
  fire: 'Fire & Rescue',
  city_monitor: 'City-Wide Admin'
};


export default function AdminDashboard() {
  const { toast } = useToast();
  const t = useTranslations("AdminDashboard");
  const [issues, setIssues] = useState<MockIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [optimizedRoute, setOptimizedRoute] = useState<Point[] | null>(null);
  const [userDepartment, setUserDepartment] = useState<string | null>(null);

  useEffect(() => {
    // Simulate getting logged-in user's department
    const department = localStorage.getItem("userDepartment") || 'city_monitor';
    setUserDepartment(department);

    const filteredIssues = department === 'city_monitor'
      ? MOCK_ISSUES
      : MOCK_ISSUES.filter(issue => issue.departmentAssigned === department);

    const sorted = [...filteredIssues].sort((a, b) => {
      const pA = calculatePriorityScore(a.category, a.repostCount, a.createdAt).score;
      const pB = calculatePriorityScore(b.category, b.repostCount, b.createdAt).score;
      return pB - pA;
    });
    setIssues(sorted);
    setLoading(false);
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
      toast({ title: t('noPendingIssues'), variant: "default" });
      return;
    }

    const result = optimizeRoute(depot, targets);
    setOptimizedRoute(result);
    toast({
      title: t('routeOptimizedTitle'),
      description: t('routeOptimizedDescription', { count: result.length -1 }),
    });
  };

  const getDepartmentName = (deptKey: string | null) => {
    if (!deptKey) return t('loading');
    const departmentTranslations: Record<string, string> = {
        corporation: t('departments.corporation'),
        tneb: t('departments.tneb'),
        police: t('departments.police'),
        fire: t('departments.fire'),
        city_monitor: t('departments.city_monitor'),
    };
    return departmentTranslations[deptKey] || deptKey;
  }

  const departmentName = getDepartmentName(userDepartment);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header isAdmin />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">{departmentName}</h1>
            <p className="text-muted-foreground">{t('description')}</p>
          </div>
          {userDepartment === 'corporation' && (
            <Button variant="outline" onClick={handleOptimizeRoute} className="border-primary text-primary hover:bg-primary/5">
              <Navigation className="w-4 h-4 mr-2" />
              {t('optimizeRoute')}
            </Button>
          )}
        </div>

        <Card className="border-none shadow-md rounded-2xl overflow-hidden">
          <CardHeader className="bg-white px-6 py-4 border-b flex flex-row items-center justify-between">
            <CardTitle className="text-xl font-bold">{t('taskQueue')}</CardTitle>
            <div className="flex gap-2">
              <div className="text-[10px] text-muted-foreground bg-muted px-2 py-1 rounded-md flex items-center">
                 <Sparkles className="w-3 h-3 mr-1 text-primary" /> {t('aiPrioritized')}
              </div>
            </div>
          </CardHeader>
           {loading ? (
            <div className="text-center p-20">{t('loading')}</div>
          ) : issues.length === 0 ? (
            <div className="text-center p-20">
              <p className="text-muted-foreground">{t('noIssuesAssigned')}</p>
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="w-[80px]">{t('table.issue')}</TableHead>
                  <TableHead>{t('table.details')}</TableHead>
                  <TableHead>{t('table.priority')}</TableHead>
                  <TableHead>{t('table.status')}</TableHead>
                  <TableHead>{t('table.severity')}</TableHead>
                  <TableHead>{t('table.supports')}</TableHead>
                  <TableHead className="text-right">{t('table.action')}</TableHead>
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
                          <span className="text-xs text-muted-foreground capitalize">{issue.category.replace('-', ' ')} • {format(new Date(issue.createdAt), "PPP")}</span>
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
          )}
        </Card>
      </main>
    </div>
  );
}
