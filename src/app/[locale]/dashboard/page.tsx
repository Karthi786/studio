
"use client";

import { useEffect, useState } from "react";
import { Link } from "@/navigation";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { PriorityBadge } from "@/components/ui/priority-badge";
import { PlusCircle, MapPin, Calendar, ArrowRight, ThumbsUp, Medal, FileText, CheckCircle2 } from "lucide-react";
import Image from "next/image";
import { calculatePriorityScore } from "@/lib/priority-engine";
import { useTranslations } from "next-intl";

type Issue = {
  id: string;
  title: string;
  category: string;
  status: "PENDING" | "IN_PROGRESS" | "RESOLVED";
  createdAt: string;
  imageUrl: string;
  repostCount: number;
};

const MOCK_ISSUES: Issue[] = [
  {
    id: "1",
    title: "Broken Streetlight",
    category: "electricity",
    status: "PENDING",
    createdAt: "2024-03-20",
    imageUrl: "https://picsum.photos/seed/789/600/400",
    repostCount: 5,
  },
  {
    id: "2",
    title: "Garbage Overflow",
    category: "waste-management",
    status: "IN_PROGRESS",
    createdAt: "2024-03-18",
    imageUrl: "https://picsum.photos/seed/456/600/400",
    repostCount: 12,
  },
  {
    id: "3",
    title: "Major Pothole",
    category: "roads",
    status: "RESOLVED",
    createdAt: "2024-03-15",
    imageUrl: "https://picsum.photos/seed/123/600/400",
    repostCount: 2,
  },
];

export default function UserDashboard() {
  const t = useTranslations("Common");
  const [issues, setIssues] = useState<Issue[]>([]);
  const [supportedIssues, setSupportedIssues] = useState<Set<string>>(new Set());

  useEffect(() => {
    setIssues(MOCK_ISSUES);
  }, []);

  const handleSupport = (id: string) => {
    if (supportedIssues.has(id)) return;
    
    setSupportedIssues(prev => new Set(prev).add(id));
    setIssues(prev => prev.map(issue => 
      issue.id === id ? { ...issue, repostCount: issue.repostCount + 1 } : issue
    ));
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {/* Engagement Metrics Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <EngagementCard title="Reports Filed" value={issues.length} icon={<FileText className="text-primary" />} />
          <EngagementCard title="Support Given" value={supportedIssues.size} icon={<ThumbsUp className="text-blue-500" />} />
          <EngagementCard title="Resolved" value={issues.filter(i => i.status === "RESOLVED").length} icon={<CheckCircle2 className="text-green-500" />} />
        </div>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Community Board</h1>
            <p className="text-muted-foreground">Transparency across all reported issues in Madurai</p>
          </div>
          <Button asChild className="hidden sm:flex" size="lg">
            <Link href="/report">
              <PlusCircle className="mr-2 w-5 h-5" />
              {t('ReportIssue')}
            </Link>
          </Button>
          <Button asChild className="sm:hidden" size="icon">
            <Link href="/report">
              <PlusCircle className="w-6 h-6" />
            </Link>
          </Button>
        </div>

        {issues.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-muted-foreground/20">
            <p className="text-muted-foreground mb-4">No civic issues have been reported yet.</p>
            <Button asChild>
              <Link href="/report">Be the first to report</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {issues.map((issue) => {
              const { score, isEscalated } = calculatePriorityScore(issue.category, issue.repostCount, issue.createdAt);
              return (
                <Card key={issue.id} className="overflow-hidden border-none shadow-md hover:shadow-lg transition-shadow rounded-2xl flex flex-col group">
                  <div className="relative h-48 w-full">
                    <Image
                      src={issue.imageUrl}
                      alt={issue.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-4 right-4">
                      <PriorityBadge score={score} isEscalated={isEscalated} />
                    </div>
                    {issue.status === "RESOLVED" && (
                      <div className="absolute top-4 left-4 bg-green-500 text-white p-1 rounded-full">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                  <CardContent className="p-6 flex-1">
                    <div className="flex justify-between items-start mb-3">
                      <StatusBadge status={issue.status} />
                      <span className="text-xs text-muted-foreground font-medium flex items-center">
                        <Calendar className="w-3 h-3 mr-1" />
                        {issue.createdAt}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold mb-1 truncate">{issue.title}</h3>
                    <p className="text-sm text-muted-foreground flex items-center mb-4 capitalize">
                      <MapPin className="w-3 h-3 mr-1" />
                      {issue.category.replace('-', ' ')}
                    </p>
                    <div className="flex items-center gap-4 text-sm font-medium">
                      <span className="flex items-center text-primary">
                        <ThumbsUp className="w-4 h-4 mr-1" />
                        {issue.repostCount} Supports
                      </span>
                      {issue.status === "RESOLVED" && (
                        <span className="flex items-center text-green-600">
                          <CheckCircle2 className="w-4 h-4 mr-1" />
                          Proof Uploaded
                        </span>
                      )}
                    </div>
                  </CardContent>
                  <CardFooter className="px-6 pb-6 pt-0 gap-2">
                    <Button 
                      variant={supportedIssues.has(issue.id) ? "secondary" : "outline"} 
                      className="flex-1 border-primary text-primary hover:bg-primary/10"
                      onClick={() => handleSupport(issue.id)}
                      disabled={supportedIssues.has(issue.id) || issue.status === "RESOLVED"}
                    >
                      <ThumbsUp className="mr-2 w-4 h-4" />
                      {supportedIssues.has(issue.id) ? "Supported" : t('Support')}
                    </Button>
                    <Button variant="ghost" asChild className="text-muted-foreground hover:text-primary">
                      <Link href={`/issue/${issue.id}`}>
                        <ArrowRight className="w-5 h-5" />
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

function EngagementCard({ title, value, icon }: { title: string; value: number; icon: React.ReactNode }) {
  return (
    <Card className="border-none shadow-md rounded-2xl bg-white/50 backdrop-blur-sm border border-white/20">
      <CardContent className="p-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground font-medium uppercase tracking-wider">{title}</p>
          <p className="text-3xl font-black mt-1">{value}</p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-muted/50 flex items-center justify-center shadow-inner">
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}
