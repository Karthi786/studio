
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Leaf, LogOut, PlusCircle, BarChart3, LayoutDashboard } from "lucide-react";
import { useRouter } from "next/navigation";

interface HeaderProps {
  isAdmin?: boolean;
  isCityAdmin?: boolean;
}

export function Header({ isAdmin = false, isCityAdmin = false }: HeaderProps) {
  const router = useRouter();

  const handleLogout = () => {
    router.push("/login");
  };

  const homeLink = isCityAdmin ? "/city-dashboard" : isAdmin ? "/admin" : "/dashboard";

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-white/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href={homeLink} className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Leaf className="text-white w-5 h-5" />
          </div>
          <span className="text-xl font-bold text-primary tracking-tight">CleanMadurai</span>
          {isCityAdmin && <span className="text-[10px] bg-accent px-2 py-0.5 rounded-full font-bold ml-2">CITY INTELLIGENCE</span>}
          {!isCityAdmin && isAdmin && <span className="text-[10px] bg-secondary px-2 py-0.5 rounded-full font-bold ml-2">DEPT ADMIN</span>}
        </Link>
        <div className="flex items-center gap-2">
          {isCityAdmin && (
            <Button asChild variant="ghost" className="hidden sm:flex text-muted-foreground hover:text-primary">
              <Link href="/admin">
                <LayoutDashboard className="mr-2 w-4 h-4" />
                Dept Board
              </Link>
            </Button>
          )}
          {!isAdmin && (
            <Button asChild variant="outline" className="hidden sm:flex border-primary text-primary hover:bg-primary/10">
              <Link href="/report">
                <PlusCircle className="mr-2 w-4 h-4" />
                Report Issue
              </Link>
            </Button>
          )}
          <Button variant="ghost" size="icon" onClick={handleLogout} className="text-muted-foreground hover:text-destructive">
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
