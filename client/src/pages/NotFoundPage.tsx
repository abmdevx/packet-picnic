import { ArrowLeft, Home } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import Logo from "@/components/brand/Logo";
import { PacketTrail } from "@/components/brand/Packets";

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <main className="pp-dots flex min-h-dvh items-center justify-center bg-background px-4">
      <div className="w-full max-w-md text-center">
        <Logo className="mx-auto mb-10 h-14" />

        <div className="flex items-center justify-center gap-4">
          <PacketTrail className="scale-150" />
          <h1 className="text-brand-gradient text-8xl font-extrabold tracking-tighter">
            404
          </h1>
        </div>

        <h2 className="mt-4 text-xl font-bold text-brand-navy">
          This page didn't make it
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          The page you're looking for doesn't exist or has moved.
        </p>

        <div className="mt-7 flex justify-center gap-2">
          <Button onClick={() => navigate("/")}>
            <Home /> Go home
          </Button>
          <Button variant="outline" onClick={() => navigate(-1)}>
            <ArrowLeft /> Go back
          </Button>
        </div>
      </div>
    </main>
  );
};

export default NotFoundPage;
