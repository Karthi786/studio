
"use client";

import { useEffect, useState, useRef } from "react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, Legend 
} from "recharts";
import { 
  LayoutDashboard, AlertTriangle, CheckCircle2, Clock, 
  TrendingUp, Map as MapIcon, BarChart3, ShieldAlert, Award, BrainCircuit, Sparkles
} from "lucide-react";
import { calculateCleanlinessScore } from "@/lib/priority-engine";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Mock data for City Admin
const MOCK_ISSUES = [
  { id: "1", ward: "Ward 1", severity: 8, status: "PENDING", category: "Electricity", createdAt: "2024-03-20", lat: 9.9252, lng: 78.1198 },
  { id: "2", ward: "Ward 1", severity: 6, status: "IN_PROGRESS", category: "Waste Management", createdAt: "2024-03-18", lat: 9.9282, lng: 78.1178 },
  { id: "3", ward: "Ward 2", severity: 9, status: "PENDING", category: "Water Supply", createdAt: "2024-03-19", lat: 9.9152, lng: 78.1298 },
  { id: "4", ward: "Ward 3", severity: 4, status: "RESOLVED", category: "Roads", createdAt: "2024-03-15", lat: 9.9352, lng: 78.1098 },
  { id: "5", ward: "Ward 2", severity: 10, status: "PENDING", category: "Waste Management", createdAt: "2024-03-21", lat: 9.9182, lng: 78.1278 },
  { id: "6", ward: "Ward 4", severity: 7, status: "IN_PROGRESS", category: "Public Health", createdAt: "2024-03-17", lat: 9.9052, lng: 78.1198 },
];

const CATEGORY_DATA = [
  { name: 'Roads', value: 400, color: '#4CAF50' },
  { name: 'Waste', value: 300, color: '#2E7D32' },
  { name: 'Electricity', value: 300, color: '#DEFA8F' },
  { name: 'Water', value: 200, color: '#2196F3' },
];

const WEEKLY_TREND = [
  { name: 'Mon', issues: 12 },
  { name: 'Tue', issues: 19 },
  { name: 'Wed', issues: 15 },
  { name: 'Thu', issues: 22 },
  { name: 'Fri', issues: 30 },
  { name: 'Sat', issues: 10 },
  { name: 'Sun', issues: 8 },
];

const DEPT_PERFORMANCE = [
  { name: 'Electrical', resolution: 2.1, rating: 4.5, sla: 95 },
  { name: 'Waste', resolution: 3.4, rating: 3.8, sla: 82 },
  { name: 'Roads', resolution: 5.2, rating: 4.2, sla: 78 },
  { name: 'Water', resolution: 1.8, rating: 4.7, sla: 98 },
];

export default function CityDashboard() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    const L = (window as any).L;
    if (L && mapContainerRef.current && !mapRef.current && activeTab === "heatmap") {
      mapRef.current = L.map(mapContainerRef.current).setView([9.9252, 78.1198], 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(mapRef.current);

      MOCK_ISSUES.forEach(issue => {
        const color = issue.severity >= 8 ? '#ef4444' : issue.severity >= 5 ? '#f59e0b' : '#10b981';
        L.circle([issue.lat, issue.lng], {
          color: color,
          fillColor: color,
          fillOpacity: 0.5,
          radius: issue.severity * 50
        }).addTo(mapRef.current).bindPopup(`${issue.category} - Severity: ${issue.severity}`);
      });

      // Add Predicted Hotspot Overlay
      L.circle([9.9200, 78.1250], {
        color: '#7c3aed',
        fillColor: '#7c3aed',
        fillOpacity: 0.2,
        radius: 800,
        dashArray: '5, 10'
      }).addTo(mapRef.current).bindPopup(`<b>Predicted Surge Area</b><br/>High probability of waste accumulation next 48h.`);
    }
    
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [activeTab]);

  const stats = {
    total: 124,
    active: 48,
    resolved: 76,
    critical: 12,
    avgResolution: "2.8 Days",
    slaBreaches: 4,
    predictionConfidence: "89%"
  };

  const wardScores = [
    { ward: "Ward 1", score: calculateCleanlinessScore(2, 1.5).score },
    { ward: "Ward 2", score: calculateCleanlinessScore(5, 3.2).score },
    { ward: "Ward 3", score: calculateCleanlinessScore(0, 0.8).score },
    { ward: "Ward 4", score: calculateCleanlinessScore(3, 2.1).score },
  ].sort((a, b) => b.score - a.score);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header isAdmin isCityAdmin />
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-primary">City Intelligence Dashboard</h1>
            <p className="text-muted-foreground">Predictive urban governance and resource modeling</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="bg-accent/20 text-primary border-primary/20 font-bold px-3 py-1 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              AI PREDICTIONS ACTIVE
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard title="Total Volume" value={stats.total} icon={<LayoutDashboard className="text-primary" />} />
          <StatCard title="Critical (Alert)" value={stats.critical} icon={<AlertTriangle className="text-red-500" />} />
          <StatCard title="SLA Compliance" value="94.2%" icon={<ShieldAlert className="text-green-500" />} />
          <StatCard title="AI Accuracy" value={stats.predictionConfidence} icon={<BrainCircuit className="text-purple-500" />} />
        </div>

        <Tabs defaultValue="overview" className="space-y-8" onValueChange={setActiveTab}>
          <TabsList className="bg-white border p-1 rounded-xl">
            <TabsTrigger value="overview" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white">Overview</TabsTrigger>
            <TabsTrigger value="heatmap" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white">Predictive Heatmap</TabsTrigger>
            <TabsTrigger value="departments" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white">Audit</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card className="border-none shadow-md rounded-2xl overflow-hidden">
                <CardHeader className="bg-white border-b">
                  <CardTitle className="text-lg flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2 text-primary" />
                    Civic Reporting Trends
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={WEEKLY_TREND}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="issues" stroke="#2E7D32" strokeWidth={3} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="border-none shadow-md rounded-2xl overflow-hidden">
                <CardHeader className="bg-white border-b">
                  <CardTitle className="text-lg flex items-center">
                    <BarChart3 className="w-5 h-5 mr-2 text-primary" />
                    Waste Composition Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 h-[300px] flex justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={CATEGORY_DATA}
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {CATEGORY_DATA.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card className="border-none shadow-md rounded-2xl overflow-hidden">
              <CardHeader className="bg-white border-b">
                <CardTitle className="text-lg flex items-center">
                  <Award className="w-5 h-5 mr-2 text-primary" />
                  Ward Cleanliness Scorecard
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {wardScores.map((ward) => (
                    <div key={ward.ward} className="bg-muted/30 p-6 rounded-2xl text-center border">
                      <h4 className="font-bold text-muted-foreground mb-2">{ward.ward}</h4>
                      <div className={`text-4xl font-black mb-2 ${ward.score >= 90 ? 'text-green-600' : ward.score >= 70 ? 'text-yellow-600' : 'text-red-600'}`}>
                        {ward.score}
                      </div>
                      <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">INDEX</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="heatmap">
            <Card className="border-none shadow-md rounded-2xl overflow-hidden">
              <CardHeader className="bg-white border-b flex flex-row items-center justify-between">
                <CardTitle className="text-lg flex items-center">
                  <MapIcon className="w-5 h-5 mr-2 text-primary" />
                  Predictive Hotspot Visualization
                </CardTitle>
                <div className="flex gap-4">
                   <div className="flex items-center gap-1 text-xs"><div className="w-3 h-3 rounded-full bg-red-500"/> Current Alert</div>
                   <div className="flex items-center gap-1 text-xs"><div className="w-3 h-3 rounded-full bg-purple-500 opacity-40"/> AI Predicted Zone</div>
                </div>
              </CardHeader>
              <div ref={mapContainerRef} className="h-[500px] w-full" />
            </Card>
          </TabsContent>

          <TabsContent value="departments">
            <Card className="border-none shadow-md rounded-2xl overflow-hidden">
              <CardHeader className="bg-white border-b">
                <CardTitle className="text-lg flex items-center">
                  <ShieldAlert className="w-5 h-5 mr-2 text-primary" />
                  SLA & Performance Audit
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={DEPT_PERFORMANCE}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" />
                      <YAxis yAxisId="left" orientation="left" stroke="#2E7D32" />
                      <YAxis yAxisId="right" orientation="right" stroke="#2196F3" />
                      <Tooltip />
                      <Legend />
                      <Bar yAxisId="left" dataKey="sla" name="SLA Compliance %" fill="#2E7D32" radius={[4, 4, 0, 0]} />
                      <Bar yAxisId="right" dataKey="rating" name="Citizen Rating (Avg)" fill="#2196F3" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function StatCard({ title, value, icon }: { title: string; value: string | number; icon: React.ReactNode }) {
  return (
    <Card className="border-none shadow-sm rounded-2xl hover:shadow-md transition-shadow">
      <CardContent className="p-6 flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-muted/50 flex items-center justify-center">
          {icon}
        </div>
        <div>
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
