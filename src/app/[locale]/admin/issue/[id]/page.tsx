
"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import { Link, useRouter } from "@/navigation";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, MapPin, Calendar, User, CheckCircle, Camera, History, Verified } from "lucide-react";
import Image from "next/image";
import { StatusBadge } from "@/components/ui/status-badge";
import { useToast } from "@/hooks/use-toast";
import { Timeline, type TimelineEvent } from "@/components/ui/timeline";
import { format } from "date-fns";
import { MOCK_ISSUES, type MockIssue } from "@/lib/mock-data";
import { useTranslations } from "next-intl";


type IssueStatus = "PENDING" | "IN_PROGRESS" | "RESOLVED";

// Mock history for a given issue
const MOCK_HISTORY: TimelineEvent[] = [
    { id: '1', status: 'RESOLVED', timestamp: format(new Date(), "MMM d, yyyy, h:mm a"), descriptionKey: 'HistoryResolved' },
    { id: '2', status: 'IN_PROGRESS', timestamp: format(new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), "MMM d, yyyy, h:mm a"), descriptionKey: 'HistoryInProgress' },
    { id: '3', status: 'PENDING', timestamp: format(new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), "MMM d, yyyy, h:mm a"), descriptionKey: 'HistoryPending' },
].sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());


export default function AdminIssueDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();
  const t = useTranslations("AdminIssueDetail");
  const tHistory = useTranslations("AdminIssueDetail.History");
  const [issue, setIssue] = useState<MockIssue | null>(null);
  const [history, setHistory] = useState<TimelineEvent[]>([]);
  const [updating, setUpdating] = useState(false);
  const [proofImage, setProofImage] = useState<string | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);

  useEffect(() => {
    if (!id) return;

    const foundIssue = MOCK_ISSUES.find(i => i.id === id);
    if (foundIssue) {
        setIssue(foundIssue);
        if (foundIssue.status === 'RESOLVED') {
            setHistory(MOCK_HISTORY);
        } else {
             setHistory(MOCK_HISTORY.filter(h => h.status !== 'RESOLVED'));
        }
    } else {
        toast({ variant: "destructive", title: t('notFound') });
        router.push("/admin");
    }

  }, [id, router, toast, t]);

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

  const handleStatusUpdate = async (newStatus: IssueStatus) => {
    if (!issue) return;

    if (newStatus === "RESOLVED" && !proofImage && !issue.proofImageUrl) {
      toast({
        variant: "destructive",
        title: t('proofRequiredTitle'),
        description: t('proofRequiredDescription'),
      });
      return;
    }

    setUpdating(true);
    
    setTimeout(() => {
        try {
            setIssue(prev => prev ? { ...prev, status: newStatus } : null);
             toast({
                title: t('statusUpdatedTitle'),
                description: t('statusUpdatedDescription', { status: newStatus.replace("_", " ") }),
            });
        } catch (error) {
            console.error("Error updating status:", error);
            toast({ variant: "destructive", title: t('updateFailedTitle'), description: t('updateFailedDescription') });
        } finally {
            setUpdating(false);
        }
    }, 1000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      setProofImage(url);
    }
  };

  if (!issue) return <div className="flex justify-center items-center h-screen">{t('loading')}</div>;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header isAdmin />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <Button variant="ghost" asChild className="mb-6 -ml-2 text-muted-foreground hover:text-primary">
            <Link href="/admin">
              <ArrowLeft className="mr-2 w-4 h-4" />
              {t('backToDashboard')}
            </Link>
          </Button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8">
              <Card className="border-none shadow-md rounded-3xl overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-2">
                  <div className="relative h-[300px] border-r">
                    <div className="absolute top-4 left-4 z-10 bg-black/60 text-white text-[10px] font-bold px-2 py-1 rounded">{t('originalReport')}</div>
                    <Image src={issue.imageUrl} alt="Before" fill className="object-cover" />
                  </div>
                  <div className="relative h-[300px] bg-muted/30 flex items-center justify-center">
                    <div className="absolute top-4 left-4 z-10 bg-primary/80 text-white text-[10px] font-bold px-2 py-1 rounded">{t('resolutionProof')}</div>
                    {issue.status === "RESOLVED" || proofImage ? (
                      <Image src={issue.proofImageUrl || proofImage || ""} alt="After" fill className="object-cover" />
                    ) : (
                      <div className="text-center p-6">
                        <Camera className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">{t('proofImagePlaceholder')}</p>
                      </div>
                    )}
                    {issue.status === "RESOLVED" && (
                      <div className="absolute bottom-4 right-4 bg-green-500 text-white p-2 rounded-full shadow-lg">
                        <Verified className="w-6 h-6" />
                      </div>
                    )}
                  </div>
                </div>
                <CardContent className="p-8">
                  <div className="flex flex-wrap items-center gap-4 mb-6">
                    <StatusBadge status={issue.status} />
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4 mr-1" />
                      {format(new Date(issue.createdAt), "PPP")}
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <User className="w-4 h-4 mr-1" />
                      {issue.reporterName}
                    </div>
                  </div>
                  <h1 className="text-3xl font-bold mb-4">{issue.title}</h1>
                  <p className="text-lg text-muted-foreground leading-relaxed">
                    {issue.description}
                  </p>
                </CardContent>
              </Card>

              <Card className="border-none shadow-md rounded-3xl overflow-hidden">
                <CardHeader className="bg-muted/30 px-8 py-4 border-b">
                  <CardTitle className="text-lg flex items-center">
                    <MapPin className="w-5 h-5 mr-2 text-primary" />
                    {t('exactLocation')}
                  </CardTitle>
                </CardHeader>
                <div ref={mapContainerRef} className="h-[300px] w-full" />
              </Card>
            </div>

            <div className="lg:col-span-4 space-y-8">
              <Card className="border-none shadow-xl rounded-3xl">
                <CardHeader className="p-8 pb-0">
                  <CardTitle className="text-xl">{t('actionCenter')}</CardTitle>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                  <div className="space-y-3">
                    <Label>{t('changeStatus')}</Label>
                    <Select onValueChange={(value: IssueStatus) => handleStatusUpdate(value)} value={issue.status} disabled={updating}>
                      <SelectTrigger className="h-12 border-primary/20 focus:ring-primary">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PENDING">{t('statusPending')}</SelectItem>
                        <SelectItem value="IN_PROGRESS">{t('statusInProgress')}</SelectItem>
                        <SelectItem value="RESOLVED">{t('statusResolved')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {issue.status !== "RESOLVED" && (
                    <div className="space-y-3">
                      <Label>{t('uploadProof')}</Label>
                      <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-muted-foreground/20 rounded-2xl cursor-pointer hover:bg-muted/50 transition-colors">
                        {proofImage ? (
                          <div className="flex items-center gap-2 text-primary font-medium">
                            <CheckCircle className="w-5 h-5" />
                            {t('imageSelected')}
                          </div>
                        ) : (
                          <>
                            <Camera className="w-8 h-8 text-muted-foreground mb-2" />
                            <span className="text-xs text-muted-foreground">{t('clickToSelect')}</span>
                          </>
                        )}
                        <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                      </label>
                    </div>
                  )}

                  <div className="bg-muted/50 p-4 rounded-2xl border border-dashed border-muted-foreground/20">
                    <h4 className="text-sm font-bold mb-2 flex items-center">
                      <History className="w-4 h-4 mr-1 text-primary" />
                      {t('statusTimeline')}
                    </h4>
                    <Timeline events={history.map(h => ({...h, description: tHistory(h.descriptionKey as any)}))} />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

    