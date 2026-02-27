
"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Camera, MapPin, Loader2, ArrowLeft, BrainCircuit } from "lucide-react";
import Link from "next/link";
import { calculateSeverity } from "@/lib/priority-engine";

const CATEGORIES = ["Roads", "Waste Management", "Electricity", "Water Supply", "Public Health", "Other"];

export default function ReportPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [category, setCategory] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [severityPreview, setSeverityPreview] = useState<number | null>(null);
  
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

  // Update severity preview as user types
  useEffect(() => {
    if (category && description.length > 10) {
      const score = calculateSeverity(category, description);
      setSeverityPreview(score);
    } else {
      setSeverityPreview(null);
    }
  }, [category, description]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // In real implementation:
    // const severityScore = calculateSeverity(category, description);
    // await addDoc(collection(db, 'issues'), { ...form, severityScore, priorityScore: severityScore, repostCount: 0, isEscalated: false });

    setTimeout(() => {
      setLoading(false);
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
              Back to Dashboard
            </Link>
          </Button>

          <Card className="border-none shadow-xl rounded-3xl overflow-hidden">
            <CardHeader className="bg-primary text-white p-8">
              <CardTitle className="text-2xl font-bold flex items-center justify-between">
                Report an Issue
                {severityPreview !== null && (
                  <div className="text-xs bg-white/20 px-3 py-1 rounded-full flex items-center gap-1">
                    <BrainCircuit className="w-3 h-3" />
                    AI Analyzing Severity...
                  </div>
                )}
              </CardTitle>
              <CardDescription className="text-white/80">Help us identify civic problems in your neighborhood.</CardDescription>
            </CardHeader>
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">What's the issue?</Label>
                  <Input id="title" placeholder="e.g. Large pothole near Central Mall" required />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select onValueChange={setCategory} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat.toLowerCase().replace(" ", "-")}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Provide more details about the problem..."
                    className="min-h-[120px]"
                    required
                    onChange={(e) => setDescription(e.target.value)}
                  />
                  {severityPreview !== null && (
                    <p className="text-xs text-muted-foreground flex items-center mt-1">
                      <span className="font-bold text-primary mr-1">Estimated Severity: {severityPreview}/10</span> 
                      (Based on category and description urgency)
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Photo Evidence</Label>
                  <div className="border-2 border-dashed border-muted-foreground/20 rounded-2xl p-8 text-center hover:border-primary/50 transition-colors cursor-pointer bg-muted/30">
                    <Camera className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Click to upload or drag and drop</p>
                    <input type="file" className="hidden" accept="image/*" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1 text-primary" />
                    Detected Location
                  </Label>
                  <div 
                    ref={mapContainerRef} 
                    className="h-[250px] bg-muted rounded-2xl overflow-hidden border"
                  >
                    {!location && (
                      <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Detecting location...
                      </div>
                    )}
                  </div>
                </div>

                <Button type="submit" className="w-full h-12 text-lg rounded-xl" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 w-5 h-5 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Report"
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
