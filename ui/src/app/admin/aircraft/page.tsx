"use client";

import { useState, useEffect } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import api from "@/lib/api";

interface Aircraft {
  id: number;
  airline_id: number;
  kode_pesawat: string;
  tipe_pesawat: string;
  kapasitas: number;
  status: string;
}

interface Airline {
  id: number;
  nama_maskapai: string;
}

interface FormData {
  airline_id: number;
  kode_pesawat: string;
  tipe_pesawat: string;
  kapasitas: number;
  status: string;
}

export default function AircraftPage() {
  const [aircraft, setAircraft] = useState<Aircraft[]>([]);
  const [airlines, setAirlines] = useState<Airline[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FormData>({
    airline_id: 0,
    kode_pesawat: "",
    tipe_pesawat: "",
    kapasitas: 0,
    status: "active",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = async () => {
    try {
      const [aircraftRes, airlinesRes] = await Promise.all([
        api.get("/pesawat"),
        api.get("/airlines"),
      ]);
      const aircraftData =
        aircraftRes.data.data?.data ||
        aircraftRes.data.data ||
        aircraftRes.data ||
        [];
      const airlinesData =
        airlinesRes.data.data?.data ||
        airlinesRes.data.data ||
        airlinesRes.data ||
        [];
      setAircraft(Array.isArray(aircraftData) ? aircraftData : []);
      setAirlines(Array.isArray(airlinesData) ? airlinesData : []);
    } catch (err) {
      console.error("Gagal memuat pesawat:", err);
      setError("Gagal memuat pesawat");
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
        await api.put(`/pesawat/${editingId}`, formData);
        setSuccess("Pesawat berhasil diperbarui");
      } else {
        await api.post("/pesawat", formData);
        setSuccess("Pesawat berhasil ditambahkan");
      }
      setFormData({
        airline_id: 0,
        kode_pesawat: "",
        tipe_pesawat: "",
        kapasitas: 0,
        status: "active",
      });
      setShowForm(false);
      setEditingId(null);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal menyimpan pesawat");
    }
  };

  const handleEdit = (item: Aircraft) => {
    setFormData({
      airline_id: item.airline_id,
      kode_pesawat: item.kode_pesawat,
      tipe_pesawat: item.tipe_pesawat,
      kapasitas: item.kapasitas,
      status: item.status,
    });
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus pesawat ini?")) return;

    try {
      await api.delete(`/pesawat/${id}`);
      setSuccess("Pesawat berhasil dihapus");
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal menghapus pesawat");
    }
  };

  const resetForm = () => {
    setFormData({
      airline_id: 0,
      kode_pesawat: "",
      tipe_pesawat: "",
      kapasitas: 0,
      status: "active",
    });
    setShowForm(false);
    setEditingId(null);
  };

  const getAirlineName = (airlineId: number) => {
    return airlines.find((a) => a.id === airlineId)?.nama_maskapai || "-";
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <ProtectedRoute roles={["admin"]}>
      <div className="min-h-screen bg-gray-50 py-8 px-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Kelola Pesawat</h1>
          <button
            onClick={() => setShowForm(true)}
            className="px-6 py-2 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 transition"
          >
            + Tambah Pesawat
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
                  {editingId ? "Edit Pesawat" : "Tambah Pesawat Baru"}
                </h2>
                <button
                  onClick={resetForm}
                  className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
                >
                  ×
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Maskapai
                  </label>
                  <select
                    value={formData.airline_id}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        airline_id: parseInt(e.target.value),
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    required
                  >
                    <option value={0}>Pilih Maskapai</option>
                    {airlines.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.nama_maskapai}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kode Pesawat
                  </label>
                  <input
                    type="text"
                    value={formData.kode_pesawat}
                    onChange={(e) =>
                      setFormData({ ...formData, kode_pesawat: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    placeholder="Contoh: PK-GPY"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipe Pesawat
                  </label>
                  <input
                    type="text"
                    value={formData.tipe_pesawat}
                    onChange={(e) =>
                      setFormData({ ...formData, tipe_pesawat: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    placeholder="Contoh: Boeing 737"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kapasitas (jumlah kursi)
                  </label>
                  <input
                    type="number"
                    value={formData.kapasitas || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        kapasitas: e.target.value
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
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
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
                  Maskapai
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Kode Pesawat
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Tipe Pesawat
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Kapasitas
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
              {aircraft.map((a) => (
                <tr key={a.id} className="border-t hover:bg-gray-50">
                  <td className="px-6 py-3 text-gray-900">
                    {getAirlineName(a.airline_id)}
                  </td>
                  <td className="px-6 py-3 text-gray-900">{a.kode_pesawat}</td>
                  <td className="px-6 py-3 text-gray-900">{a.tipe_pesawat}</td>
                  <td className="px-6 py-3 text-gray-900">
                    {a.kapasitas} seats
                  </td>
                  <td className="px-6 py-3 text-gray-900">{a.status}</td>
                  <td className="px-6 py-3 text-gray-900 space-x-2">
                    <button
                      onClick={() => handleEdit(a)}
                      className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded text-xs font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(a.id)}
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
