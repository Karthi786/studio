"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { PlusCircle, MapPin, Calendar, ArrowRight } from "lucide-react";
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
  {
    id: "1",
    title: "Broken Streetlight",
    category: "Electricity",
    status: "PENDING",
    createdAt: "2024-03-20",
    imageUrl: "https://picsum.photos/seed/789/600/400",
  },
  {
    id: "2",
    title: "Garbage Overflow",
    category: "Waste Management",
    status: "IN_PROGRESS",
    createdAt: "2024-03-18",
    imageUrl: "https://picsum.photos/seed/456/600/400",
  },
  {
    id: "3",
    title: "Major Pothole",
    category: "Roads",
    status: "RESOLVED",
    createdAt: "2024-03-15",
    imageUrl: "https://picsum.photos/seed/123/600/400",
  },
];

export default function UserDashboard() {
  const [issues, setIssues] = useState<Issue[]>([]);

  useEffect(() => {
    setIssues(MOCK_ISSUES);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Reports</h1>
            <p className="text-muted-foreground">Track the status of your reported civic issues</p>
          </div>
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
            {issues.map((issue) => (
              <Card key={issue.id} className="overflow-hidden border-none shadow-md hover:shadow-lg transition-shadow rounded-2xl">
                <div className="relative h-48 w-full">
                  <Image
                    src={issue.imageUrl}
                    alt={issue.title}
                    fill
                    className="object-cover"
                    data-ai-hint="civic issue image"
                  />
                </div>
                <CardContent className="p-6">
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
                </CardContent>
                <CardFooter className="px-6 pb-6 pt-0">
                  <Button variant="ghost" asChild className="w-full text-primary hover:text-primary hover:bg-primary/10">
                    <Link href={`/issue/${issue.id}`} className="flex items-center justify-center">
                      View Details
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}