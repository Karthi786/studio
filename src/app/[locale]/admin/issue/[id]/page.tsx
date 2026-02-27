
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
import { db } from "@/lib/firebase";
import { doc, onSnapshot, updateDoc, serverTimestamp, collection, addDoc, Timestamp } from "firebase/firestore";
import { format } from "date-fns";

type IssueStatus = "PENDING" | "IN_PROGRESS" | "RESOLVED";

type Issue = {
  id: string;
  title: string;
  description: string;
  category: string;
  status: IssueStatus;
  createdAt: Timestamp;
  imageUrl: string;
  proofImageUrl?: string;
  lat: number;
  lng: number;
  reporterName: string;
};

export default function AdminIssueDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();
  const [issue, setIssue] = useState<Issue | null>(null);
  const [history, setHistory] = useState<TimelineEvent[]>([]);
  const [updating, setUpdating] = useState(false);
  const [proofImage, setProofImage] = useState<string | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);

  useEffect(() => {
    if (!id) return;

    const issueRef = doc(db, "issues", id);
    const unsubscribeIssue = onSnapshot(issueRef, (docSnap) => {
      if (docSnap.exists()) {
        setIssue({ id: docSnap.id, ...docSnap.data() } as Issue);
      } else {
        toast({ variant: "destructive", title: "Issue not found" });
        router.push("/admin");
      }
    });

    const historyRef = collection(db, `statusLogs`);
    const unsubscribeHistory = onSnapshot(historyRef, (querySnapshot) => {
        const logs: TimelineEvent[] = [];
        querySnapshot.forEach((doc) => {
            if(doc.data().issueId === id) {
              const data = doc.data();
              logs.push({
                id: doc.id,
                status: data.newStatus,
                timestamp: data.timestamp ? format(data.timestamp.toDate(), "MMM d, yyyy, h:mm a") : "N/A",
                description: `Status changed to ${data.newStatus.replace("_", " ")}`
              });
            }
        });
        setHistory(logs.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    });


    return () => {
      unsubscribeIssue();
      unsubscribeHistory();
    };
  }, [id, router, toast]);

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
        title: "Proof Required",
        description: "Please upload a photo proof to resolve this issue.",
      });
      return;
    }

    setUpdating(true);
    const issueRef = doc(db, "issues", id);

    try {
      const updateData: any = {
        status: newStatus,
        updatedAt: serverTimestamp(),
      };
      if (newStatus === "RESOLVED") {
        updateData.resolvedAt = serverTimestamp();
        // In a real app, upload proofImage to Firebase Storage and get URL
        updateData.proofImageUrl = proofImage || issue.proofImageUrl;
      }
      
      await updateDoc(issueRef, updateData);

      // Log the status change
      await addDoc(collection(db, "statusLogs"), {
          issueId: id,
          previousStatus: issue.status,
          newStatus: newStatus,
          changedBy: "admin-user", // In real app, use auth.currentUser.uid
          timestamp: serverTimestamp()
      });
      
      toast({
        title: "Status Updated",
        description: `Issue status changed to ${newStatus.replace("_", " ")}`,
      });
    } catch (error) {
      console.error("Error updating status:", error);
      toast({ variant: "destructive", title: "Update failed", description: "Could not update the issue status." });
    } finally {
      setUpdating(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      setProofImage(url);
    }
  };

  if (!issue) return <div className="flex justify-center items-center h-screen">Loading...</div>;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header isAdmin />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <Button variant="ghost" asChild className="mb-6 -ml-2 text-muted-foreground hover:text-primary">
            <Link href="/admin">
              <ArrowLeft className="mr-2 w-4 h-4" />
              Back to Dashboard
            </Link>
          </Button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8">
              <Card className="border-none shadow-md rounded-3xl overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-2">
                  <div className="relative h-[300px] border-r">
                    <div className="absolute top-4 left-4 z-10 bg-black/60 text-white text-[10px] font-bold px-2 py-1 rounded">ORIGINAL REPORT</div>
                    <Image src={issue.imageUrl} alt="Before" fill className="object-cover" />
                  </div>
                  <div className="relative h-[300px] bg-muted/30 flex items-center justify-center">
                    <div className="absolute top-4 left-4 z-10 bg-primary/80 text-white text-[10px] font-bold px-2 py-1 rounded">RESOLUTION PROOF</div>
                    {issue.status === "RESOLVED" || proofImage ? (
                      <Image src={issue.proofImageUrl || proofImage || ""} alt="After" fill className="object-cover" />
                    ) : (
                      <div className="text-center p-6">
                        <Camera className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">Proof image will appear here</p>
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
                      {issue.createdAt ? format(issue.createdAt.toDate(), "PPP") : "N/A"}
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
                    Exact Location
                  </CardTitle>
                </CardHeader>
                <div ref={mapContainerRef} className="h-[300px] w-full" />
              </Card>
            </div>

            <div className="lg:col-span-4 space-y-8">
              <Card className="border-none shadow-xl rounded-3xl">
                <CardHeader className="p-8 pb-0">
                  <CardTitle className="text-xl">Action Center</CardTitle>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                  <div className="space-y-3">
                    <Label>Change Status</Label>
                    <Select onValueChange={(value: IssueStatus) => handleStatusUpdate(value)} value={issue.status} disabled={updating}>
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

                  {issue.status !== "RESOLVED" && (
                    <div className="space-y-3">
                      <Label>Upload Resolution Proof</Label>
                      <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-muted-foreground/20 rounded-2xl cursor-pointer hover:bg-muted/50 transition-colors">
                        {proofImage ? (
                          <div className="flex items-center gap-2 text-primary font-medium">
                            <CheckCircle className="w-5 h-5" />
                            Image Selected
                          </div>
                        ) : (
                          <>
                            <Camera className="w-8 h-8 text-muted-foreground mb-2" />
                            <span className="text-xs text-muted-foreground">Click to select photo</span>
                          </>
                        )}
                        <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                      </label>
                    </div>
                  )}

                  <div className="bg-muted/50 p-4 rounded-2xl border border-dashed border-muted-foreground/20">
                    <h4 className="text-sm font-bold mb-2 flex items-center">
                      <History className="w-4 h-4 mr-1 text-primary" />
                      Status Timeline
                    </h4>
                    <Timeline events={history} />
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
