"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isOwner, isRenter, signOut } = useAuth();

  const dashboardHref = isOwner ? "/owner/dashboard" : "/renter/dashboard";

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex h-14 items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href={dashboardHref} className="text-lg font-semibold text-blue-600">
              RentEase
            </Link>
            <Link
              href={dashboardHref}
              className={`text-sm hover:text-blue-600 ${pathname?.startsWith("/owner") || pathname?.startsWith("/renter") ? "text-blue-600" : "text-gray-600"}`}
            >
              Dashboard
            </Link>
            <Link
              href="/about"
              className={`text-sm hover:text-blue-600 ${pathname === "/about" ? "text-blue-600" : "text-gray-600"}`}
            >
              About
            </Link>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <span className="text-xs text-gray-500 hidden sm:block">{user.email}</span>
                <button
                  onClick={async () => {
                    await signOut();
                    router.push("/login");
                  }}
                  className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-800 px-3 py-1.5 rounded"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link href="/login" className="text-sm text-blue-600">
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
