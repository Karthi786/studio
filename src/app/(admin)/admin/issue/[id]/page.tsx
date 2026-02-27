"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, MapPin, Calendar, User, FileText, CheckCircle } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { StatusBadge } from "@/components/ui/status-badge";
import { useToast } from "@/hooks/use-toast";

type Issue = {
  id: string;
  title: string;
  description: string;
  category: string;
  status: "PENDING" | "IN_PROGRESS" | "RESOLVED";
  createdAt: string;
  imageUrl: string;
  lat: number;
  lng: number;
  reporter: string;
};

const MOCK_ISSUE: Issue = {
  id: "1",
  title: "Broken Streetlight",
  description: "The streetlight at the corner of 4th Cross Street has been flickering and finally went dark two days ago. It's unsafe for commuters at night.",
  category: "Electricity",
  status: "PENDING",
  createdAt: "2024-03-20",
  imageUrl: "https://picsum.photos/seed/789/800/600",
  lat: 9.9252,
  lng: 78.1198,
  reporter: "Meenakshi S.",
};

export default function AdminIssueDetail() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [issue, setIssue] = useState<Issue | null>(null);
  const [updating, setUpdating] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);

  useEffect(() => {
    // In real app, fetch from database using id
    setIssue(MOCK_ISSUE);
  }, [id]);

  useEffect(() => {
    const L = (window as any).L;
    if (L && issue && mapContainerRef.current && !mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current).setView([issue.lat, issue.lng], 16);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(mapRef.current);
      L.marker([issue.lat, issue.lng]).addTo(mapRef.current);
    }
  }, [issue]);

  const handleStatusUpdate = (newStatus: any) => {
    if (!issue) return;
    setUpdating(true);
    // Simulate API call
    setTimeout(() => {
      setIssue({ ...issue, status: newStatus });
      setUpdating(false);
      toast({
        title: "Status Updated",
        description: `Issue status changed to ${newStatus.replace("_", " ")}`,
      });
    }, 1000);
  };

  if (!issue) return null;

  return (
    <div className="min-h-screen bg-background">
      <Header isAdmin />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto">
          <Button variant="ghost" asChild className="mb-6 -ml-2 text-muted-foreground hover:text-primary">
            <Link href="/admin">
              <ArrowLeft className="mr-2 w-4 h-4" />
              Back to Dashboard
            </Link>
          </Button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <Card className="border-none shadow-md rounded-3xl overflow-hidden">
                <div className="relative h-[400px] w-full">
                  <Image src={issue.imageUrl} alt={issue.title} fill className="object-cover" />
                </div>
                <CardContent className="p-8">
                  <div className="flex flex-wrap items-center gap-4 mb-6">
                    <StatusBadge status={issue.status} />
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4 mr-1" />
                      {issue.createdAt}
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <User className="w-4 h-4 mr-1" />
                      {issue.reporter}
                    </div>
                  </div>
                  <h1 className="text-3xl font-bold mb-4">{issue.title}</h1>
                  <div className="space-y-4">
                    <div className="flex items-start gap-2">
                      <FileText className="w-5 h-5 text-primary mt-1" />
                      <p className="text-lg text-muted-foreground leading-relaxed">
                        {issue.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-md rounded-3xl overflow-hidden">
                <CardHeader className="bg-muted/30 px-8 py-4 border-b">
                  <CardTitle className="text-lg flex items-center">
                    <MapPin className="w-5 h-5 mr-2 text-primary" />
                    Exact Location
                  </CardTitle>
                </CardHeader>
                <div ref={mapContainerRef} className="h-[300px] w-full" />
              </Card>
            </div>

            <div className="space-y-8">
              <Card className="border-none shadow-xl rounded-3xl sticky top-24">
                <CardHeader className="p-8 pb-0">
                  <CardTitle className="text-xl">Update Progress</CardTitle>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                  <div className="space-y-3">
                    <Label>Current Status</Label>
                    <Select onValueChange={handleStatusUpdate} defaultValue={issue.status} disabled={updating}>
                      <SelectTrigger className="h-12 border-primary/20 focus:ring-primary">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PENDING">Pending Action</SelectItem>
                        <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                        <SelectItem value="RESOLVED">Resolved / Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="bg-muted/50 p-4 rounded-2xl border border-dashed border-muted-foreground/20">
                    <h4 className="text-sm font-bold mb-2 flex items-center">
                      <CheckCircle className="w-4 h-4 mr-1 text-primary" />
                      Next Step
                    </h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {issue.status === 'PENDING' && "Assign this task to the field team for inspection."}
                      {issue.status === 'IN_PROGRESS' && "Once repairs are confirmed, mark as resolved to notify the citizen."}
                      {issue.status === 'RESOLVED' && "This issue is successfully closed."}
                    </p>
                  </div>

                  <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary/10" disabled={updating}>
                    Notify Department
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}