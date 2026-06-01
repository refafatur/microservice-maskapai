"use client";

import { useState, useEffect } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import api from "@/lib/api";

export interface Ticket {
  id: number;
  kode_tiket: string;
  harga: string;
  status: string;
  nomor_kursi: string;
  penerbangan?: {
    kode_penerbangan: string;
    tanggal: string;
    jam_berangkat: string;
    jam_tiba: string;
    rute?: {
      asal: string;
      tujuan: string;
    };
  };
}

export default function BookingsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const response = await api.get("/my-tickets");
      setTickets(response.data.data?.data || response.data.data || []);
    } catch (err: any) {
      setError("Gagal memuat tiket");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleCancel = async (ticketId: number) => {
    if (confirm("Apakah Anda yakin ingin membatalkan tiket ini?")) {
      try {
        await api.delete(`/tiket/${ticketId}`);
        fetchTickets();
        alert("Tiket berhasil dibatalkan");
      } catch (err: any) {
        alert("Gagal membatalkan tiket");
      }
    }
  };

  return (
    <ProtectedRoute roles={["customer"]}>
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-gray-900 mb-8">Tiket Saya</h1>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-8">
              <p className="text-gray-600">Sedang memuat...</p>
            </div>
          ) : tickets.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <p className="text-gray-600 text-lg">Anda belum memiliki tiket</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {tickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition"
                >
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div>
                      <h3 className="font-semibold text-gray-900 text-lg mb-2">
                        {ticket.penerbangan?.rute?.asal} →{" "}
                        {ticket.penerbangan?.rute?.tujuan}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Kode Tiket: {ticket.kode_tiket}
                      </p>
                      <p className="text-sm text-gray-600">
                        Flight: {ticket.penerbangan?.kode_penerbangan}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Tanggal</p>
                      <p className="text-lg font-bold text-gray-900">
                        {ticket.penerbangan?.tanggal}
                      </p>
                      <p className="text-sm text-gray-600">
                        {ticket.penerbangan?.jam_berangkat} -{" "}
                        {ticket.penerbangan?.jam_tiba}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Status</p>
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                          ticket.status === "booked"
                            ? "bg-yellow-100 text-yellow-800"
                            : ticket.status === "confirmed"
                            ? "bg-green-100 text-green-800"
                            : ticket.status === "checked_in"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {ticket.status}
                      </span>
                    </div>
                    <div className="flex flex-col items-start justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Harga</p>
                        <p className="text-2xl font-bold text-blue-600">
                          Rp {parseInt(ticket.harga).toLocaleString("id-ID")}
                        </p>
                      </div>
                      <button
                        onClick={() => handleCancel(ticket.id)}
                        className="text-red-600 hover:text-red-700 font-semibold"
                      >
                        Batalkan
                      </button>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-sm text-gray-600">
                      Nomor Kursi: {ticket.nomor_kursi}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
