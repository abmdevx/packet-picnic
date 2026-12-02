import { Link } from "react-router-dom";
import { ArrowUpRight, Mail } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa6";

import Logo from "@/components/brand/Logo";

const linkClass =
  "text-sm text-muted-foreground transition-colors hover:text-brand-deep";

const Footer = () => {
  return (
    <footer className="border-t bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Link to="/" className="inline-flex" aria-label="Packet Picnic home">
              <Logo className="h-14" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
              Simple file sharing: upload a file, get a link, send it anywhere.
            </p>

            <div className="mt-6 flex items-center gap-2">
              <SocialLink href="https://github.com/abmdevx" label="GitHub">
                <FaGithub className="size-4" />
              </SocialLink>
              <SocialLink
                href="https://www.linkedin.com/in/abdullah-bin-mughira/"
                label="LinkedIn"
              >
                <FaLinkedin className="size-4" />
              </SocialLink>
              <SocialLink href="mailto:abdullahbuttdevx@gmail.com" label="Email">
                <Mail className="size-4" />
              </SocialLink>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-brand-navy">Product</h3>
            <div className="mt-4 flex flex-col gap-3">
              <a href="#features" className={linkClass}>Features</a>
              <a href="#how-it-works" className={linkClass}>How it works</a>
              <Link to="/login" className={linkClass}>Get started</Link>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-brand-navy">Connect</h3>
            <div className="mt-4 flex flex-col gap-3">
              <a
                href="https://github.com/abmdevx/packet-picnic"
                target="_blank"
                rel="noopener noreferrer"
                className={`group inline-flex items-center gap-1.5 ${linkClass}`}
              >
                GitHub repository
                <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
              <a href="mailto:abdullahbuttdevx@gmail.com" className={linkClass}>
                Contact
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Packet Picnic. All rights reserved.</span>
          <span>Built with React & TypeScript</span>
        </div>
      </div>
    </footer>
  );
};

const SocialLink = ({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={label}
    className="flex size-9 items-center justify-center rounded-lg border text-muted-foreground transition-colors hover:border-brand-sky/60 hover:bg-accent hover:text-brand-deep"
  >
    {children}
  </a>
);

export default Footer;
