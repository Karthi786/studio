
"use client";

import { useState, useEffect, useRef } from "react";
import { Link, useRouter } from "@/navigation";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Camera, MapPin, Loader2, ArrowLeft, BrainCircuit, Sparkles, CheckCircle, ShieldAlert } from "lucide-react";
import { analyzeIssue, type AnalyzeIssueOutput } from "@/ai/flows/analyze-issue-flow";
import { useToast } from "@/hooks/use-toast";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { getDownloadURL, ref, uploadString } from "firebase/storage";
import { db, storage } from "@/lib/firebase";

const CATEGORIES = ["roads", "waste-management", "electricity", "water-supply", "public-health", "fire-hazard", "law-and-order", "other"];
const CATEGORY_DISPLAY: Record<string, string> = {
  "roads": "Roads",
  "waste-management": "Waste Management",
  "electricity": "Electricity",
  "water-supply": "Water Supply",
  "public-health": "Public Health",
  "fire-hazard": "Fire Hazard",
  "law-and-order": "Law and Order",
  "other": "Other"
};

const categoryToDepartment: Record<string, string> = {
  "roads": "corporation",
  "waste-management": "corporation",
  "water-supply": "corporation",
  "public-health": "corporation",
  "electricity": "tneb",
  "fire-hazard": "fire",
  "law-and-order": "police",
  "other": "corporation" 
};


const validateAndReadImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!file) {
      return reject("No file selected.");
    }
    // Allow standard image formats
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      return reject("Invalid file type. Please upload a JPG, PNG, or WEBP image.");
    }
    // Match server action limit of 10MB
    if (file.size > 10 * 1024 * 1024) { 
      return reject("File is too large. Please upload an image under 10MB.");
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (reader.result) {
        resolve(reader.result as string);
      } else {
        reject("Failed to read file.");
      }
    };
    reader.onerror = () => {
      reject("Error reading file.");
    };
    reader.readAsDataURL(file);
  });
};


export default function ReportPage() {
  const router = useRouter();
  const { toast } = useToast();
  const t = useTranslations("Common");
  const [submitting, setSubmitting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [category, setCategory] = useState<string>("");
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [photoDataUri, setPhotoDataUri] = useState<string | null>(null);
  const [aiData, setAiData] = useState<AnalyzeIssueOutput | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [lastAnalysisTime, setLastAnalysisTime] = useState(0);
  
  const mapRef = useRef<any>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        setLocation({ lat: latitude, lng: longitude });
      }, () => {
        // Fallback on error/denial
        setLocation({ lat: 9.9252, lng: 78.1198 });
      });
    } else {
        // Fallback for browsers without geolocation
        setLocation({ lat: 9.9252, lng: 78.1198 });
    }
  }, []);

  useEffect(() => {
    const L = (window as any).L;
    if (L && location && mapContainerRef.current && !mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current).setView([location.lat, location.lng], 15);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(mapRef.current);
      L.marker([location.lat, location.lng]).addTo(mapRef.current);
    }
  }, [location]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    setPhotoDataUri(null);
    setAiData(null);

    const file = e.target.files?.[0];
    if (file) {
        try {
            const dataUri = await validateAndReadImage(file);
            setPhotoDataUri(dataUri);
        } catch (error: any) {
            const errorMessage = typeof error === 'string' ? error : "An unknown error occurred during file validation.";
            setFileError(errorMessage);
            toast({
                variant: "destructive",
                title: "Invalid File",
                description: errorMessage,
            });
        }
    }
  };
  
  const handleAiAnalyze = async () => {
    if (Date.now() - lastAnalysisTime < 10000) {
      toast({
        variant: "destructive",
        title: "Rate Limit Active",
        description: "Please wait 10 seconds between analysis requests.",
      });
      return;
    }

    if (!photoDataUri || !description) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please provide both a photo and a brief description for AI analysis.",
      });
      return;
    }

    setLastAnalysisTime(Date.now());
    setAnalyzing(true);
    setAiData(null);
    
    try {
      const analysisPromise = analyzeIssue({ photoDataUri, description });
      
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Analysis timed out after 20 seconds.")), 20000)
      );

      const result = await Promise.race([analysisPromise, timeoutPromise]) as AnalyzeIssueOutput;
      
      setAiData(result);
      
      const aiCategory = result.wasteType.toLowerCase().replace(/\s+/g, '-');
      const matchedCategory = CATEGORIES.find(c => c === aiCategory);
      if (matchedCategory) {
        setCategory(matchedCategory);
      }

      if (result.aiSummary.includes("temporarily unavailable")) {
        toast({
          variant: "destructive",
          title: "AI Service Busy",
          description: "The AI analysis service is currently under heavy load. Please try again in a moment or select a category manually.",
        });
      } else {
        toast({
          title: "AI Analysis Complete",
          description: `Detected: ${result.wasteType} (Confidence: ${Math.round(result.confidence * 100)}%)`,
        });
      }

    } catch (error: any) {
      console.error("AI Analysis Error:", error);
      let errorMessage = "Could not reach the intelligence service. Please try again or select a category manually.";
      if (error.message?.includes("timed out")) {
          errorMessage = "The AI analysis is taking too long to respond. Please try again later or select a category manually.";
      }
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: errorMessage,
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category || !photoDataUri || !title || !description || !location) {
       toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please fill all fields, select a category, and upload a photo.",
      });
      return;
    }
    
    setSubmitting(true);
    
    const assignedDepartment = categoryToDepartment[category] || "corporation";

    try {
      const imageRef = ref(storage, `issues/${Date.now()}-${Math.random().toString(36).substring(2)}`);
      const uploadResult = await uploadString(imageRef, photoDataUri, 'data_url');
      const imageUrl = await getDownloadURL(uploadResult.ref);

      await addDoc(collection(db, "issues"), {
        title,
        description,
        category,
        departmentAssigned,
        imageUrl: imageUrl,
        lat: location.lat,
        lng: location.lng,
        ward: 'Ward X', // Placeholder
        status: "PENDING",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        reporterId: "user-citizen-123", // MOCK USER ID
        reporterName: "Citizen User",
        repostCount: 0,
        severityScore: aiData?.suggestedSeverity || 5, // Default severity
        isAnomaly: aiData?.isAnomaly || false,
      });

      toast({
          title: "Report Submitted!",
          description: `Your issue has been successfully submitted for review.`
      });
      router.push("/dashboard");

    } catch (error: any) {
        console.error("Submission Error:", error);
        toast({ 
            variant: "destructive", 
            title: "Submission Failed", 
            description: `Could not save your report. Please try again. Details: ${error.message}`
        });
    } finally {
        setSubmitting(false);
    }
  };
  
  const canAnalyze = photoDataUri && description && !analyzing;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Button variant="ghost" asChild className="mb-6 -ml-2 text-muted-foreground hover:text-primary">
            <Link href="/dashboard">
              <ArrowLeft className="mr-2 w-4 h-4" />
              Back to {t('Dashboard')}
            </Link>
          </Button>

          <Card className="border-none shadow-xl rounded-3xl overflow-hidden">
            <CardHeader className="bg-primary text-white p-8">
              <CardTitle className="text-2xl font-bold flex items-center justify-between">
                {t('ReportIssue')}
                {(analyzing || aiData) && (
                  <div className="text-xs bg-white/20 px-3 py-1 rounded-full flex items-center gap-1">
                    <BrainCircuit className="w-3 h-3" />
                    {analyzing ? "AI Processing..." : "AI Assisted"}
                  </div>
                )}
              </CardTitle>
              <CardDescription className="text-white/80">Intelligent civic reporting powered by CleanMadurai AI.</CardDescription>
            </CardHeader>
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Issue Summary</Label>
                  <Input id="title" placeholder="e.g. Large pothole near Central Mall" required onChange={(e) => setTitle(e.target.value)} value={title} />
                </div>

                <div className="space-y-2">
                  <Label>Photo Evidence</Label>
                  {photoDataUri ? (
                    <div className="relative rounded-2xl overflow-hidden h-48 border">
                      <img src={photoDataUri} alt="Preview" className="w-full h-full object-cover" />
                      <Button 
                        type="button" 
                        variant="destructive" 
                        size="sm" 
                        className="absolute top-2 right-2 h-8 px-2"
                        onClick={() => { setPhotoDataUri(null); setAiData(null); }}
                      >
                        Change
                      </Button>
                    </div>
                  ) : (
                    <label className={cn(
                      "border-2 border-dashed border-muted-foreground/20 rounded-2xl p-8 text-center hover:border-primary/50 transition-colors cursor-pointer bg-muted/30 flex flex-col items-center",
                      fileError && "border-destructive hover:border-destructive/50"
                    )}>
                      <Camera className="w-12 h-12 text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">Tap to capture or upload a photo</p>
                      <span className="text-xs text-muted-foreground/80 mt-1">PNG, JPG, WEBP up to 10MB</span>
                      <input type="file" className="hidden" accept="image/png, image/jpeg, image/webp" capture="environment" onChange={handlePhotoUpload} />
                    </label>
                  )}
                  {fileError && <p className="text-sm text-destructive font-medium">{fileError}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Detailed Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Provide more details about the problem for better AI analysis..."
                    className="min-h-[100px]"
                    required
                    onChange={(e) => setDescription(e.target.value)}
                    value={description}
                  />
                </div>

                <Button 
                  type="button" 
                  variant="secondary" 
                  className="w-full py-6 border-dashed border-2 border-primary/20"
                  onClick={handleAiAnalyze}
                  disabled={!canAnalyze}
                >
                  {analyzing ? (
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  ) : (
                    <Sparkles className="w-5 h-5 mr-2 text-primary" />
                  )}
                  {analyzing ? "Analyzing Image..." : "Run AI Validation & Classification"}
                </Button>

                {aiData && (
                  <div className={cn(
                    "bg-accent/10 border p-4 rounded-2xl space-y-3 transition-all",
                     aiData.isAnomaly ? "border-destructive/50 bg-destructive/5" : "border-accent/30"
                  )}>
                    <div className={cn("flex items-center justify-between text-xs font-bold uppercase tracking-widest", aiData.isAnomaly ? "text-destructive" : "text-primary")}>
                      <span className="flex items-center"><BrainCircuit className="w-3 h-3 mr-1" /> AI Insights</span>
                       {aiData.isAnomaly ? (
                         <span className="flex items-center"><ShieldAlert className="w-3 h-3 mr-1" /> Potential Anomaly</span>
                       ) : (
                         <span className="flex items-center"><CheckCircle className="w-3 h-3 mr-1 text-green-600" /> Looks Good</span>
                       )}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white/50 p-2 rounded-lg">
                        <p className="text-[10px] text-muted-foreground">AUTO-CATEGORY</p>
                        <p className="font-bold text-sm capitalize">{aiData.wasteType}</p>
                      </div>
                      <div className="bg-white/50 p-2 rounded-lg">
                        <p className="text-[10px] text-muted-foreground">AUTO-SEVERITY</p>
                        <p className="font-bold text-sm">{aiData.suggestedSeverity}/10</p>
                      </div>
                    </div>
                    <p className="text-xs italic text-muted-foreground">"{aiData.aiSummary}"</p>
                    {aiData.isAnomaly && (
                      <div className="text-xs text-destructive/80 font-medium p-2 bg-destructive/10 rounded-md mt-2">
                          <span className="font-bold">Warning:</span> The AI suspects this image might be a stock photo, a screenshot, or not a real-world photo. Please proceed only if you are sure it's genuine.
                      </div>
                    )}
                  </div>
                )}
                
                <div className="space-y-2">
                  <Label htmlFor="category">Final Category (Confirm or Correct)</Label>
                  <Select onValueChange={setCategory} value={category} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {CATEGORY_DISPLAY[cat]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1 text-primary" />
                    Location
                  </Label>
                  <div 
                    ref={mapContainerRef} 
                    className="h-[200px] bg-muted rounded-2xl overflow-hidden border"
                  >
                    {!location && (
                      <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Detecting location...
                      </div>
                    )}
                  </div>
                </div>

                <Button type="submit" className="w-full h-14 text-lg rounded-xl shadow-lg hover:shadow-primary/20 transition-all" disabled={submitting || analyzing}>
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 w-5 h-5 animate-spin" />
                      Submitting Report...
                    </>
                  ) : (
                    "Confirm & Submit"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
