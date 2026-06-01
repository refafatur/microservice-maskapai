"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";

interface Flight {
  id: number;
  kode_penerbangan: string;
  tanggal: string;
  jam_berangkat: string;
  jam_tiba: string;
  status: string;
  harga_tiket: number;
  kursi_tersedia: number;
  airline?: {
    id: number;
    nama_maskapai: string;
    negara: string;
  };
  rute?: {
    id: number;
    kota_asal: string;
    negara_asal: string;
    kota_tujuan: string;
    negara_tujuan: string;
    jarak_km: number;
    durasi_menit: number;
  };
  pesawat?: {
    id: number;
    kode_pesawat: string;
    tipe_pesawat: string;
    kapasitas: number;
  };
}

const formatJam = (timeString: string): string => {
  try {
    const [hours, minutes] = timeString.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${String(displayHour).padStart(2, "0")}:${minutes} ${ampm}`;
  } catch (e) {
    return timeString;
  }
};

const getDurationText = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
};

const formatPrice = (price: number): string => {
  return `Rp ${Math.floor(price).toLocaleString("id-ID")}`;
};

export default function DisplayPage() {
  const { user, isAuthenticated } = useAuthStore();
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null);

  useEffect(() => {
    fetchFlights();
  }, []);

  const fetchFlights = async () => {
    try {
      const response = await api.get("/penerbangan");
      const getResponseData = (resp: any) => {
        if (resp.data?.data?.data) return resp.data.data.data;
        if (resp.data?.data) return resp.data.data;
        if (Array.isArray(resp.data)) return resp.data;
        return resp.data || [];
      };
      const data = getResponseData(response);
      setFlights(Array.isArray(data) ? data : []);

      if (Array.isArray(data) && data.length > 0) {
        const firstRoute = data[0].rute;
        if (firstRoute) {
          setSelectedRoute(`${firstRoute.kota_asal}|${firstRoute.kota_tujuan}`);
        }
      }
    } catch (err) {
      console.error("Gagal memuat penerbangan:", err);
    } finally {
      setLoading(false);
    }
  };

  const uniqueRoutes = Array.from(
    new Map(
      flights.map((flight) => [
        `${flight.rute?.kota_asal}|${flight.rute?.kota_tujuan}`,
        flight.rute,
      ])
    ).values()
  );

  const filteredFlights = selectedRoute
    ? flights.filter(
      (flight) =>
        `${flight.rute?.kota_asal}|${flight.rute?.kota_tujuan}` ===
        selectedRoute
    )
    : flights;

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-500 border-solid mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Memuat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white sticky top-0 z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <span className="text-xl font-bold text-gray-900">Travel<span className="text-blue-600">agency</span></span>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-8">
              <Link href="/" className="text-gray-600 hover:text-blue-600 font-medium text-sm transition">
                Home
              </Link>
              <Link href="/display" className="text-blue-600 font-medium text-sm border-b-2 border-blue-600 pb-1">
                Display
              </Link>
            </nav>

            {/* Auth Buttons */}
            <div className="flex items-center gap-3">
              {!isAuthenticated ? (
                <Link
                  href="/login"
                  className="px-6 py-2.5 bg-blue-600 text-white rounded-full text-sm font-medium hover:bg-blue-700 transition shadow-md hover:shadow-lg"
                >
                  Sign In
                </Link>
              ) : (
                <div className="flex items-center gap-4">
                  <span className="text-gray-700 font-medium text-sm">
                    {user?.name}
                  </span>
                  <Link
                    href={user?.role === "admin" ? "/admin" : "/customer"}
                    className="px-5 py-2.5 bg-blue-600 text-white rounded-full text-sm font-medium hover:bg-blue-700 transition"
                  >
                    {user?.role === "admin" ? "Admin" : "Booking"}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-gray-50 to-white py-12">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h1 className="text-4xl lg:text-5xl font-black text-gray-900 mb-4">
            AVAILABLE FLIGHTS
          </h1>
          <p className="text-gray-500 text-lg">
            Choose from {flights.length} available flights to your destination
          </p>
        </div>
      </section>

      {/* Route Filter */}
      <section className="bg-white py-6 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          {uniqueRoutes.length > 0 && (
            <div className="flex flex-wrap gap-3 justify-center">
              <button
                onClick={() => setSelectedRoute(null)}
                className={`px-6 py-3 rounded-full font-medium text-sm transition ${selectedRoute === null
                    ? "bg-blue-600 text-white shadow-lg"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
              >
                All Routes
              </button>

              {uniqueRoutes.map((route) => {
                const routeKey = `${route?.kota_asal}|${route?.kota_tujuan}`;
                const isSelected = selectedRoute === routeKey;
                return (
                  <button
                    key={routeKey}
                    onClick={() => setSelectedRoute(routeKey)}
                    className={`px-6 py-3 rounded-full font-medium text-sm transition ${isSelected
                        ? "bg-blue-600 text-white shadow-lg"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                  >
                    {route?.kota_asal} → {route?.kota_tujuan}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Flights Grid */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          {filteredFlights.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm p-12 text-center border border-gray-100">
              <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-gray-600 text-lg">
                Tidak ada penerbangan yang tersedia untuk rute ini
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredFlights.map((flight) => (
                <div
                  key={flight.id}
                  className="bg-white rounded-2xl overflow-hidden hover:shadow-xl transition duration-300 border border-gray-100 group"
                >
                  {/* Card Header */}
                  <div className="bg-gradient-to-r from-blue-600 to-blue-500 p-5 text-white">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-lg">
                          {flight.rute?.kota_asal} → {flight.rute?.kota_tujuan}
                        </h3>
                        <p className="text-blue-100 text-sm mt-1">
                          {flight.airline?.nama_maskapai || "Airline"}
                        </p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${flight.status === 'terjadwal'
                          ? 'bg-green-100 text-green-700'
                          : flight.status === 'dibatalkan'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-white text-blue-600'
                        }`}>
                        {flight.status}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-6">
                    {/* Flight Time */}
                    <div className="flex items-center justify-between mb-6">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-gray-900">
                          {formatJam(flight.jam_berangkat)}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          {flight.rute?.kota_asal}
                        </p>
                      </div>

                      <div className="flex-1 px-4">
                        <p className="text-xs text-gray-500 text-center mb-2">
                          {getDurationText(flight.rute?.durasi_menit || 0)}
                        </p>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-px bg-gray-300"></div>
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                            <svg className="w-4 h-4 text-blue-600 transform rotate-90" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                            </svg>
                          </div>
                          <div className="flex-1 h-px bg-gray-300"></div>
                        </div>
                        <p className="text-xs text-gray-500 text-center mt-2">
                          Direct
                        </p>
                      </div>

                      <div className="text-center">
                        <p className="text-2xl font-bold text-gray-900">
                          {formatJam(flight.jam_tiba)}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          {flight.rute?.kota_tujuan}
                        </p>
                      </div>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-gray-100 my-4"></div>

                    {/* Flight Details */}
                    <div className="grid grid-cols-2 gap-4 text-sm mb-6">
                      <div>
                        <p className="text-gray-500">Aircraft</p>
                        <p className="font-semibold text-gray-900">
                          {flight.pesawat?.tipe_pesawat || "N/A"}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Distance</p>
                        <p className="font-semibold text-gray-900">
                          {flight.rute?.jarak_km} km
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Available Seats</p>
                        <p className="font-semibold text-gray-900">
                          {flight.kursi_tersedia}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Price</p>
                        <p className="font-bold text-blue-600">
                          {formatPrice(flight.harga_tiket)}
                        </p>
                      </div>
                    </div>

                    {/* Book Button */}
                    <Link
                      href={
                        isAuthenticated
                          ? `/customer?flight=${flight.id}`
                          : `/login?redirect=booking&flight=${flight.id}`
                      }
                      className="w-full block text-center bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-full transition shadow-md hover:shadow-lg"
                    >
                      Book Now
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            {/* Brand */}
            <div>
              <h3 className="text-xl font-bold mb-4">
                Travel<span className="text-blue-400">agency</span>
              </h3>
              <p className="text-gray-400 text-sm">
                Your trusted partner for convenient online flight booking services.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2">
                <li><Link href="/" className="text-gray-400 hover:text-white transition text-sm">Home</Link></li>
                <li><Link href="/display" className="text-gray-400 hover:text-white transition text-sm">Flights</Link></li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-400 hover:text-white transition text-sm">Help Center</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition text-sm">Contact Us</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition text-sm">FAQs</a></li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>📧 support@travelagency.com</li>
                <li>📞 +62 21 1234 5678</li>
                <li>📍 Jakarta, Indonesia</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center">
            <p className="text-gray-500 text-sm">
              &copy; 2026 Travel Agency. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
