"use client";

import { useState, useEffect } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import api from "@/lib/api";
import Link from "next/link";

export interface Flight {
  id: number;
  kode_penerbangan: string;
  tanggal: string;
  jam_berangkat: string;
  jam_tiba: string;
  status: string;
  rute?: {
    id: number;
    kode_rute: string;
    kota_asal: string;
    kota_tujuan: string;
  };
  airline?: {
    nama_maskapai: string;
  };
}

const formatTanggal = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    const days = [
      "Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu",
    ];
    const months = [
      "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
      "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
    ];

    const dayName = days[date.getDay()];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();

    return `${dayName}, ${day} ${month} ${year}`;
  } catch (e) {
    return dateString;
  }
};

const formatTime = (timeString: string): string => {
  try {
    const [hours, minutes] = timeString.split(":");
    return `${hours}:${minutes}`;
  } catch (e) {
    return timeString;
  }
};

export default function PetugasDashboard() {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState<number | null>(null);

  const fetchFlights = async () => {
    setLoading(true);
    try {
      const response = await api.get("/penerbangan");
      const flightsData = response.data.data?.data || response.data.data || response.data || [];
      setFlights(Array.isArray(flightsData) ? flightsData : []);
    } catch (err) {
      setError("Gagal memuat data penerbangan");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlights();
  }, []);

  const updateFlightStatus = async (flightId: number, newStatus: string) => {
    setUpdating(flightId);
    try {
      await api.put(`/penerbangan/${flightId}`, { status: newStatus });
      fetchFlights();
    } catch (err: any) {
      alert("Gagal memperbarui status");
    } finally {
      setUpdating(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "on_time":
      case "terjadwal":
        return "bg-green-100 text-green-700";
      case "delay":
        return "bg-orange-100 text-orange-700";
      case "cancelled":
      case "dibatalkan":
        return "bg-red-100 text-red-700";
      case "completed":
      case "tiba":
        return "bg-blue-100 text-blue-700";
      case "boarding":
        return "bg-purple-100 text-purple-700";
      case "terbang":
        return "bg-cyan-100 text-cyan-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "terjadwal": return "Terjadwal";
      case "boarding": return "Boarding";
      case "terbang": return "Terbang";
      case "tiba": return "Tiba";
      case "dibatalkan": return "Dibatalkan";
      case "on_time": return "On Time";
      case "delay": return "Delay";
      case "cancelled": return "Cancelled";
      case "completed": return "Completed";
      default: return status;
    }
  };

  // Stats
  const totalFlights = flights.length;
  const scheduledFlights = flights.filter(f =>
    f.status === "terjadwal" || f.status === "scheduled"
  ).length;
  const activeFlights = flights.filter(f =>
    f.status === "boarding" || f.status === "terbang" || f.status === "on_time"
  ).length;
  const completedFlights = flights.filter(f =>
    f.status === "tiba" || f.status === "completed"
  ).length;

  if (loading) {
    return (
      <ProtectedRoute roles={["petugas"]}>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-500 border-solid mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">Memuat data...</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute roles={["petugas"]}>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-100 px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-black text-gray-900">Dashboard Petugas</h1>
              <p className="text-gray-500 mt-1">
                Kelola dan pantau status penerbangan
              </p>
            </div>
            <button
              onClick={fetchFlights}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition font-medium text-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh
            </button>
          </div>
        </div>

        <div className="p-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">Total Penerbangan</p>
                  <p className="text-4xl font-black text-gray-900 mt-2">{totalFlights}</p>
                </div>
                <div className="text-4xl bg-blue-50 p-4 rounded-2xl">📅</div>
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">Terjadwal</p>
                  <p className="text-4xl font-black text-orange-500 mt-2">{scheduledFlights}</p>
                </div>
                <div className="text-4xl bg-orange-50 p-4 rounded-2xl">🕐</div>
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">Aktif</p>
                  <p className="text-4xl font-black text-green-500 mt-2">{activeFlights}</p>
                </div>
                <div className="text-4xl bg-green-50 p-4 rounded-2xl">✈️</div>
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">Selesai</p>
                  <p className="text-4xl font-black text-blue-500 mt-2">{completedFlights}</p>
                </div>
                <div className="text-4xl bg-blue-50 p-4 rounded-2xl">✅</div>
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl mb-6 flex items-center gap-3">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          {/* Flights Table */}
          {flights.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm p-12 text-center border border-gray-100">
              <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-gray-600 text-lg">Tidak ada penerbangan tersedia</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      <th className="px-6 py-4 text-left font-semibold text-gray-900 text-sm">Kode</th>
                      <th className="px-6 py-4 text-left font-semibold text-gray-900 text-sm">Rute</th>
                      <th className="px-6 py-4 text-left font-semibold text-gray-900 text-sm">Maskapai</th>
                      <th className="px-6 py-4 text-left font-semibold text-gray-900 text-sm">Tanggal</th>
                      <th className="px-6 py-4 text-left font-semibold text-gray-900 text-sm">Waktu</th>
                      <th className="px-6 py-4 text-left font-semibold text-gray-900 text-sm">Status</th>
                      <th className="px-6 py-4 text-left font-semibold text-gray-900 text-sm">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {flights.map((flight, idx) => (
                      <tr
                        key={flight.id}
                        className={`border-b border-gray-50 hover:bg-gray-50 transition ${idx % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                          }`}
                      >
                        <td className="px-6 py-4">
                          <span className="font-bold text-gray-900 bg-blue-50 px-3 py-1 rounded-lg text-sm">
                            {flight.kode_penerbangan}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900">
                              {flight.rute?.kota_asal || "N/A"}
                            </span>
                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                            </svg>
                            <span className="font-medium text-gray-900">
                              {flight.rute?.kota_tujuan || "N/A"}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-600 text-sm">
                          {flight.airline?.nama_maskapai || "N/A"}
                        </td>
                        <td className="px-6 py-4 text-gray-600 text-sm">
                          {formatTanggal(flight.tanggal)}
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm">
                            <span className="font-medium text-gray-900">{formatTime(flight.jam_berangkat)}</span>
                            <span className="text-gray-400 mx-2">-</span>
                            <span className="font-medium text-gray-900">{formatTime(flight.jam_tiba)}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold ${getStatusColor(flight.status)}`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                            {getStatusLabel(flight.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="relative">
                            <select
                              value={flight.status}
                              onChange={(e) => updateFlightStatus(flight.id, e.target.value)}
                              disabled={updating === flight.id}
                              className="appearance-none px-4 py-2 pr-8 border border-gray-200 rounded-xl text-sm text-gray-900 font-medium bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 cursor-pointer disabled:opacity-50 disabled:cursor-wait"
                            >
                              <option value="terjadwal">Terjadwal</option>
                              <option value="boarding">Boarding</option>
                              <option value="terbang">Terbang</option>
                              <option value="tiba">Tiba</option>
                              <option value="dibatalkan">Dibatalkan</option>
                            </select>
                            <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                              {updating === flight.id ? (
                                <svg className="animate-spin h-4 w-4 text-blue-500" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                              ) : (
                                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Quick Links */}
          <div className="mt-8 flex gap-4">
            <Link
              href="/petugas/tiket"
              className="flex items-center gap-3 px-6 py-4 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg transition group"
            >
              <div className="text-3xl bg-purple-50 p-3 rounded-xl group-hover:scale-110 transition">🎫</div>
              <div>
                <p className="font-bold text-gray-900">Kelola Tiket</p>
                <p className="text-sm text-gray-500">Lihat dan validasi tiket penumpang</p>
              </div>
              <svg className="w-5 h-5 text-gray-400 ml-auto group-hover:translate-x-1 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
