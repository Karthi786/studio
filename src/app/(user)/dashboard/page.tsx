
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { PriorityBadge } from "@/components/ui/priority-badge";
import { PlusCircle, MapPin, Calendar, ArrowRight, ThumbsUp } from "lucide-react";
import Image from "next/image";
import { calculatePriorityScore } from "@/lib/priority-engine";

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
  {
    id: "1",
    title: "Broken Streetlight",
    category: "Electricity",
    status: "PENDING",
    createdAt: "2024-03-20",
    imageUrl: "https://picsum.photos/seed/789/600/400",
    severityScore: 8,
    repostCount: 5,
  },
  {
    id: "2",
    title: "Garbage Overflow",
    category: "Waste Management",
    status: "IN_PROGRESS",
    createdAt: "2024-03-18",
    imageUrl: "https://picsum.photos/seed/456/600/400",
    severityScore: 6,
    repostCount: 12,
  },
  {
    id: "3",
    title: "Major Pothole",
    category: "Roads",
    status: "RESOLVED",
    createdAt: "2024-03-15",
    imageUrl: "https://picsum.photos/seed/123/600/400",
    severityScore: 5,
    repostCount: 2,
  },
];

export default function UserDashboard() {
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
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Reports</h1>
            <p className="text-muted-foreground">Track and support civic issues in your area</p>
          </div>
          <Button asChild className="hidden sm:flex" size="lg">
            <Link href="/report">
              <PlusCircle className="mr-2 w-5 h-5" />
              Report New Issue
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
            <p className="text-muted-foreground mb-4">You haven't reported any issues yet.</p>
            <Button asChild>
              <Link href="/report">Report your first issue</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {issues.map((issue) => {
              const { score, isEscalated } = calculatePriorityScore(issue.severityScore, issue.repostCount, issue.createdAt);
              return (
                <Card key={issue.id} className="overflow-hidden border-none shadow-md hover:shadow-lg transition-shadow rounded-2xl flex flex-col">
                  <div className="relative h-48 w-full">
                    <Image
                      src={issue.imageUrl}
                      alt={issue.title}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute top-4 right-4">
                      <PriorityBadge score={score} isEscalated={isEscalated} />
                    </div>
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
                    <p className="text-sm text-muted-foreground flex items-center mb-4">
                      <MapPin className="w-3 h-3 mr-1" />
                      {issue.category}
                    </p>
                    <div className="flex items-center gap-4 text-sm font-medium">
                      <span className="flex items-center text-primary">
                        <ThumbsUp className="w-4 h-4 mr-1" />
                        {issue.repostCount} Supports
                      </span>
                    </div>
                  </CardContent>
                  <CardFooter className="px-6 pb-6 pt-0 gap-2">
                    <Button 
                      variant={supportedIssues.has(issue.id) ? "secondary" : "outline"} 
                      className="flex-1 border-primary text-primary hover:bg-primary/10"
                      onClick={() => handleSupport(issue.id)}
                      disabled={supportedIssues.has(issue.id)}
                    >
                      <ThumbsUp className="mr-2 w-4 h-4" />
                      {supportedIssues.has(issue.id) ? "Supported" : "Support"}
                    </Button>
                    <Button variant="ghost" asChild className="text-muted-foreground">
                      <Link href={`/issue/${issue.id}`}>
                        <ArrowRight className="w-4 h-4" />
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
