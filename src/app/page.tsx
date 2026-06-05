"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { Progress } from "@/components/ui/progress";

function AuthLoader() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (user) {
        router.push("/dashboard");
      } else {
        router.push("/login");
      }
    }
  }, [user, loading, router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background space-y-4 p-8">
      <h1 className="text-2xl font-headline font-bold text-primary animate-pulse">Nucleus CMS</h1>
      <Progress value={45} className="w-[200px]" />
      <p className="text-sm text-muted-foreground">Initializing secure environment...</p>
    </div>
  );
}

export default function Home() {
  return (
    <AuthProvider>
      <AuthLoader />
    </AuthProvider>
  );
}