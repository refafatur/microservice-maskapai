"use client";

import { useState, useEffect } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import api from "@/lib/api";

export interface Flight {
  id: number;
  kode_penerbangan: string;
  pesawat_id: number;
  rute_id: number;
  tanggal: string;
  jam_berangkat: string;
  jam_tiba: string;
  status: string;
  kursi_tersedia: number;
  pesawat?: { nama_pesawat: string; kapasitas: number };
  rute?: { asal: string; tujuan: string; jarak: number };
}

export default function FlightsPage() {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [asal, setAsal] = useState("");
  const [tujuan, setTujuan] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [error, setError] = useState("");

  const fetchFlights = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (asal) params.asal = asal;
      if (tujuan) params.tujuan = tujuan;
      if (tanggal) params.tanggal = tanggal;

      const response = await api.get("/penerbangan", { params });
      setFlights(response.data.data?.data || response.data.data || []);
    } catch (err: any) {
      setError("Gagal memuat penerbangan");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlights();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchFlights();
  };

  const handleBooking = async (flightId: number) => {
    try {
      await api.post("/tiket", { penerbangan_id: flightId });
      alert("Tiket berhasil dipesan!");
      fetchFlights();
    } catch (err: any) {
      alert(err.response?.data?.message || "Booking gagal");
    }
  };

  return (
    <ProtectedRoute roles={["customer"]}>
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-gray-900 mb-8">
            Cari Penerbangan
          </h1>

          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <form
              onSubmit={handleSearch}
              className="grid grid-cols-1 md:grid-cols-4 gap-4"
            >
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Asal
                </label>
                <input
                  type="text"
                  value={asal}
                  onChange={(e) => setAsal(e.target.value)}
                  placeholder="e.g. Jakarta"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Tujuan
                </label>
                <input
                  type="text"
                  value={tujuan}
                  onChange={(e) => setTujuan(e.target.value)}
                  placeholder="e.g. Surabaya"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Tanggal
                </label>
                <input
                  type="date"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700 transition"
                >
                  Cari
                </button>
              </div>
            </form>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-8">
              <p className="text-gray-600">Sedang memuat...</p>
            </div>
          ) : flights.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <p className="text-gray-600 text-lg">
                Tidak ada penerbangan tersedia
              </p>
            </div>
          ) : (
            <div className="grid gap-6">
              {flights.map((flight) => (
                <div
                  key={flight.id}
                  className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition"
                >
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {flight.rute?.asal} → {flight.rute?.tujuan}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {flight.kode_penerbangan}
                      </p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-gray-900">
                        {flight.jam_berangkat}
                      </p>
                      <p className="text-sm text-gray-600">Berangkat</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-gray-900">
                        {flight.jam_tiba}
                      </p>
                      <p className="text-sm text-gray-600">Tiba</p>
                    </div>
                    <div className="flex flex-col items-start justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Kursi Tersedia</p>
                        <p className="text-2xl font-bold text-blue-600">
                          {flight.kursi_tersedia}
                        </p>
                      </div>
                      <button
                        onClick={() => handleBooking(flight.id)}
                        disabled={flight.kursi_tersedia === 0}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400"
                      >
                        Pesan
                      </button>
                    </div>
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
