
"use client";

import { useState } from "react";
import { Link } from "@/navigation";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { PriorityBadge } from "@/components/ui/priority-badge";
import { PlusCircle, MapPin, Calendar, ArrowRight, ThumbsUp, CheckCircle2 } from "lucide-react";
import Image from "next/image";
import { calculatePriorityScore } from "@/lib/priority-engine";
import { useTranslations } from "next-intl";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { MOCK_ISSUES, type MockIssue } from "@/lib/mock-data";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Mock current user ID.
const MOCK_USER_ID = "user-citizen-123";

export default function UserDashboard() {
  const t = useTranslations("Common");
  const tDashboard = useTranslations("UserDashboard");
  const { toast } = useToast();

  const [allIssues, setAllIssues] = useState<MockIssue[]>(MOCK_ISSUES);
  const [supportedIssues, setSupportedIssues] = useState<Set<string>>(new Set(["issue-4"]));
  const [activeTab, setActiveTab] = useState('community');
  const [filter, setFilter] = useState<MockIssue['status'] | 'ALL'>('ALL');

  const myIssues = allIssues.filter(issue => issue.reporterId === MOCK_USER_ID);

  const handleSupport = (id: string) => {
    if (supportedIssues.has(id)) return;

    setAllIssues(prevIssues => 
      prevIssues.map(issue => 
        issue.id === id ? { ...issue, repostCount: issue.repostCount + 1 } : issue
      )
    );
    setSupportedIssues(prev => new Set(prev).add(id));

    toast({ title: tDashboard('supportToast') });
  };
  
  const issuesToDisplay = (activeTab === 'community' ? allIssues : myIssues)
    .filter(issue => filter === 'ALL' || issue.status === filter);

  const renderIssueList = (issues: MockIssue[]) => {
    if (issues.length === 0) {
      return (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-muted-foreground/20">
          <p className="text-muted-foreground mb-4">{tDashboard('noIssues')}</p>
        </div>
      )
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {issues.map((issue) => {
          const { score, isEscalated } = calculatePriorityScore(issue.category, issue.repostCount, issue.createdAt);
          const isMyIssue = issue.reporterId === MOCK_USER_ID;
          return (
            <Card key={issue.id} className="overflow-hidden border-none shadow-md hover:shadow-lg transition-shadow rounded-2xl flex flex-col group">
              <div className="relative h-48 w-full">
                <Image src={issue.imageUrl} alt={issue.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" data-ai-hint="garbage waste" />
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
                    {format(new Date(issue.createdAt), "PPP")}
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
                    {issue.repostCount} {tDashboard('supports')}
                  </span>
                  {issue.status === "RESOLVED" && (
                    <span className="flex items-center text-green-600">
                      <CheckCircle2 className="w-4 h-4 mr-1" />
                      {tDashboard('proofUploaded')}
                    </span>
                  )}
                </div>
              </CardContent>
              <CardFooter className="px-6 pb-6 pt-0 gap-2">
                <Button 
                  variant={supportedIssues.has(issue.id) ? "secondary" : "outline"} 
                  className="flex-1 border-primary text-primary hover:bg-primary/10"
                  onClick={() => handleSupport(issue.id)}
                  disabled={supportedIssues.has(issue.id) || issue.status === "RESOLVED" || isMyIssue}
                >
                  <ThumbsUp className="mr-2 w-4 h-4" />
                  {supportedIssues.has(issue.id) ? tDashboard('supported') : t('Support')}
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
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">{tDashboard('title')}</h1>
            <p className="text-muted-foreground">{tDashboard('description')}</p>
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

        <Tabs defaultValue="community" className="w-full" onValueChange={setActiveTab}>
            <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4">
              <TabsList className="bg-primary/5">
                  <TabsTrigger value="community">{tDashboard('communityBoard')}</TabsTrigger>
                  <TabsTrigger value="personal">{t('MyIssues')}</TabsTrigger>
              </TabsList>
              
              <div className="flex items-center gap-2 bg-muted p-1 rounded-lg">
                <Button variant={filter === 'ALL' ? 'default' : 'ghost'} size="sm" onClick={() => setFilter('ALL')} className="rounded-md">{tDashboard('filters.all')}</Button>
                <Button variant={filter === 'PENDING' ? 'default' : 'ghost'} size="sm" onClick={() => setFilter('PENDING')} className="rounded-md">{tDashboard('filters.pending')}</Button>
                <Button variant={filter === 'IN_PROGRESS' ? 'default' : 'ghost'} size="sm" onClick={() => setFilter('IN_PROGRESS')} className="rounded-md">{tDashboard('filters.inProgress')}</Button>
                <Button variant={filter === 'RESOLVED' ? 'default' : 'ghost'} size="sm" onClick={() => setFilter('RESOLVED')} className="rounded-md">{tDashboard('filters.resolved')}</Button>
              </div>
            </div>

            <TabsContent value="community">
                {renderIssueList(issuesToDisplay)}
            </TabsContent>
            <TabsContent value="personal">
                {renderIssueList(issuesToDisplay)}
            </TabsContent>
        </Tabs>

      </main>
    </div>
  );
}

    