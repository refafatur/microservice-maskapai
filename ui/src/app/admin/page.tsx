"use client";

import { useState, useEffect } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import api from "@/lib/api";
import Link from "next/link";

interface DashboardStats {
  totalUsers: number;
  totalFlights: number;
  totalTickets: number;
  totalAirlines: number;
  totalAircraft: number;
  totalRoutes: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalFlights: 0,
    totalTickets: 0,
    totalAirlines: 0,
    totalAircraft: 0,
    totalRoutes: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [users, flights, tickets, airlines, aircraft, routes] =
          await Promise.all([
            api.get("/users"),
            api.get("/penerbangan"),
            api.get("/tiket"),
            api.get("/airlines"),
            api.get("/pesawat"),
            api.get("/rute"),
          ]);

        const getUsersData = () => {
          const data =
            users.data.data?.data || users.data.data || users.data || [];
          return Array.isArray(data) ? data.length : 0;
        };

        const getFlightsData = () => {
          const data =
            flights.data.data?.data || flights.data.data || flights.data || [];
          return Array.isArray(data) ? data.length : 0;
        };

        const getTicketsData = () => {
          const data =
            tickets.data.data?.data || tickets.data.data || tickets.data || [];
          return Array.isArray(data) ? data.length : 0;
        };

        const getAirlinesData = () => {
          const data =
            airlines.data.data?.data ||
            airlines.data.data ||
            airlines.data ||
            [];
          return Array.isArray(data) ? data.length : 0;
        };

        const getAircraftData = () => {
          const data =
            aircraft.data.data?.data ||
            aircraft.data.data ||
            aircraft.data ||
            [];
          return Array.isArray(data) ? data.length : 0;
        };

        const getRoutesData = () => {
          const data =
            routes.data.data?.data || routes.data.data || routes.data || [];
          return Array.isArray(data) ? data.length : 0;
        };

        setStats({
          totalUsers: getUsersData(),
          totalFlights: getFlightsData(),
          totalTickets: getTicketsData(),
          totalAirlines: getAirlinesData(),
          totalAircraft: getAircraftData(),
          totalRoutes: getRoutesData(),
        });
      } catch (err) {
        console.error("Failed to fetch stats:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: "👥",
      href: "/admin/users",
      gradient: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50",
      textColor: "text-blue-600",
    },
    {
      title: "Total Maskapai",
      value: stats.totalAirlines,
      icon: "✈️",
      href: "/admin/airlines",
      gradient: "from-purple-500 to-purple-600",
      bgColor: "bg-purple-50",
      textColor: "text-purple-600",
    },
    {
      title: "Total Pesawat",
      value: stats.totalAircraft,
      icon: "🛫",
      href: "/admin/aircraft",
      gradient: "from-green-500 to-green-600",
      bgColor: "bg-green-50",
      textColor: "text-green-600",
    },
    {
      title: "Total Rute",
      value: stats.totalRoutes,
      icon: "📍",
      href: "/admin/routes",
      gradient: "from-orange-500 to-orange-600",
      bgColor: "bg-orange-50",
      textColor: "text-orange-600",
    },
    {
      title: "Total Penerbangan",
      value: stats.totalFlights,
      icon: "📅",
      href: "/admin/flights",
      gradient: "from-red-500 to-red-600",
      bgColor: "bg-red-50",
      textColor: "text-red-600",
    },
    {
      title: "Total Tiket",
      value: stats.totalTickets,
      icon: "🎫",
      href: "/admin/tickets",
      gradient: "from-indigo-500 to-indigo-600",
      bgColor: "bg-indigo-50",
      textColor: "text-indigo-600",
    },
  ];

  if (loading) {
    return (
      <ProtectedRoute roles={["admin"]}>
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
    <ProtectedRoute roles={["admin"]}>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-100 px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-black text-gray-900">Dashboard</h1>
              <p className="text-gray-500 mt-1">
                Selamat datang di panel admin maskapai
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                ● Online
              </span>
            </div>
          </div>
        </div>

        <div className="p-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {statCards.map((card) => (
              <Link key={card.href} href={card.href}>
                <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 p-6 cursor-pointer border border-gray-100 group overflow-hidden relative">
                  {/* Background gradient decoration */}
                  <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${card.gradient} opacity-5 rounded-full -translate-y-16 translate-x-16 group-hover:scale-150 transition-transform duration-500`}></div>

                  <div className="flex items-center justify-between relative z-10">
                    <div>
                      <p className="text-gray-500 text-sm font-medium">{card.title}</p>
                      <p className={`text-4xl font-black ${card.textColor} mt-2`}>
                        {card.value}
                      </p>
                    </div>
                    <div className={`text-4xl ${card.bgColor} p-4 rounded-2xl group-hover:scale-110 transition-transform duration-300`}>
                      {card.icon}
                    </div>
                  </div>

                  {/* Arrow indicator */}
                  <div className="flex items-center gap-2 mt-4 text-gray-400 group-hover:text-gray-600 transition">
                    <span className="text-sm">Lihat detail</span>
                    <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <span className="text-2xl">⚡</span>
              Akses Cepat
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {statCards.map((card) => (
                <Link key={`quick-${card.href}`} href={card.href}>
                  <button className={`w-full ${card.bgColor} hover:opacity-80 ${card.textColor} font-semibold py-4 px-4 rounded-xl transition-all duration-200 text-sm flex flex-col items-center gap-2 group`}>
                    <span className="text-2xl group-hover:scale-110 transition-transform">{card.icon}</span>
                    <span>{card.title.replace("Total ", "")}</span>
                  </button>
                </Link>
              ))}
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
            {/* Activity Overview */}
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <span className="text-xl">📈</span>
                Ringkasan Aktivitas
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                      <span className="text-lg">👥</span>
                    </div>
                    <span className="text-gray-700 font-medium">Total Pengguna Aktif</span>
                  </div>
                  <span className="text-xl font-bold text-gray-900">{stats.totalUsers}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                      <span className="text-lg">🎫</span>
                    </div>
                    <span className="text-gray-700 font-medium">Tiket Terjual</span>
                  </div>
                  <span className="text-xl font-bold text-gray-900">{stats.totalTickets}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                      <span className="text-lg">✈️</span>
                    </div>
                    <span className="text-gray-700 font-medium">Maskapai Partner</span>
                  </div>
                  <span className="text-xl font-bold text-gray-900">{stats.totalAirlines}</span>
                </div>
              </div>
            </div>

            {/* System Status */}
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <span className="text-xl">🔧</span>
                Status Sistem
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-gray-700 font-medium">API Server</span>
                  </div>
                  <span className="text-green-600 font-semibold">Online</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-gray-700 font-medium">Database</span>
                  </div>
                  <span className="text-green-600 font-semibold">Connected</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-gray-700 font-medium">Payment Gateway</span>
                  </div>
                  <span className="text-green-600 font-semibold">Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
