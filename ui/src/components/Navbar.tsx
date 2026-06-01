"use client";

import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  // Render placeholder pada server-side untuk avoid hydration mismatch
  if (!mounted) {
    return (
      <nav className="bg-blue-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link href="/" className="text-2xl font-bold">
              ✈️ Maskapai
            </Link>
            <div className="flex items-center gap-4">
              <Link
                href="/login"
                className="hover:bg-blue-700 px-3 py-2 rounded"
              >
                Login
              </Link>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link href="/" className="text-2xl font-bold">
            ✈️ Maskapai
          </Link>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <span className="text-sm">
                  {user?.name} ({user?.role})
                </span>
                {user?.role === "admin" && (
                  <Link
                    href="/admin"
                    className="hover:bg-blue-700 px-3 py-2 rounded"
                  >
                    Admin Panel
                  </Link>
                )}
                {user?.role === "petugas" && (
                  <Link
                    href="/petugas"
                    className="hover:bg-blue-700 px-3 py-2 rounded"
                  >
                    Dashboard
                  </Link>
                )}
                {user?.role === "customer" && (
                  <Link
                    href="/bookings"
                    className="hover:bg-blue-700 px-3 py-2 rounded"
                  >
                    My Bookings
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hover:bg-blue-700 px-3 py-2 rounded"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="hover:bg-blue-700 px-3 py-2 rounded"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
