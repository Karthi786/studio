
"use client";

import { useEffect, useState, useRef } from "react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from "recharts";
import { 
  LayoutDashboard, AlertTriangle, CheckCircle2,
  TrendingUp, Map as MapIcon, BarChart3, ShieldAlert, Award, BrainCircuit, Sparkles, Building
} from "lucide-react";
import { calculateCleanlinessScore, calculateDepartmentPerformance } from "@/lib/priority-engine";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslations } from "next-intl";

const MOCK_ISSUES = [
  { id: "1", ward: "Ward 1", severity: 8, status: "PENDING", category: "Electricity", createdAt: "2024-03-20", lat: 9.9252, lng: 78.1198 },
  { id: "2", ward: "Ward 1", severity: 6, status: "IN_PROGRESS", category: "Waste Management", createdAt: "2024-03-18", lat: 9.9282, lng: 78.1178 },
  { id: "3", ward: "Ward 2", severity: 9, status: "PENDING", category: "Water Supply", createdAt: "2024-03-19", lat: 9.9152, lng: 78.1298 },
  { id: "4", ward: "Ward 3", severity: 4, status: "RESOLVED", category: "Roads", createdAt: "2024-03-15", lat: 9.9352, lng: 78.1098 },
  { id: "5", ward: "Ward 2", severity: 10, status: "PENDING", category: "Waste Management", createdAt: "2024-03-21", lat: 9.9182, lng: 78.1278 },
  { id: "6", ward: "Ward 4", severity: 7, status: "IN_PROGRESS", category: "Public Health", createdAt: "2024-03-17", lat: 9.9052, lng: 78.1198 },
];

const CATEGORY_DATA_RAW = [
  { nameKey: 'roads', value: 40, color: '#4CAF50' },
  { nameKey: 'waste-management', value: 80, color: '#2E7D32' },
  { nameKey: 'electricity', value: 30, color: '#DEFA8F' },
  { nameKey: 'water-supply', value: 20, color: '#2196F3' },
  { nameKey: 'law-and-order', value: 15, color: '#F44336' },
];

const DEPT_PERFORMANCE_RAW = [
  { name: 'corporation', resolved: 120, pending: 45, avgTime: 3.4 },
  { name: 'tneb', resolved: 45, pending: 5, avgTime: 1.8 },
  { name: 'police', resolved: 22, pending: 10, avgTime: 2.1 },
  { name: 'fire', resolved: 8, pending: 1, avgTime: 0.8 },
];

export default function CityDashboard() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const t = useTranslations("CityDashboard");
  const tCategories = useTranslations("Categories");
  const tAdminDashboard = useTranslations("AdminDashboard.departments");

  const DEPT_PERFORMANCE = DEPT_PERFORMANCE_RAW.map(d => ({
    name: tAdminDashboard(d.name as any),
    score: calculateDepartmentPerformance(d.resolved, d.pending, d.avgTime)
  })).sort((a, b) => b.score - a.score);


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
          radius: issue.severity * 30
        }).addTo(mapRef.current).bindPopup(`${issue.category} - Severity: ${issue.severity}`);
      });
    }
    
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [activeTab]);

  const stats = {
    total: 1248,
    active: 248,
    resolved: 1000,
    critical: 42,
    avgResolution: t('avgResolutionValue'),
    slaBreaches: 14,
  };

  const wardScores = [
    { ward: t('wards.ward1'), score: calculateCleanlinessScore(2, 1.5).score },
    { ward: t('wards.ward2'), score: calculateCleanlinessScore(5, 3.2).score },
    { ward: t('wards.ward3'), score: calculateCleanlinessScore(0, 0.8).score },
    { ward: t('wards.ward4'), score: calculateCleanlinessScore(3, 2.1).score },
  ].sort((a, b) => b.score - a.score);

  const categoryData = CATEGORY_DATA_RAW.map(c => ({...c, name: tCategories(c.nameKey as any)}));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header isAdmin isCityAdmin />
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-primary">{t('title')}</h1>
            <p className="text-muted-foreground">{t('description')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard title={t('stats.totalIssues')} value={stats.total} icon={<LayoutDashboard className="text-primary" />} />
          <StatCard title={t('stats.activeCritical')} value={stats.critical} icon={<AlertTriangle className="text-red-500" />} />
          <StatCard title={t('stats.slaBreaches')} value={stats.slaBreaches} icon={<ShieldAlert className="text-orange-500" />} />
          <StatCard title={t('stats.avgResolution')} value={stats.avgResolution} icon={<CheckCircle2 className="text-green-500" />} />
        </div>

        <Tabs defaultValue="overview" className="space-y-8" onValueChange={setActiveTab}>
          <TabsList className="bg-white border p-1 rounded-xl">
            <TabsTrigger value="overview" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white">{t('tabs.overview')}</TabsTrigger>
            <TabsTrigger value="performance" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white">{t('tabs.performance')}</TabsTrigger>
            <TabsTrigger value="heatmap" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white">{t('tabs.heatmap')}</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card className="border-none shadow-md rounded-2xl overflow-hidden">
                <CardHeader className="bg-white border-b">
                  <CardTitle className="text-lg flex items-center">
                    <BarChart3 className="w-5 h-5 mr-2 text-primary" />
                    {t('charts.issueDistribution')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 h-[300px] flex justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={categoryData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="border-none shadow-md rounded-2xl overflow-hidden">
                <CardHeader className="bg-white border-b">
                  <CardTitle className="text-lg flex items-center">
                    <Award className="w-5 h-5 mr-2 text-primary" />
                    {t('charts.cleanlinessScorecard')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                    {wardScores.map((ward, index) => (
                      <div key={ward.ward} className="flex items-center gap-4 mb-4">
                        <div className={`text-lg font-black ${index === 0 ? 'text-green-500' : index === 1 ? 'text-yellow-500' : 'text-orange-500'}`}>{index + 1}</div>
                        <div className="flex-1">
                            <div className="flex justify-between items-baseline">
                                <h4 className="font-bold text-muted-foreground">{ward.ward}</h4>
                                <span className={`text-lg font-black ${ward.score >= 90 ? 'text-green-600' : ward.score >= 70 ? 'text-yellow-600' : 'text-red-600'}`}>
                                    {ward.score}
                                </span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-1.5 mt-1">
                               <div className={`h-1.5 rounded-full ${ward.score >= 90 ? 'bg-green-500' : ward.score >= 70 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{width: `${ward.score}%`}}></div>
                            </div>
                        </div>
                      </div>
                    ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="performance">
            <Card className="border-none shadow-md rounded-2xl overflow-hidden">
              <CardHeader className="bg-white border-b">
                <CardTitle className="text-lg flex items-center">
                  <Building className="w-5 h-5 mr-2 text-primary" />
                  {t('charts.deptPerformance')}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={DEPT_PERFORMANCE} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                      <XAxis type="number" />
                      <YAxis dataKey="name" type="category" width={150} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="score" name={t('charts.performanceScore')} fill="#2E7D32" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="heatmap">
            <Card className="border-none shadow-md rounded-2xl overflow-hidden">
              <CardHeader className="bg-white border-b flex flex-row items-center justify-between">
                <CardTitle className="text-lg flex items-center">
                  <MapIcon className="w-5 h-5 mr-2 text-primary" />
                  {t('charts.heatmapTitle')}
                </CardTitle>
                <div className="flex gap-4">
                   <div className="flex items-center gap-1 text-xs"><div className="w-3 h-3 rounded-full bg-red-500"/> {t('charts.highSeverity')}</div>
                   <div className="flex items-center gap-1 text-xs"><div className="w-3 h-3 rounded-full bg-amber-500"/> {t('charts.mediumSeverity')}</div>
                </div>
              </CardHeader>
              <div ref={mapContainerRef} className="h-[500px] w-full" />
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

    