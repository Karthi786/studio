
"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import { Link } from "@/navigation";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, MapPin, Calendar, History, Verified, Star } from "lucide-react";
import Image from "next/image";
import { StatusBadge } from "@/components/ui/status-badge";
import { Timeline, type TimelineEvent } from "@/components/ui/timeline";
import { StarRating } from "@/components/ui/star-rating";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { CheckCircle2 } from "lucide-react";
import { MOCK_ISSUES, type MockIssue } from "@/lib/mock-data";
import { useTranslations } from "next-intl";

const MOCK_USER_ID = "user-citizen-123";

// Mock history for a given issue
const MOCK_HISTORY: TimelineEvent[] = [
    { id: '1', status: 'RESOLVED', timestamp: format(new Date(), "MMM d, yyyy, h:mm a"), descriptionKey: 'HistoryResolved' },
    { id: '2', status: 'IN_PROGRESS', timestamp: format(new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), "MMM d, yyyy, h:mm a"), descriptionKey: 'HistoryInProgress' },
    { id: '3', status: 'PENDING', timestamp: format(new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), "MMM d, yyyy, h:mm a"), descriptionKey: 'HistoryPending' },
].sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());


export default function UserIssueDetail() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const t = useTranslations("UserIssueDetail");
  const tHistory = useTranslations("AdminIssueDetail.History");
  const [issue, setIssue] = useState<MockIssue | null>(null);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasReviewed, setHasReviewed] = useState(false);
  const [history, setHistory] = useState<TimelineEvent[]>([]);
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
    }

  }, [id, toast, t]);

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

  const handleSubmitReview = async () => {
    if (rating === 0) {
      toast({
        variant: "destructive",
        title: t('ratingRequiredTitle'),
        description: t('ratingRequiredDescription'),
      });
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
        try {
            console.log("Review Submitted (demo):", { issueId: id, rating, review });
            setHasReviewed(true);
            toast({
                title: t('reviewSubmittedTitle'),
                description: t('reviewSubmittedDescription'),
            });
        } catch (error) {
            console.error("Error submitting review:", error);
            toast({ variant: "destructive", title: t('submissionFailed') });
        } finally {
            setIsSubmitting(false);
        }
    }, 1000);
  };

  if (!issue) return <div className="flex justify-center items-center h-screen">{t('loading')}</div>;
  
  const isReporter = issue.reporterId === MOCK_USER_ID;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <Button variant="ghost" asChild className="mb-6 -ml-2 text-muted-foreground hover:text-primary">
            <Link href="/dashboard">
              <ArrowLeft className="mr-2 w-4 h-4" />
              {t('backToReports')}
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
                  <div className="relative h-[300px] bg-muted/30">
                    <div className="absolute top-4 left-4 z-10 bg-primary/80 text-white text-[10px] font-bold px-2 py-1 rounded">{t('resolutionProof')}</div>
                    {issue.proofImageUrl ? (
                      <>
                        <Image src={issue.proofImageUrl} alt="After" fill className="object-cover" />
                        <div className="absolute bottom-4 right-4 bg-green-500 text-white p-2 rounded-full shadow-lg">
                          <Verified className="w-6 h-6" />
                        </div>
                      </>
                    ) : (
                      <div className="h-full flex items-center justify-center p-6 text-center">
                        <p className="text-sm text-muted-foreground italic">{t('resolutionInProgress')}</p>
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
                  </div>
                  <h1 className="text-3xl font-bold mb-4">{issue.title}</h1>
                  <p className="text-lg text-muted-foreground leading-relaxed mb-8">
                    {issue.description}
                  </p>

                  {issue.status === "RESOLVED" && isReporter && !hasReviewed && (
                    <div className="bg-primary/5 p-8 rounded-3xl border border-primary/10">
                      <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <Star className="text-primary fill-primary w-5 h-5" />
                        {t('ratePerformance')}
                      </h3>
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <Label>{t('yourRating')}</Label>
                          <StarRating rating={rating} onRatingChange={setRating} />
                        </div>
                        <div className="space-y-2">
                          <Label>{t('feedbackLabel')}</Label>
                          <Textarea 
                            placeholder={t('feedbackPlaceholder')}
                            className="bg-white"
                            value={review}
                            onChange={(e) => setReview(e.target.value)}
                          />
                        </div>
                        <Button onClick={handleSubmitReview} disabled={isSubmitting} className="w-full h-12 rounded-xl">
                          {isSubmitting ? t('submitting') : t('submitReview')}
                        </Button>
                      </div>
                    </div>
                  )}

                  {hasReviewed && (
                    <div className="bg-green-50 p-6 rounded-2xl border border-green-200 flex items-center gap-4">
                      <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                        <CheckCircle2 className="text-white w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-bold text-green-800">{t('reviewSubmittedTitle')}</h4>
                        <p className="text-sm text-green-600">{t('reviewSubmittedDescription')}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="border-none shadow-md rounded-3xl overflow-hidden">
                <CardHeader className="bg-muted/30 px-8 py-4 border-b">
                  <CardTitle className="text-lg flex items-center">
                    <MapPin className="w-5 h-5 mr-2 text-primary" />
                    {t('location')}
                  </CardTitle>
                </CardHeader>
                <div ref={mapContainerRef} className="h-[300px] w-full" />
              </Card>
            </div>

            <div className="lg:col-span-4 space-y-8">
              <Card className="border-none shadow-md rounded-3xl overflow-hidden sticky top-24">
                <CardHeader className="bg-muted/30 px-8 py-4 border-b">
                  <CardTitle className="text-lg flex items-center">
                    <History className="w-5 h-5 mr-2 text-primary" />
                    {t('activityTimeline')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-8">
                   <Timeline events={history.map(h => ({...h, description: tHistory(h.descriptionKey as any)}))} />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

    