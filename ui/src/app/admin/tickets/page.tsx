"use client";

import { useState, useEffect } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import api from "@/lib/api";

interface Ticket {
  id: number;
  kode_tiket: string;
  nomor_kursi: string;
  harga: number;
  status: string;
  user?: { name: string };
}

export default function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const response = await api.get("/tiket");
        console.log("Tickets response:", response.data);
        const data =
          response.data.data?.data || response.data.data || response.data || [];
        setTickets(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Gagal memuat tiket:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, []);

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <ProtectedRoute roles={["admin"]}>
      <div className="min-h-screen bg-gray-50 py-8 px-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Kelola Tiket</h1>

        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-200 border-b-2 border-gray-300">
              <tr>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Kode Tiket
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Kursi
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Harga
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Status
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Penumpang
                </th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket.id} className="border-t hover:bg-gray-50">
                  <td className="px-6 py-3 text-gray-900">
                    {ticket.kode_tiket}
                  </td>
                  <td className="px-6 py-3 text-gray-900">
                    {ticket.nomor_kursi}
                  </td>
                  <td className="px-6 py-3 text-gray-900">
                    Rp {ticket.harga.toLocaleString("id-ID")}
                  </td>
                  <td className="px-6 py-3 text-gray-900">{ticket.status}</td>
                  <td className="px-6 py-3 text-gray-900">
                    {ticket.user?.name || "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </ProtectedRoute>
  );
}
