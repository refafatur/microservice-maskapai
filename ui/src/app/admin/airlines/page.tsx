"use client";

import { useState, useEffect } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import api from "@/lib/api";

interface Airline {
  id: number;
  kode_maskapai: string;
  nama_maskapai: string;
  negara: string;
}

interface FormData {
  kode_maskapai: string;
  nama_maskapai: string;
  negara: string;
}

export default function AirlinesPage() {
  const [airlines, setAirlines] = useState<Airline[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FormData>({
    kode_maskapai: "",
    nama_maskapai: "",
    negara: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchAirlines = async () => {
    try {
      const response = await api.get("/airlines");
      console.log("Airlines response:", response.data);
      const data =
        response.data.data?.data || response.data.data || response.data || [];
      setAirlines(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Gagal memuat maskapai:", err);
      setError("Gagal memuat maskapai");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAirlines();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      if (editingId) {
        // Update
        await api.put(`/airlines/${editingId}`, formData);
        setSuccess("Maskapai berhasil diperbarui");
      } else {
        // Create
        await api.post("/airlines", formData);
        setSuccess("Maskapai berhasil ditambahkan");
      }
      setFormData({ kode_maskapai: "", nama_maskapai: "", negara: "" });
      setShowForm(false);
      setEditingId(null);
      fetchAirlines();
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal menyimpan maskapai");
    }
  };

  const handleEdit = (airline: Airline) => {
    setFormData({
      kode_maskapai: airline.kode_maskapai,
      nama_maskapai: airline.nama_maskapai,
      negara: airline.negara,
    });
    setEditingId(airline.id);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus maskapai ini?")) return;

    try {
      await api.delete(`/airlines/${id}`);
      setSuccess("Maskapai berhasil dihapus");
      fetchAirlines();
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal menghapus maskapai");
    }
  };

  const resetForm = () => {
    setFormData({ kode_maskapai: "", nama_maskapai: "", negara: "" });
    setShowForm(false);
    setEditingId(null);
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <ProtectedRoute roles={["admin"]}>
      <div className="min-h-screen bg-gray-50 py-8 px-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Kelola Maskapai</h1>
          <button
            onClick={() => setShowForm(true)}
            className="px-6 py-2 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 transition"
          >
            + Tambah Maskapai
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
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
              <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingId ? "Edit Maskapai" : "Tambah Maskapai Baru"}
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
                    Kode Maskapai
                  </label>
                  <input
                    type="text"
                    value={formData.kode_maskapai}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        kode_maskapai: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nama Maskapai
                  </label>
                  <input
                    type="text"
                    value={formData.nama_maskapai}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        nama_maskapai: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Negara
                  </label>
                  <input
                    type="text"
                    value={formData.negara}
                    onChange={(e) =>
                      setFormData({ ...formData, negara: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                    required
                  />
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
                  Nama
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Negara
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {airlines.map((airline) => (
                <tr key={airline.id} className="border-t hover:bg-gray-50">
                  <td className="px-6 py-3 text-gray-900">
                    {airline.kode_maskapai}
                  </td>
                  <td className="px-6 py-3 text-gray-900">
                    {airline.nama_maskapai}
                  </td>
                  <td className="px-6 py-3 text-gray-900">{airline.negara}</td>
                  <td className="px-6 py-3 text-gray-900 space-x-2">
                    <button
                      onClick={() => handleEdit(airline)}
                      className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded text-xs font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(airline.id)}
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
