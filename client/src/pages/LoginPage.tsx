import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Link2, Loader2, UploadCloud, Zap } from "lucide-react";
import { toast } from "sonner";

import Logo from "@/components/brand/Logo";
import { PacketTrail } from "@/components/brand/Packets";
import { useAuth } from "@/hooks/useAuth";

const LoginPage = () => {
  const googleButtonRef = useRef<HTMLDivElement>(null);
  const googleInitialized = useRef(false);

  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const loginRef = useRef(login);
  useEffect(() => {
    loginRef.current = login;
  }, [login]);

  const [ready, setReady] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) navigate("/dashboard", { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    const init = () => {
      if (!window.google || !googleButtonRef.current || googleInitialized.current)
        return;

      window.google.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        callback: async (response) => {
          setError(null);
          setSigningIn(true);
          try {
            await loginRef.current(response.credential);
            navigate("/dashboard", { replace: true });
          } catch (err) {
            console.error("Google login failed:", err);
            setSigningIn(false);
            setError("We couldn't sign you in. Please try again.");
            toast.error("Sign-in failed");
          }
        },
      });

      const width = Math.min(
        360,
        Math.max(240, googleButtonRef.current.parentElement?.clientWidth ?? 320)
      );

      window.google.accounts.id.renderButton(googleButtonRef.current, {
        type: "standard",
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "pill",
        logo_alignment: "left",
        width,
      });

      googleInitialized.current = true;
      setReady(true);
    };

    // The Google script loads async, so wait for it if it isn't there yet
    if (window.google) {
      init();
      return;
    }
    let tries = 0;
    const timer = setInterval(() => {
      tries++;
      if (window.google) {
        clearInterval(timer);
        init();
      } else if (tries > 60) {
        clearInterval(timer);
        setUnavailable(true);
      }
    }, 100);
    return () => clearInterval(timer);
  }, [navigate]);

  return (
    <main className="grid min-h-dvh lg:grid-cols-[1fr_minmax(0,1.05fr)]">
      {/* Sign-in */}
      <div className="relative flex flex-col justify-center px-6 py-16 sm:px-12">
        <Link
          to="/"
          className="absolute left-6 top-6 inline-flex items-center gap-2 rounded-lg text-sm font-medium text-muted-foreground outline-none transition-colors hover:text-brand-navy focus-visible:ring-3 focus-visible:ring-ring/40 sm:left-12"
        >
          <ArrowLeft className="size-4" /> Back to home
        </Link>

        <div className="mx-auto w-full max-w-sm">
          <Logo variant="full" className="mx-auto mb-10 h-28 sm:h-32" />

          <h1 className="text-center text-2xl font-extrabold text-brand-navy">
            Sign in to Packet Picnic
          </h1>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            Continue with Google to upload and share your files.
          </p>

          <div className="mt-8 flex min-h-11 justify-center">
            {!ready && !unavailable && (
              <div
                aria-hidden="true"
                className="h-10 w-full max-w-[320px] animate-pulse rounded-full bg-secondary"
              />
            )}
            <div
              ref={googleButtonRef}
              className={signingIn ? "pointer-events-none opacity-50" : ""}
            />
          </div>

          <div aria-live="polite" className="mt-4 min-h-5 text-center text-sm">
            {signingIn && (
              <span className="inline-flex items-center gap-2 text-muted-foreground">
                <Loader2 className="size-4 animate-spin" /> Signing you in
              </span>
            )}
            {error && <span className="text-destructive">{error}</span>}
            {unavailable && (
              <span className="text-destructive">
                Google sign-in didn't load. Check your connection and refresh
                the page.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Brand panel */}
      <aside className="bg-brand-navy-gradient relative hidden overflow-hidden text-white lg:flex lg:flex-col lg:justify-center lg:px-16">
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-24 size-96 rounded-full bg-brand-sky/20 blur-3xl"
        />
        <PacketTrail className="absolute left-16 top-16 scale-150" />

        <div className="relative max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
            Upload. Share. Access.
          </h2>
          <p className="mt-4 text-base leading-7 text-white/75">
            One link per file. No attachments to squeeze, no accounts needed to
            download.
          </p>

          <ul className="mt-10 space-y-5">
            {[
              [UploadCloud, "Drag in files", "Drop several at once and watch each one travel."],
              [Link2, "Copy the link", "Every file gets its own shareable link."],
              [Zap, "Send it anywhere", "Anyone with the link can download it."],
            ].map(([Icon, title, text]) => {
              const I = Icon as typeof Zap;
              return (
                <li key={title as string} className="flex gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-brand-sky">
                    <I className="size-5" />
                  </span>
                  <span>
                    <span className="block text-sm font-bold">{title as string}</span>
                    <span className="block text-sm text-white/65">{text as string}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>
    </main>
  );
};

export default LoginPage;
