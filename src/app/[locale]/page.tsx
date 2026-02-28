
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
import { useTranslations } from "next-intl";

function Navbar() {
  const t = useTranslations("LandingPage.Navbar");
  const navLinks = [
    { href: "#home", label: t('home') },
    { href: "#features", label: t('features') },
    { href: "#how-it-works", label: t('howItWorks') },
    { href: "/report", label: t('reportIssue') },
    { href: "/dashboard", label: t('trackIssue') },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
      <div className="container mx-auto flex h-20 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/tn-logo.png"
            alt={t('tnLogoAlt')}
            width={48}
            height={48}
            className="h-12 w-12"
          />
          <span className="text-xl font-bold text-primary tracking-tight" dangerouslySetInnerHTML={{ __html: t.raw('siteTitle') }}>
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
            <Link href="/login">{t('login')}</Link>
          </Button>
        </div>

        <div className="md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon">
                <Menu className="h-6 w-6" />
                <span className="sr-only">{t('openMenu')}</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <div className="flex flex-col gap-6 p-6">
                <Link href="/" className="flex items-center gap-2 mb-4">
                   <Image
                    src="/tn-logo.png"
                    alt={t('tnLogoAlt')}
                    width={40}
                    height={40}
                  />
                  <span className="font-bold text-primary" dangerouslySetInnerHTML={{ __html: t.raw('siteTitleMobile') }}></span>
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
                  <Link href="/login">{t('login')}</Link>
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
    const t = useTranslations("LandingPage.Hero");
    return (
        <section id="home" className="relative bg-background py-20 md:py-32">
            <div className="container mx-auto px-4 text-center">
                <div className="mb-8">
                     <Image
                        src="/tn-logo.png"
                        alt={t('logoAlt')}
                        width={100}
                        height={100}
                        className="mx-auto"
                    />
                </div>
                <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-primary">
                    {t('title')}
                </h1>
                <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground">
                    {t('subtitle')}
                </p>
                <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
                    <Button asChild size="lg" className="h-14 text-lg rounded-xl">
                        <Link href="/report">
                            <Camera className="mr-2 h-5 w-5" /> {t('reportButton')}
                        </Link>
                    </Button>
                    <Button asChild size="lg" variant="outline" className="h-14 text-lg rounded-xl border-primary text-primary hover:bg-primary/10">
                        <Link href="/dashboard">
                            <CheckCircle className="mr-2 h-5 w-5" /> {t('trackButton')}
                        </Link>
                    </Button>
                </div>
            </div>
        </section>
    );
}

function FeaturesSection() {
  const t = useTranslations("LandingPage.Features");
  const features = [
    {
      icon: Camera,
      title: t('feature1.title'),
      description: t('feature1.description'),
    },
    {
      icon: CheckCircle,
      title: t('feature2.title'),
      description: t('feature2.description'),
    },
    {
      icon: ThumbsUp,
      title: t('feature3.title'),
      description: t('feature3.description'),
    },
  ];

  return (
    <section id="features" className="py-20 md:py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-primary">{t('title')}</h2>
          <p className="mt-2 text-lg text-muted-foreground">{t('subtitle')}</p>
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
    const t = useTranslations("LandingPage.HowItWorks");
    const steps = [
        {
            icon: Camera,
            title: t('step1.title'),
            description: t('step1.description'),
        },
        {
            icon: Upload,
            title: t('step2.title'),
            description: t('step2.description'),
        },
        {
            icon: ShieldCheck,
            title: t('step3.title'),
            description: t('step3.description'),
        },
    ];

    return (
        <section id="how-it-works" className="py-20 md:py-24 bg-background">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-primary">{t('title')}</h2>
                    <p className="mt-2 text-lg text-muted-foreground">{t('subtitle')}</p>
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
    const t = useTranslations("LandingPage.Footer");
    return (
        <footer className="bg-primary text-primary-foreground">
            <div className="container mx-auto px-4 py-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
                    <div>
                        <h3 className="font-bold text-lg mb-4">{t('siteTitle')}</h3>
                        <p className="text-sm text-primary-foreground/80">
                            {t('description')}
                        </p>
                    </div>
                    <div>
                        <h3 className="font-bold text-lg mb-4">{t('quickLinks')}</h3>
                        <ul className="space-y-2 text-sm">
                            <li><Link href="/report" className="text-primary-foreground/80 hover:text-white">{t('reportIssue')}</Link></li>
                            <li><Link href="/dashboard" className="text-primary-foreground/80 hover:text-white">{t('trackStatus')}</Link></li>
                            <li><Link href="/login" className="text-primary-foreground/80 hover:text-white">{t('adminLogin')}</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="font-bold text-lg mb-4">{t('contactUs')}</h3>
                        <ul className="space-y-2 text-sm">
                            <li className="flex items-center justify-center md:justify-start gap-2 text-primary-foreground/80">
                                <MapPin className="w-4 h-4"/> {t('address')}
                            </li>
                            <li className="flex items-center justify-center md:justify-start gap-2 text-primary-foreground/80">
                                <Mail className="w-4 h-4"/> {t('email')}
                            </li>
                            <li className="flex items-center justify-center md:justify-start gap-2 text-primary-foreground/80">
                                <Phone className="w-4 h-4"/> {t('phone')}
                            </li>
                        </ul>
                    </div>
                </div>
                 <div className="mt-12 border-t border-primary-foreground/20 pt-8 text-center text-sm text-primary-foreground/60">
                    <p>&copy; {new Date().getFullYear()} {t('copyright')}</p>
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

    