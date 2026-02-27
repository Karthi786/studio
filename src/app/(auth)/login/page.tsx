
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Leaf, Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    const email = (e.target as any).email.value;
    
    // Simulate auth logic with role redirection
    setTimeout(() => {
      if (email.includes("cityadmin")) {
        router.push("/city-dashboard");
      } else if (email.includes("admin")) {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    }, 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-md space-y-4">
        <Card className="shadow-xl border-none">
          <CardHeader className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 bg-primary rounded-full flex items-center justify-center mb-2">
              <Leaf className="text-white w-6 h-6" />
            </div>
            <CardTitle className="text-2xl font-bold text-primary">CleanMadurai</CardTitle>
            <CardDescription>Enter your credentials to access your civic portal</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="name@example.com" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" required />
              </div>
              <Button type="submit" className="w-full h-12 text-lg" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </Button>
              <div className="text-center text-sm text-muted-foreground pt-2">
                Don't have an account?{" "}
                <Link href="/register" className="text-primary font-semibold hover:underline">
                  Register now
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>

        <Alert className="bg-white border-primary/20">
          <Info className="h-4 w-4" />
          <AlertTitle>Demo Hint</AlertTitle>
          <AlertDescription className="text-xs">
            Use <b>cityadmin@madurai.gov</b> for Intelligence Dashboard.<br/>
            Use <b>admin@madurai.gov</b> for Department Admin dashboard.
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}
