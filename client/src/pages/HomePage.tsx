import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  FileArchive,
  FileImage,
  FileText,
  Link2,
  Lock,
  MousePointerClick,
  Share2,
  UploadCloud,
  Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import Footer from "@/components/Footer";
import Logo from "@/components/brand/Logo";
import { PacketProgress, PacketTrail } from "@/components/brand/Packets";
import { useAuth } from "@/hooks/useAuth";

const HomePage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <main className="min-h-dvh overflow-x-hidden bg-background">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" aria-label="Packet Picnic home">
            <Logo className="h-12" />
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm font-semibold text-muted-foreground transition-colors hover:text-brand-navy">
              Features
            </a>
            <a href="#how-it-works" className="text-sm font-semibold text-muted-foreground transition-colors hover:text-brand-navy">
              How it works
            </a>
          </div>

          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button>
                  Open dashboard <ArrowRight />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login" className="hidden sm:block">
                  <Button variant="ghost">Log in</Button>
                </Link>
                <Link to="/login">
                  <Button>
                    Get started <ArrowRight />
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section id="home" className="relative isolate">
        <div aria-hidden="true" className="pp-dots absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        <div aria-hidden="true" className="absolute -right-32 -top-24 -z-10 size-[34rem] rounded-full bg-brand-sky/20 blur-3xl" />

        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1fr_1.05fr] lg:gap-10 lg:py-28">
          <div className="text-center lg:text-left">
            <h1 className="text-balance text-4xl font-extrabold leading-[1.05] tracking-tight text-brand-navy sm:text-6xl">
              Share files with one link.
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-muted-foreground lg:mx-0">
              Packet Picnic stores your files in the cloud and gives each one
              its own link. Drag a file in, copy the link, send it anywhere.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <Link to={isAuthenticated ? "/dashboard" : "/login"}>
                <Button size="lg" className="w-full sm:w-auto">
                  {isAuthenticated ? "Open dashboard" : "Start sharing"}
                  <ArrowRight />
                </Button>
              </Link>
              <a href="#how-it-works">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  See how it works
                </Button>
              </a>
            </div>

            <p className="mt-5 text-sm text-muted-foreground">
              Sign in with Google. No setup.
            </p>
          </div>

          <HeroDemo />
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t bg-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-tight text-brand-navy sm:text-4xl">
              Built around your files
            </h2>
            <p className="mt-4 leading-7 text-muted-foreground">
              Everything you need to get a file from your device to someone
              else, and nothing that gets in the way.
            </p>
          </div>

          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border bg-border shadow-card md:grid-cols-3">
            <Feature
              icon={<UploadCloud className="size-5" />}
              title="Drag, drop, done"
              text="Drop several files at once. Each one uploads with live progress and gets its own link."
            />
            <Feature
              icon={<Share2 className="size-5" />}
              title="One link per file"
              text="Copy a unique link and send it anywhere. Anyone with it can download the file."
            />
            <Feature
              icon={<Lock className="size-5" />}
              title="Trash with a way back"
              text="Deleted files wait in Trash until you restore them or delete them for good."
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-t">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-tight text-brand-navy sm:text-4xl">
              Upload. Share. Access.
            </h2>
            <p className="mt-4 leading-7 text-muted-foreground">
              Three steps, and the last one is done by the person you send it to.
            </p>
          </div>

          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              [MousePointerClick, "Upload", "Choose files or drop them onto your dashboard."],
              [Link2, "Share", "Copy the link Packet Picnic creates for each file."],
              [Zap, "Access", "Anyone with the link opens the page and downloads."],
            ].map(([Icon, title, text], i) => {
              const I = Icon as typeof Zap;
              return (
                <li key={title as string} className="relative rounded-2xl border bg-card p-6 shadow-card">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-brand-gradient text-white">
                      <I className="size-5" />
                    </span>
                    <span className="text-sm font-bold text-muted-foreground">Step {i + 1}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-brand-navy">{title as string}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{text as string}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Closing call to action */}
      <section className="px-4 pb-20 sm:px-6 sm:pb-24">
        <div className="bg-brand-navy-gradient relative mx-auto max-w-7xl overflow-hidden rounded-3xl px-6 py-14 text-center text-white sm:px-12 sm:py-16">
          <div aria-hidden="true" className="absolute -right-20 -top-24 size-80 rounded-full bg-brand-sky/25 blur-3xl" />
          <PacketTrail animated className="relative mx-auto mb-6" />
          <h2 className="relative text-3xl font-extrabold tracking-tight sm:text-4xl">
            Ready to send your first file?
          </h2>
          <p className="relative mx-auto mt-3 max-w-lg text-white/75">
            Sign in and your dashboard is ready for its first upload.
          </p>
          <Link to={isAuthenticated ? "/dashboard" : "/login"} className="relative mt-8 inline-block">
            <Button size="lg" className="bg-white bg-none text-brand-navy shadow-none hover:bg-white hover:brightness-95">
              {isAuthenticated ? "Open dashboard" : "Start sharing"} <ArrowRight />
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
};

const Feature = ({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) => (
  <div className="bg-card p-7">
    <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-brand-bright">
      {icon}
    </span>
    <h3 className="mt-6 text-lg font-bold text-brand-navy">{title}</h3>
    <p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p>
  </div>
);

/* One orchestrated moment: a file travels as packets, then its link appears. */
const HeroDemo = () => {
  const [tick, setTick] = useState(0);
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => setTick((v) => (v >= 42 ? 0 : v + 1)), 120);
    return () => clearInterval(t);
  }, [reduced]);

  const progress = reduced ? 100 : Math.min(100, tick * 4);
  const done = progress >= 100;
  const host = typeof window !== "undefined" ? window.location.host : "packetpicnic";

  return (
    <div className="relative mx-auto w-full max-w-lg">
      <PacketTrail animated className="absolute bottom-24 right-full mr-3 hidden lg:flex" />

      <div className="space-y-3">
        {[
          [FileText, "quarterly-report.pdf", "2.4 MB"],
          [FileImage, "team-photo.jpg", "5.1 MB"],
        ].map(([Icon, name, size]) => {
          const I = Icon as typeof FileText;
          return (
            <div
              key={name as string}
              className="mx-4 flex items-center gap-3 rounded-xl border bg-white/80 p-3 opacity-80 shadow-card backdrop-blur"
            >
              <span className="flex size-9 items-center justify-center rounded-lg bg-brand-deep/10 text-brand-deep">
                <I className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-brand-navy">{name as string}</span>
                <span className="block text-xs text-muted-foreground">{size as string} · Shared</span>
              </span>
              <Link2 className="size-4 text-brand-bright" />
            </div>
          );
        })}

        <div className="rounded-2xl border bg-white p-5 shadow-pop">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-brand-navy/10 text-brand-navy">
              <FileArchive className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-brand-navy">brand-assets.zip</p>
              <p className="text-xs text-muted-foreground tabular-nums">
                84.2 MB · {done ? "Uploaded" : `Uploading ${progress}%`}
              </p>
            </div>
          </div>

          <PacketProgress value={progress} className="mt-4" label="Demo upload" />

          <div className="mt-4 h-12">
            {done && (
              <div className="flex animate-rise items-center gap-3 rounded-xl bg-accent px-3 py-2.5">
                <Link2 className="size-4 shrink-0 text-brand-deep" />
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-brand-deep">
                  {host}/files/k7Xp2m
                </span>
                <span className="rounded-md bg-white px-2 py-1 text-xs font-bold text-brand-navy shadow-card">
                  Copy
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
