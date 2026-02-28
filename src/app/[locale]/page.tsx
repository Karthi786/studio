
"use client";

import { Link } from "@/navigation";
import Image from "next/image";
import {
  Camera,
  CheckCircle,
  ThumbsUp,
  Upload,
  ShieldCheck,
  Menu,
  Phone,
  Mail,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const navLinks = [
  { href: "#home", label: "Home" },
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "/report", label: "Report Issue" },
  { href: "/dashboard", label: "Track Issue" },
];

function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
      <div className="container mx-auto flex h-20 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/tn-logo.png"
            alt="Tamil Nadu Logo"
            width={48}
            height={48}
            className="h-12 w-12"
          />
          <span className="text-xl font-bold text-primary tracking-tight">
            Tamil Nadu<br/>Civic Connect
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <Button asChild>
            <Link href="/login">Login</Link>
          </Button>
        </div>

        <div className="md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <div className="flex flex-col gap-6 p-6">
                <Link href="/" className="flex items-center gap-2 mb-4">
                   <Image
                    src="/tn-logo.png"
                    alt="Tamil Nadu Logo"
                    width={40}
                    height={40}
                  />
                  <span className="font-bold text-primary">TN Civic Connect</span>
                </Link>
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    className="text-lg font-medium text-muted-foreground hover:text-primary"
                  >
                    {link.label}
                  </Link>
                ))}
                <Button asChild className="mt-4">
                  <Link href="/login">Login</Link>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}


function HeroSection() {
    return (
        <section id="home" className="relative bg-background py-20 md:py-32">
            <div className="container mx-auto px-4 text-center">
                <div className="mb-8">
                     <Image
                        src="/tn-logo.png"
                        alt="Tamil Nadu Government Logo"
                        width={100}
                        height={100}
                        className="mx-auto"
                    />
                </div>
                <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-primary">
                    Clean Tamil Nadu, Smart Tamil Nadu
                </h1>
                <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground">
                    Report civic issues instantly and help build a better Tamil Nadu. Your voice matters in making our state cleaner and more efficient.
                </p>
                <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
                    <Button asChild size="lg" className="h-14 text-lg rounded-xl">
                        <Link href="/report">
                            <Camera className="mr-2 h-5 w-5" /> Report an Issue
                        </Link>
                    </Button>
                    <Button asChild size="lg" variant="outline" className="h-14 text-lg rounded-xl border-primary text-primary hover:bg-primary/10">
                        <Link href="/dashboard">
                            <CheckCircle className="mr-2 h-5 w-5" /> Track Complaint
                        </Link>
                    </Button>
                </div>
            </div>
        </section>
    );
}

function FeaturesSection() {
  const features = [
    {
      icon: Camera,
      title: "Report with Photo",
      description: "Easily capture and upload a photo of the civic issue. A picture is worth a thousand words.",
    },
    {
      icon: CheckCircle,
      title: "Track Complaint Status",
      description: "Stay updated on the progress of your complaint from 'Pending' to 'Resolved' in real-time.",
    },
    {
      icon: ThumbsUp,
      title: "Support & Increase Priority",
      description: "Support existing complaints to increase their visibility and priority for faster resolution.",
    },
  ];

  return (
    <section id="features" className="py-20 md:py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-primary">Key Features</h2>
          <p className="mt-2 text-lg text-muted-foreground">A platform designed for transparency and efficiency.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="p-8 bg-background rounded-2xl shadow-md hover:shadow-lg transition-shadow border border-primary/10">
              <div className="flex items-center justify-center h-16 w-16 bg-primary text-white rounded-full mb-6">
                <feature.icon className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorksSection() {
    const steps = [
        {
            icon: Camera,
            title: "Step 1: Capture Issue",
            description: "Find a civic issue? Just open our app and click a photo.",
        },
        {
            icon: Upload,
            title: "Step 2: Upload & Submit",
            description: "Add a brief description, confirm the location, and submit your report in seconds.",
        },
        {
            icon: ShieldCheck,
            title: "Step 3: Department Resolves",
            description: "The concerned department is notified and takes action to resolve the issue.",
        },
    ];

    return (
        <section id="how-it-works" className="py-20 md:py-24 bg-background">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-primary">How It Works</h2>
                    <p className="mt-2 text-lg text-muted-foreground">A simple three-step process for a cleaner city.</p>
                </div>
                <div className="relative">
                    <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-primary/20 -translate-y-1/2"></div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
                        {steps.map((step, index) => (
                            <div key={index} className="text-center flex flex-col items-center">
                                <div className="flex items-center justify-center h-24 w-24 bg-white border-4 border-primary rounded-full mb-6 z-10 shadow-lg">
                                    <step.icon className="h-10 w-10 text-primary" />
                                </div>
                                <h3 className="text-xl font-bold text-foreground mb-2">{step.title}</h3>
                                <p className="text-muted-foreground">{step.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}

function Footer() {
    return (
        <footer className="bg-primary text-primary-foreground">
            <div className="container mx-auto px-4 py-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
                    <div>
                        <h3 className="font-bold text-lg mb-4">Tamil Nadu Civic Connect</h3>
                        <p className="text-sm text-primary-foreground/80">
                            An initiative to bridge the gap between citizens and the government for a cleaner, smarter Tamil Nadu.
                        </p>
                    </div>
                    <div>
                        <h3 className="font-bold text-lg mb-4">Quick Links</h3>
                        <ul className="space-y-2 text-sm">
                            <li><Link href="/report" className="text-primary-foreground/80 hover:text-white">Report an Issue</Link></li>
                            <li><Link href="/dashboard" className="text-primary-foreground/80 hover:text-white">Track Status</Link></li>
                            <li><Link href="/login" className="text-primary-foreground/80 hover:text-white">Admin Login</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="font-bold text-lg mb-4">Contact Us</h3>
                        <ul className="space-y-2 text-sm">
                            <li className="flex items-center justify-center md:justify-start gap-2 text-primary-foreground/80">
                                <MapPin className="w-4 h-4"/> Chennai, Tamil Nadu, India
                            </li>
                            <li className="flex items-center justify-center md:justify-start gap-2 text-primary-foreground/80">
                                <Mail className="w-4 h-4"/> contact@tn.gov.in
                            </li>
                            <li className="flex items-center justify-center md:justify-start gap-2 text-primary-foreground/80">
                                <Phone className="w-4 h-4"/> 1800-XXXX-XXXX
                            </li>
                        </ul>
                    </div>
                </div>
                 <div className="mt-12 border-t border-primary-foreground/20 pt-8 text-center text-sm text-primary-foreground/60">
                    <p>&copy; {new Date().getFullYear()} Government of Tamil Nadu. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
}

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white font-body">
      <Navbar />
      <main className="flex-grow">
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
      </main>
      <Footer />
    </div>
  );
}

    
