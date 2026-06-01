"use client";

import { useState, useEffect } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import api from "@/lib/api";

export interface Ticket {
  id: number;
  kode_tiket: string;
  nomor_kursi: string;
  harga: number;
  status: string;
  user?: { id: number; name: string; email: string };
  penerbangan?: {
    id: number;
    kode_penerbangan: string;
    tanggal: string;
    jam_berangkat: string;
    jam_tiba: string;
    rute?: { id: number; kode_rute: string; asal: string; tujuan: string };
  };
}

export default function TiketPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRoute, setSelectedRoute] = useState<string>("");

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const response = await api.get("/tiket");
      const ticketsData = response.data.data || response.data || [];
      console.log("Tickets data:", ticketsData);
      setTickets(Array.isArray(ticketsData) ? ticketsData : []);
    } catch (err) {
      setError("Gagal memuat data tiket");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const filteredTickets = tickets.filter((ticket) => {
    const searchLower = searchTerm.toLowerCase();
    const routeKey = `${ticket.penerbangan?.rute?.asal || ""} - ${
      ticket.penerbangan?.rute?.tujuan || ""
    }`;

    const matchesSearch =
      ticket.kode_tiket.toLowerCase().includes(searchLower) ||
      ticket.penerbangan?.kode_penerbangan
        ?.toLowerCase()
        .includes(searchLower) ||
      ticket.user?.name?.toLowerCase().includes(searchLower) ||
      ticket.nomor_kursi?.toLowerCase().includes(searchLower) ||
      ticket.penerbangan?.rute?.asal?.toLowerCase().includes(searchLower) ||
      ticket.penerbangan?.rute?.tujuan?.toLowerCase().includes(searchLower);

    const matchesRoute = !selectedRoute || routeKey === selectedRoute;

    return matchesSearch && matchesRoute;
  });

  // Get unique routes
  const uniqueRoutes = Array.from(
    new Set(
      tickets
        .map(
          (t) =>
            `${t.penerbangan?.rute?.asal || "N/A"} - ${
              t.penerbangan?.rute?.tujuan || "N/A"
            }`
        )
        .filter((route) => route !== "N/A - N/A")
    )
  ).sort();

  const updateTicketStatus = async (ticketId: number, newStatus: string) => {
    try {
      await api.put(`/tiket/${ticketId}`, { status: newStatus });
      fetchTickets();
      alert("Status tiket berhasil diperbarui");
    } catch (err: any) {
      alert("Gagal memperbarui status tiket");
    }
  };

  if (loading) {
    return (
      <ProtectedRoute roles={["petugas"]}>
        <div className="p-8 text-center">
          <p className="text-gray-600">Loading...</p>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute roles={["petugas"]}>
      <div className="min-h-screen bg-gray-50 p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Manajemen Tiket</h1>
          <p className="text-gray-600 mt-2 text-sm">
            Approve atau reject tiket penumpang
          </p>
        </div>

        {/* Stats Card */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Tiket</p>
                <p className="text-4xl font-bold text-blue-600 mt-2">
                  {filteredTickets.length}
                </p>
              </div>
              <div className="text-5xl bg-blue-50 p-4 rounded-lg">🎫</div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">
                  Menunggu Approval
                </p>
                <p className="text-4xl font-bold text-yellow-600 mt-2">
                  {
                    filteredTickets.filter(
                      (t) => t.status === "booked" || t.status === "pending"
                    ).length
                  }
                </p>
              </div>
              <div className="text-5xl bg-yellow-50 p-4 rounded-lg">⏳</div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">
                  Sudah Dikonfirmasi
                </p>
                <p className="text-4xl font-bold text-green-600 mt-2">
                  {
                    filteredTickets.filter((t) => t.status === "confirmed")
                      .length
                  }
                </p>
              </div>
              <div className="text-5xl bg-green-50 p-4 rounded-lg">✓</div>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Route Filter Buttons */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedRoute("")}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors text-sm ${
                selectedRoute === ""
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-800 hover:bg-gray-300"
              }`}
            >
              Semua Rute
            </button>
            {uniqueRoutes.map((route) => (
              <button
                key={route}
                onClick={() => setSelectedRoute(route)}
                className={`px-4 py-2 rounded-lg font-semibold transition-colors text-sm ${
                  selectedRoute === route
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                }`}
              >
                {route}
              </button>
            ))}
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Cari berdasarkan kode tiket, penerbangan, penumpang, kursi, atau rute..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 font-medium bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-colors"
          />
        </div>

        {tickets.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center border border-gray-100">
            <p className="text-gray-600 text-lg">Tidak ada tiket</p>
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center border border-gray-100">
            <p className="text-gray-600 text-lg">
              Tidak ada tiket yang cocok dengan pencarian
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-x-auto border border-gray-100">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left font-semibold text-gray-900">
                    Kode Tiket
                  </th>
                  <th className="px-6 py-4 text-left font-semibold text-gray-900">
                    Penerbangan
                  </th>
                  <th className="px-6 py-4 text-left font-semibold text-gray-900">
                    Rute
                  </th>
                  <th className="px-6 py-4 text-left font-semibold text-gray-900">
                    Kursi
                  </th>
                  <th className="px-6 py-4 text-left font-semibold text-gray-900">
                    Penumpang
                  </th>
                  <th className="px-6 py-4 text-left font-semibold text-gray-900">
                    Harga
                  </th>
                  <th className="px-6 py-4 text-left font-semibold text-gray-900">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left font-semibold text-gray-900">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredTickets.map((ticket) => (
                  <tr key={ticket.id} className="border-t hover:bg-gray-50">
                    <td className="px-6 py-4 text-gray-900 font-semibold text-sm">
                      {ticket.kode_tiket}
                    </td>
                    <td className="px-6 py-4 text-gray-600 text-sm">
                      {ticket.penerbangan?.kode_penerbangan || "N/A"}
                    </td>
                    <td className="px-6 py-4 text-gray-600 text-sm">
                      {ticket.penerbangan?.rute &&
                      ticket.penerbangan.rute.asal &&
                      ticket.penerbangan.rute.tujuan
                        ? `${ticket.penerbangan.rute.asal} - ${ticket.penerbangan.rute.tujuan}`
                        : "N/A"}
                    </td>
                    <td className="px-6 py-4 text-gray-600 text-sm">
                      {ticket.nomor_kursi || "N/A"}
                    </td>
                    <td className="px-6 py-4 text-gray-600 text-sm">
                      {ticket.user?.name || "N/A"}
                    </td>
                    <td className="px-6 py-4 text-gray-600 text-sm font-medium">
                      Rp{" "}
                      {parseInt(String(ticket.harga)).toLocaleString("id-ID")}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          ticket.status === "confirmed"
                            ? "bg-green-100 text-green-800"
                            : ticket.status === "booked"
                            ? "bg-yellow-100 text-yellow-800"
                            : ticket.status === "pending"
                            ? "bg-blue-100 text-blue-800"
                            : ticket.status === "cancelled"
                            ? "bg-red-100 text-red-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {ticket.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {(ticket.status === "pending" ||
                          ticket.status === "booked") && (
                          <>
                            <button
                              onClick={() =>
                                updateTicketStatus(ticket.id, "confirmed")
                              }
                              className="px-3 py-2 bg-green-600 text-white font-semibold rounded hover:bg-green-700 text-xs transition-colors whitespace-nowrap"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() =>
                                updateTicketStatus(ticket.id, "cancelled")
                              }
                              className="px-3 py-2 bg-red-600 text-white font-semibold rounded hover:bg-red-700 text-xs transition-colors whitespace-nowrap"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {ticket.status !== "pending" &&
                          ticket.status !== "booked" && (
                            <span className="text-gray-500 text-xs px-2 py-1">
                              {ticket.status === "confirmed"
                                ? "Sudah Dikonfirmasi"
                                : ticket.status === "cancelled"
                                ? "Dibatalkan"
                                : "Selesai"}
                            </span>
                          )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
