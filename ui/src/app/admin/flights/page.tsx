"use client";

import { useState, useEffect } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import api from "@/lib/api";

interface Flight {
  id: number;
  rute_id: number;
  pesawat_id: number;
  kode_penerbangan: string;
  tanggal: string;
  jam_berangkat: string;
  jam_tiba: string;
  status: string;
  harga_tiket: number;
  kursi_tersedia: number;
}

interface Route {
  id: number;
  kota_asal: string;
  kota_tujuan: string;
}

interface Aircraft {
  id: number;
  tipe_pesawat: string;
}

interface FormData {
  rute_id: number;
  pesawat_id: number;
  kode_penerbangan: string;
  tanggal: string;
  jam_berangkat: string;
  jam_tiba: string;
  status: string;
  harga_tiket: number;
  kursi_tersedia: number;
}

const formatTanggal = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    const days = [
      "Minggu",
      "Senin",
      "Selasa",
      "Rabu",
      "Kamis",
      "Jumat",
      "Sabtu",
    ];
    const months = [
      "Januari",
      "Februari",
      "Maret",
      "April",
      "Mei",
      "Juni",
      "Juli",
      "Agustus",
      "September",
      "Oktober",
      "November",
      "Desember",
    ];

    const dayName = days[date.getDay()];
    const day = String(date.getDate()).padStart(2, "0");
    const month = months[date.getMonth()];
    const year = date.getFullYear();

    return `${dayName}, ${day}-${month}-${year}`;
  } catch (e) {
    return dateString;
  }
};

export default function FlightsPage() {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [aircraft, setAircraft] = useState<Aircraft[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FormData>({
    rute_id: 0,
    pesawat_id: 0,
    kode_penerbangan: "",
    tanggal: "",
    jam_berangkat: "",
    jam_tiba: "",
    status: "scheduled",
    harga_tiket: 0,
    kursi_tersedia: 0,
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = async () => {
    try {
      const [flightsRes, routesRes, aircraftRes] = await Promise.all([
        api.get("/penerbangan"),
        api.get("/rute"),
        api.get("/pesawat"),
      ]);

      const flightsData =
        flightsRes.data.data?.data ||
        flightsRes.data.data ||
        flightsRes.data ||
        [];
      const routesData =
        routesRes.data.data?.data ||
        routesRes.data.data ||
        routesRes.data ||
        [];
      const aircraftData =
        aircraftRes.data.data?.data ||
        aircraftRes.data.data ||
        aircraftRes.data ||
        [];

      setFlights(Array.isArray(flightsData) ? flightsData : []);
      setRoutes(Array.isArray(routesData) ? routesData : []);
      setAircraft(Array.isArray(aircraftData) ? aircraftData : []);
    } catch (err) {
      console.error("Gagal memuat penerbangan:", err);
      setError("Gagal memuat penerbangan");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      if (editingId) {
        await api.put(`/penerbangan/${editingId}`, formData);
        setSuccess("Penerbangan berhasil diperbarui");
      } else {
        await api.post("/penerbangan", formData);
        setSuccess("Penerbangan berhasil ditambahkan");
      }
      setFormData({
        rute_id: 0,
        pesawat_id: 0,
        kode_penerbangan: "",
        tanggal: "",
        jam_berangkat: "",
        jam_tiba: "",
        status: "scheduled",
        harga_tiket: 0,
        kursi_tersedia: 0,
      });
      setShowForm(false);
      setEditingId(null);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal menyimpan penerbangan");
    }
  };

  const handleEdit = (flight: Flight) => {
    setFormData({
      rute_id: flight.rute_id,
      pesawat_id: flight.pesawat_id,
      kode_penerbangan: flight.kode_penerbangan,
      tanggal: flight.tanggal,
      jam_berangkat: flight.jam_berangkat,
      jam_tiba: flight.jam_tiba,
      status: flight.status,
      harga_tiket: flight.harga_tiket,
      kursi_tersedia: flight.kursi_tersedia,
    });
    setEditingId(flight.id);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus penerbangan ini?")) return;

    try {
      await api.delete(`/penerbangan/${id}`);
      setSuccess("Penerbangan berhasil dihapus");
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal menghapus penerbangan");
    }
  };

  const resetForm = () => {
    setFormData({
      rute_id: 0,
      pesawat_id: 0,
      kode_penerbangan: "",
      tanggal: "",
      jam_berangkat: "",
      jam_tiba: "",
      status: "scheduled",
      harga_tiket: 0,
      kursi_tersedia: 0,
    });
    setShowForm(false);
    setEditingId(null);
  };

  const getRouteName = (routeId: number) => {
    const route = routes.find((r) => r.id === routeId);
    return route ? `${route.kota_asal} → ${route.kota_tujuan}` : "-";
  };

  const getAircraftName = (aircraftId: number) => {
    return aircraft.find((a) => a.id === aircraftId)?.tipe_pesawat || "-";
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <ProtectedRoute roles={["admin"]}>
      <div className="min-h-screen bg-gray-50 py-8 px-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">
            Kelola Penerbangan
          </h1>
          <button
            onClick={() => setShowForm(true)}
            className="px-6 py-2 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 transition"
          >
            + Tambah Penerbangan
          </button>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg">
            {success}
          </div>
        )}

        {showForm && (
          <div className="fixed inset-0 backdrop-blur-sm bg-black/10 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white">
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingId ? "Edit Penerbangan" : "Tambah Penerbangan Baru"}
                </h2>
                <button
                  onClick={resetForm}
                  className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
                >
                  ×
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rute
                    </label>
                    <select
                      value={formData.rute_id}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          rute_id: parseInt(e.target.value),
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                      required
                    >
                      <option value={0}>Pilih Rute</option>
                      {routes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.kota_asal} → {r.kota_tujuan}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Pesawat
                    </label>
                    <select
                      value={formData.pesawat_id}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          pesawat_id: parseInt(e.target.value),
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                      required
                    >
                      <option value={0}>Pilih Pesawat</option>
                      {aircraft.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.tipe_pesawat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kode Penerbangan
                  </label>
                  <input
                    type="text"
                    value={formData.kode_penerbangan}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        kode_penerbangan: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tanggal
                    </label>
                    <input
                      type="date"
                      value={formData.tanggal}
                      onChange={(e) =>
                        setFormData({ ...formData, tanggal: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({ ...formData, status: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                      required
                    >
                      <option value="scheduled">Scheduled</option>
                      <option value="on-time">On Time</option>
                      <option value="delayed">Delayed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Jam Berangkat
                    </label>
                    <input
                      type="time"
                      value={formData.jam_berangkat}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          jam_berangkat: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Jam Tiba
                    </label>
                    <input
                      type="time"
                      value={formData.jam_tiba}
                      onChange={(e) =>
                        setFormData({ ...formData, jam_tiba: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Harga Tiket (Rp)
                    </label>
                    <input
                      type="number"
                      value={formData.harga_tiket || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          harga_tiket: e.target.value
                            ? parseInt(e.target.value)
                            : 0,
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Kursi Tersedia
                    </label>
                    <input
                      type="number"
                      value={formData.kursi_tersedia || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          kursi_tersedia: e.target.value
                            ? parseInt(e.target.value)
                            : 0,
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                      required
                    />
                  </div>
                </div>
                <div className="flex gap-2 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition"
                  >
                    {editingId ? "Perbarui" : "Tambah"}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-900 font-semibold py-2 rounded-lg transition"
                  >
                    Batal
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-200 border-b-2 border-gray-300">
              <tr>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Kode
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Rute
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Pesawat
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Tanggal
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Jam
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Status
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Harga
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Kursi
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {flights.map((flight) => (
                <tr key={flight.id} className="border-t hover:bg-gray-50">
                  <td className="px-6 py-3 text-gray-900">
                    {flight.kode_penerbangan}
                  </td>
                  <td className="px-6 py-3 text-gray-900">
                    {getRouteName(flight.rute_id)}
                  </td>
                  <td className="px-6 py-3 text-gray-900">
                    {getAircraftName(flight.pesawat_id)}
                  </td>
                  <td className="px-6 py-3 text-gray-900">
                    {formatTanggal(flight.tanggal)}
                  </td>
                  <td className="px-6 py-3 text-gray-900">
                    {flight.jam_berangkat} - {flight.jam_tiba}
                  </td>
                  <td className="px-6 py-3 text-gray-900">{flight.status}</td>
                  <td className="px-6 py-3 text-gray-900">
                    Rp {flight.harga_tiket.toLocaleString("id-ID")}
                  </td>
                  <td className="px-6 py-3 text-gray-900">
                    {flight.kursi_tersedia}
                  </td>
                  <td className="px-6 py-3 text-gray-900 space-x-2">
                    <button
                      onClick={() => handleEdit(flight)}
                      className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded text-xs font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(flight.id)}
                      className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded text-xs font-semibold"
                    >
                      Hapus
                    </button>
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

