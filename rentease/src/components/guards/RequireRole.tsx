"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, UserRole } from "@/components/providers/AuthProvider";

export default function RequireRole({
  role,
  children,
}: {
  role: UserRole;
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      if (role === "owner" && user.role !== "owner") {
        router.replace("/renter/dashboard");
      }
      if (role === "renter" && user.role !== "renter") {
        router.replace("/owner/dashboard");
      }
    }
  }, [loading, role, router, user]);

  if (loading) return <div className="p-6">Loading...</div>;
  if (!user) return null;
  if (user.role !== role) return null;
  return <>{children}</>;
}
