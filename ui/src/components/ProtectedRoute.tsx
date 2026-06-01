"use client";

import { ReactNode, useEffect } from "react";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";

interface ProtectedProps {
  children: ReactNode;
  roles?: string[];
}

export default function ProtectedRoute({ children, roles }: ProtectedProps) {
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    if (roles && !roles.includes(user?.role || "")) {
      router.push("/unauthorized");
    }
  }, [isAuthenticated, user, roles, router]);

  if (!isAuthenticated) {
    return null;
  }

  if (roles && !roles.includes(user?.role || "")) {
    return null;
  }

  return <>{children}</>;
}
