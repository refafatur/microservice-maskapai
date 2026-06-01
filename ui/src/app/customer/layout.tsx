import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Customer Dashboard - Maskapai",
};

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-gray-100">
      <div className="w-full overflow-auto">{children}</div>
    </div>
  );
}
