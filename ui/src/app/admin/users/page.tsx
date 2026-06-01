"use client";

import { useState, useEffect } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import api from "@/lib/api";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.get("/users");
        console.log("Users full response:", response);
        console.log("Users response.data:", response.data);

        // Debug struktur response
        let data: any = [];
        if (response.data) {
          // Cek apakah sudah array langsung
          if (Array.isArray(response.data)) {
            data = response.data;
          }
          // Cek struktur nested
          else if (response.data.data) {
            if (Array.isArray(response.data.data)) {
              data = response.data.data;
            } else if (Array.isArray(response.data.data.data)) {
              data = response.data.data.data;
            }
          }
        }

        console.log("Extracted data:", data, "Count:", data.length);
        setUsers(Array.isArray(data) ? data : []);
      } catch (err: any) {
        console.error("Gagal memuat users:", err);
        setError(err.message || "Gagal memuat users");
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <ProtectedRoute roles={["admin"]}>
      <div className="min-h-screen bg-gray-50 py-8 px-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Kelola Users</h1>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            Error: {error}
          </div>
        )}

        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-200 border-b-2 border-gray-300">
              <tr>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Nama
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Email
                </th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">
                  Role
                </th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="px-6 py-4 text-center text-gray-500"
                  >
                    Tidak ada data users
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="border-t hover:bg-gray-50">
                    <td className="px-6 py-3 text-gray-900">{user.name}</td>
                    <td className="px-6 py-3 text-gray-900">{user.email}</td>
                    <td className="px-6 py-3 text-gray-900">{user.role}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </ProtectedRoute>
  );
}
