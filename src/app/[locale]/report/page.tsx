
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
import { Camera, MapPin, Loader2, ArrowLeft, BrainCircuit, Sparkles, CheckCircle } from "lucide-react";
import { calculateSeverity } from "@/lib/priority-engine";
import { analyzeIssue, type AnalyzeIssueOutput } from "@/ai/flows/analyze-issue-flow";
import { useToast } from "@/hooks/use-toast";
import { useTranslations } from "next-intl";

const CATEGORIES = ["Roads", "Waste Management", "Electricity", "Water Supply", "Public Health", "Fire Hazard", "Law and Order", "Other"];

const categoryToDepartment: Record<string, string> = {
  'roads': 'corporation',
  'waste-management': 'corporation',
  'electricity': 'tneb',
  'water-supply': 'corporation',
  'public-health': 'corporation',
  'fire-hazard': 'fire',
  'law-and-order': 'police',
  'other': 'corporation'
};

export default function ReportPage() {
  const router = useRouter();
  const { toast } = useToast();
  const t = useTranslations("Common");
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [category, setCategory] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [photoDataUri, setPhotoDataUri] = useState<string | null>(null);
  const [aiData, setAiData] = useState<AnalyzeIssueOutput | null>(null);
  
  const mapRef = useRef<any>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        setLocation({ lat: latitude, lng: longitude });
      });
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
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoDataUri(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAiAnalyze = async () => {
    if (!photoDataUri || !description) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please provide both a photo and a brief description for AI analysis.",
      });
      return;
    }

    setAnalyzing(true);
    try {
      const result = await analyzeIssue({ photoDataUri, description });
      setAiData(result);
      // Auto-select category based on AI
      const aiCategory = result.wasteType.toLowerCase().replace(/\s+/g, '-');
      if (CATEGORIES.map(c => c.toLowerCase().replace(' ', '-')).includes(aiCategory)) {
        setCategory(aiCategory);
      }
      
      toast({
        title: "AI Analysis Complete",
        description: `Detected: ${result.wasteType} (Confidence: ${Math.round(result.confidence * 100)}%)`,
      });
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: "Could not reach the intelligence service. Please select category manually.",
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category) {
       toast({
        variant: "destructive",
        title: "Category Required",
        description: "Please select an issue category.",
      });
      return;
    }

    setLoading(true);
    
    const assignedDepartment = categoryToDepartment[category];
    console.log("Assigned Department:", assignedDepartment);

    // In production, this would save to Firestore with the aiData and department metadata
    setTimeout(() => {
      setLoading(false);
      toast({
        title: "Report Submitted!",
        description: `Your issue has been assigned to the ${assignedDepartment} department.`
      });
      router.push("/dashboard");
    }, 2000);
  };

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
                  <Input id="title" placeholder="e.g. Large pothole near Central Mall" required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select onValueChange={setCategory} value={category} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat.toLowerCase().replace(/\s+/g, '-')}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Detailed Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Provide more details about the problem..."
                    className="min-h-[120px]"
                    required
                    onChange={(e) => setDescription(e.target.value)}
                  />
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
                    <label className="border-2 border-dashed border-muted-foreground/20 rounded-2xl p-8 text-center hover:border-primary/50 transition-colors cursor-pointer bg-muted/30 flex flex-col items-center">
                      <Camera className="w-12 h-12 text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">Click to upload photo evidence</p>
                      <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                    </label>
                  )}
                </div>

                {photoDataUri && description && !aiData && (
                  <Button 
                    type="button" 
                    variant="secondary" 
                    className="w-full py-6 border-dashed border-2 border-primary/20"
                    onClick={handleAiAnalyze}
                    disabled={analyzing}
                  >
                    {analyzing ? (
                      <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    ) : (
                      <Sparkles className="w-5 h-5 mr-2 text-primary" />
                    )}
                    {analyzing ? "Analyzing with AI..." : "Enhance with AI Classification"}
                  </Button>
                )}

                {aiData && (
                  <div className="bg-accent/10 border border-accent/30 p-4 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-primary">
                      <span className="flex items-center"><BrainCircuit className="w-3 h-3 mr-1" /> AI Insights</span>
                      <span className="flex items-center"><CheckCircle className="w-3 h-3 mr-1 text-green-600" /> Verified</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white/50 p-2 rounded-lg">
                        <p className="text-[10px] text-muted-foreground">WASTE TYPE</p>
                        <p className="font-bold text-sm capitalize">{aiData.wasteType}</p>
                      </div>
                      <div className="bg-white/50 p-2 rounded-lg">
                        <p className="text-[10px] text-muted-foreground">SEVERITY</p>
                        <p className="font-bold text-sm">{aiData.suggestedSeverity}/10</p>
                      </div>
                    </div>
                    <p className="text-xs italic text-muted-foreground">"{aiData.aiSummary}"</p>
                  </div>
                )}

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

                <Button type="submit" className="w-full h-14 text-lg rounded-xl shadow-lg hover:shadow-primary/20 transition-all" disabled={loading}>
                  {loading ? (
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
