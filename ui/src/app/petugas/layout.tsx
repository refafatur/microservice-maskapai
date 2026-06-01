import type { Metadata } from "next";
import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "Petugas Dashboard - Maskapai",
};

export default function PetugasLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="ml-64 w-full overflow-auto">{children}</div>
    </div>
  );
}
