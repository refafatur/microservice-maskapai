"use client";

import { useState, useEffect } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import api from "@/lib/api";

interface Route {
  id: number;
  kota_asal: string;
  negara_asal: string;
  kota_tujuan: string;
  negara_tujuan: string;
  jarak_km: number;
  durasi_menit: number;
}

interface FormData {
  kota_asal: string;
  negara_asal: string;
  kota_tujuan: string;
  negara_tujuan: string;
  jarak_km: number;
  durasi_menit: number;
}

export default function RoutesPage() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FormData>({
    kota_asal: "",
    negara_asal: "",
    kota_tujuan: "",
    negara_tujuan: "",
    jarak_km: 0,
    durasi_menit: 0,
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchRoutes = async () => {
    try {
      const response = await api.get("/rute");
      console.log("Route response:", response.data);
      const data =
        response.data.data?.data || response.data.data || response.data || [];
      setRoutes(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Gagal memuat rute:", err);
      setError("Gagal memuat rute");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoutes();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      if (editingId) {
        await api.put(`/rute/${editingId}`, formData);
        setSuccess("Rute berhasil diperbarui");
      } else {
        await api.post("/rute", formData);
        setSuccess("Rute berhasil ditambahkan");
      }
      setFormData({
        kota_asal: "",
        negara_asal: "",
        kota_tujuan: "",
        negara_tujuan: "",
        jarak_km: 0,
        durasi_menit: 0,
      });
      setShowForm(false);
      setEditingId(null);
      fetchRoutes();
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal menyimpan rute");
    }
  };

  const handleEdit = (route: Route) => {
    setFormData({
      kota_asal: route.kota_asal,
      negara_asal: route.negara_asal,
      kota_tujuan: route.kota_tujuan,
      negara_tujuan: route.negara_tujuan,
      jarak_km: route.jarak_km,
      durasi_menit: route.durasi_menit,
    });
    setEditingId(route.id);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus rute ini?")) return;

    try {
      await api.delete(`/rute/${id}`);
      setSuccess("Rute berhasil dihapus");
      fetchRoutes();
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal menghapus rute");
    }
  };

  const resetForm = () => {
    setFormData({
      kota_asal: "",
      negara_asal: "",
      kota_tujuan: "",
      negara_tujuan: "",
      jarak_km: 0,
      durasi_menit: 0,
    });
    setShowForm(false);
    setEditingId(null);
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <ProtectedRoute roles={["admin"]}>
      <div className="min-h-screen bg-gray-50 py-8 px-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Kelola Rute</h1>
          <button
            onClick={() => setShowForm(true)}
            className="px-6 py-2 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 transition"
          >
            + Tambah Rute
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
                  {editingId ? "Edit Rute" : "Tambah Rute Baru"}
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
                      Kota Asal
                    </label>
                    <input
                      type="text"
                      value={formData.kota_asal}
                      onChange={(e) =>
                        setFormData({ ...formData, kota_asal: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Negara Asal
                    </label>
                    <input
                      type="text"
                      value={formData.negara_asal}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          negara_asal: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Kota Tujuan
                    </label>
                    <input
                      type="text"
                      value={formData.kota_tujuan}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          kota_tujuan: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Negara Tujuan
                    </label>
                    <input
                      type="text"
                      value={formData.negara_tujuan}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          negara_tujuan: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Jarak (km)
                    </label>
                    <input
                      type="number"
                      value={formData.jarak_km || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          jarak_km: e.target.value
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
                      Durasi (menit)
                    </label>
                    <input
                      type="number"
                      value={formData.durasi_menit || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          durasi_menit: e.target.value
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
                  Asal
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Tujuan
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Jarak (km)
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Durasi (menit)
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {routes.map((route) => (
                <tr key={route.id} className="border-t hover:bg-gray-50">
                  <td className="px-6 py-3 text-gray-900">{route.kota_asal}</td>
                  <td className="px-6 py-3 text-gray-900">
                    {route.kota_tujuan}
                  </td>
                  <td className="px-6 py-3 text-gray-900">{route.jarak_km}</td>
                  <td className="px-6 py-3 text-gray-900">
                    {route.durasi_menit}
                  </td>
                  <td className="px-6 py-3 text-gray-900 space-x-2">
                    <button
                      onClick={() => handleEdit(route)}
                      className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded text-xs font-semibold"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(route.id)}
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

