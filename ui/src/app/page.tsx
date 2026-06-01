"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import api from "@/lib/api";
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

interface Route {
  id: number;
  kota_asal: string;
  negara_asal: string;
  kota_tujuan: string;
  negara_tujuan: string;
  jarak_km: number;
  durasi_menit: number;
}

interface Airline {
  id: number;
  kode_maskapai: string;
  nama_maskapai: string;
  negara: string;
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

const formatTanggal = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    return `${month} ${day}, ${year}`;
  } catch (e) {
    return dateString;
  }
};

const formatPrice = (price: number): string => {
  return `Rp ${Math.floor(price).toLocaleString("id-ID")}`;
};

export default function Home() {
  const { user, isAuthenticated } = useAuthStore();
  const [flights, setFlights] = useState<Flight[]>([]);
  const [airlines, setAirlines] = useState<Airline[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);

  const [tripType, setTripType] = useState("one-way");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [passengers, setPassengers] = useState(1);
  const [searchResults, setSearchResults] = useState<Flight[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [flightsRes, routesRes, airlinesRes] = await Promise.all([
        api.get("/penerbangan"),
        api.get("/rute"),
        api.get("/airlines"),
      ]);

      const getResponseData = (response: any) => {
        if (response.data?.data?.data) return response.data.data.data;
        if (response.data?.data) return response.data.data;
        if (Array.isArray(response.data)) return response.data;
        return response.data || [];
      };

      const flightData = getResponseData(flightsRes);
      const routeData = getResponseData(routesRes);
      const airlineData = getResponseData(airlinesRes);

      setFlights(Array.isArray(flightData) ? flightData : []);
      setRoutes(Array.isArray(routeData) ? routeData : []);
      setAirlines(Array.isArray(airlineData) ? airlineData : []);
    } catch (err) {
      console.error("Gagal memuat data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();

    if (!from || !to || !departureDate) {
      alert("Silakan isi semua kolom yang diperlukan");
      return;
    }

    const results = flights.filter((flight) => {
      const flightDate = flight.tanggal?.split("T")[0];
      const selectedDate = new Date(departureDate).toISOString().split("T")[0];

      const matchesRoute =
        flight.rute?.kota_asal?.toLowerCase().includes(from.toLowerCase()) &&
        flight.rute?.kota_tujuan?.toLowerCase().includes(to.toLowerCase());
      const matchesDate = flightDate === selectedDate;
      const matchesSeats = flight.kursi_tersedia >= passengers;

      return matchesRoute && matchesDate && matchesSeats;
    });

    setSearchResults(results);
    setHasSearched(true);
  };

  const uniqueAsal = Array.from(
    new Map(routes.map((r) => [r.kota_asal, r])).values()
  );

  const uniqueTujuan = Array.from(
    new Map(routes.map((r) => [r.kota_tujuan, r])).values()
  );

  const topDeals = flights
    .sort((a, b) => a.harga_tiket - b.harga_tiket)
    .slice(0, 3);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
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
              <Link href="/" className="text-blue-600 font-medium text-sm border-b-2 border-blue-600 pb-1">
                Home
              </Link>
              <Link href="/display" className="text-gray-600 hover:text-blue-600 font-medium text-sm transition">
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
      <section className="bg-gradient-to-b from-gray-50 via-white to-gray-50 pt-8 pb-16 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          {/* Hero Content */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center min-h-[400px]">
            {/* Left: Text */}
            <div className="z-10">
              <p className="text-gray-500 text-sm font-medium tracking-widest mb-4 uppercase">
                Ready Take-Off
              </p>
              <h1 className="text-5xl lg:text-6xl font-black text-gray-900 leading-tight tracking-tight">
                CONVENIENT ONLINE
              </h1>
              <h2 className="text-5xl lg:text-6xl font-black text-gray-900 leading-tight tracking-tight">
                FLIGHT BOOKING SERVICES
              </h2>
            </div>

            {/* Right: Airplane Image */}
            <div className="relative flex justify-center lg:justify-end">
              <img
                src="/pesawat.png"
                alt="Airplane"
                className="w-full max-w-lg lg:max-w-xl h-auto object-contain drop-shadow-2xl transform hover:scale-105 transition duration-500"
              />
            </div>
          </div>

          {/* Search Form */}
          <div className="mt-8 lg:-mt-8 relative z-20">
            <form
              onSubmit={handleSearch}
              className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
            >
              {/* Trip Type */}
              <div className="bg-gray-50 px-8 py-4 flex flex-wrap gap-6 border-b border-gray-100">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="radio"
                    value="one-way"
                    checked={tripType === "one-way"}
                    onChange={(e) => setTripType(e.target.value)}
                    className="w-4 h-4 accent-blue-600"
                  />
                  <span className="text-sm text-gray-700 font-medium group-hover:text-blue-600 transition">
                    One way
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="radio"
                    value="round-trip"
                    checked={tripType === "round-trip"}
                    onChange={(e) => setTripType(e.target.value)}
                    className="w-4 h-4 accent-blue-600"
                  />
                  <span className="text-sm text-gray-700 font-medium group-hover:text-blue-600 transition">
                    Round trip
                  </span>
                </label>
              </div>

              {/* Form Fields */}
              <div className="p-6 lg:p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 lg:gap-6 items-end">
                  {/* From */}
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      </svg>
                      From
                    </label>
                    <select
                      id="from"
                      value={from}
                      onChange={(e) => setFrom(e.target.value)}
                      className="w-full px-4 py-3.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 font-medium bg-gray-50 hover:bg-white transition"
                    >
                      <option value="">Select city</option>
                      {uniqueAsal.map((route) => (
                        <option key={route.id} value={route.kota_asal}>
                          {route.kota_asal}, {route.negara_asal}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Swap Button - Hidden on mobile */}
                  <div className="hidden lg:flex items-center justify-center -mx-3">
                    <button
                      type="button"
                      onClick={() => {
                        const temp = from;
                        setFrom(to);
                        setTo(temp);
                      }}
                      className="p-2 bg-white border border-gray-200 rounded-full hover:bg-blue-50 hover:border-blue-200 transition shadow-sm"
                    >
                      <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                      </svg>
                    </button>
                  </div>

                  {/* To */}
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      </svg>
                      To
                    </label>
                    <select
                      id="to"
                      value={to}
                      onChange={(e) => setTo(e.target.value)}
                      className="w-full px-4 py-3.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 font-medium bg-gray-50 hover:bg-white transition"
                    >
                      <option value="">Select city</option>
                      {uniqueTujuan.map((route) => (
                        <option key={route.id} value={route.kota_tujuan}>
                          {route.kota_tujuan}, {route.negara_tujuan}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Departure Date */}
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Depart
                    </label>
                    <input
                      type="date"
                      value={departureDate}
                      onChange={(e) => setDepartureDate(e.target.value)}
                      className="w-full px-4 py-3.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 font-medium bg-gray-50 hover:bg-white transition"
                    />
                  </div>

                  {/* Return Date - Only show for round trip */}
                  {tripType === "round-trip" && (
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Return
                      </label>
                      <input
                        type="date"
                        value={returnDate}
                        onChange={(e) => setReturnDate(e.target.value)}
                        className="w-full px-4 py-3.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 font-medium bg-gray-50 hover:bg-white transition"
                      />
                    </div>
                  )}

                  {/* Search Button */}
                  <div className="flex justify-center lg:justify-end">
                    <button
                      type="submit"
                      className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition transform hover:scale-105"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Search Results */}
      {hasSearched && (
        <section className="py-12 bg-gray-50">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Hasil Pencarian
            </h2>

            {searchResults.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl shadow-sm">
                <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-gray-600 text-lg">
                  Tidak ada penerbangan yang sesuai dengan kriteria Anda
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {searchResults.map((flight) => (
                  <div
                    key={flight.id}
                    className="bg-white rounded-2xl p-6 hover:shadow-xl transition border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-4"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-6">
                        <div className="text-center">
                          <p className="font-bold text-xl text-gray-900">
                            {formatJam(flight.jam_berangkat)}
                          </p>
                          <p className="text-sm text-gray-600">
                            {flight.rute?.kota_asal}
                          </p>
                        </div>

                        <div className="flex-1 max-w-[200px]">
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
                          <p className="font-bold text-xl text-gray-900">
                            {formatJam(flight.jam_tiba)}
                          </p>
                          <p className="text-sm text-gray-600">
                            {flight.rute?.kota_tujuan}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="text-center md:text-right">
                      <p className="text-sm text-gray-500 mb-1">
                        {flight.airline?.nama_maskapai}
                      </p>
                      <p className="text-2xl font-bold text-blue-600">
                        {formatPrice(flight.harga_tiket)}
                      </p>
                      <p className="text-xs text-gray-500 mb-3">
                        {flight.kursi_tersedia} kursi tersedia
                      </p>
                      <Link
                        href={
                          isAuthenticated
                            ? `/customer?flight=${flight.id}`
                            : `/login?redirect=booking&flight=${flight.id}`
                        }
                        className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2.5 rounded-full transition shadow-md hover:shadow-lg"
                      >
                        Pesan Sekarang
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Top Flight Deals */}
      {!hasSearched && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-black text-gray-900 mb-3">
                TOP FLIGHT DEALS
              </h2>
              <p className="text-gray-500 max-w-xl mx-auto">
                Discover our best flight deals to the most popular destinations at unbeatable prices
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Featured Deal - Large Card */}
              {topDeals[0] && (
                <div className="bg-gradient-to-br from-blue-50 to-white rounded-3xl overflow-hidden border border-gray-100 group hover:shadow-xl transition lg:row-span-2">
                  <div className="relative h-64 lg:h-80 overflow-hidden">
                    <img
                      src="/destination.png"
                      alt="Travel Destination"
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                    <div className="absolute bottom-6 left-6 right-6">
                      <span className="inline-block px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded-full mb-2">
                        LIMITED OFFER
                      </span>
                      <h3 className="text-white font-bold text-xl">
                        {topDeals[0].rute?.kota_asal} → {topDeals[0].rute?.kota_tujuan}
                      </h3>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {topDeals[0].airline?.nama_maskapai || "Premium Airlines"}
                        </p>
                        <p className="text-sm text-gray-500">
                          {topDeals[0].pesawat?.tipe_pesawat || "Modern Aircraft"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-sm text-gray-500">Starting from</p>
                        <p className="text-3xl font-bold text-blue-600">
                          {formatPrice(topDeals[0].harga_tiket)}
                        </p>
                      </div>
                      <Link
                        href={
                          isAuthenticated
                            ? `/customer?flight=${topDeals[0].id}`
                            : `/login?redirect=booking&flight=${topDeals[0].id}`
                        }
                        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-full transition shadow-md hover:shadow-lg"
                      >
                        Book Now
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              {/* Right Column - Smaller Cards */}
              <div className="space-y-6">
                {topDeals.slice(1, 3).map((deal) => (
                  <div
                    key={deal.id}
                    className="bg-white rounded-2xl p-5 border border-gray-100 hover:shadow-lg transition flex items-center gap-5"
                  >
                    <div className="w-24 h-24 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0 overflow-hidden">
                      <img
                        src="/hotel.png"
                        alt="Deal Image"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-900 truncate">
                        {deal.rute?.kota_asal} → {deal.rute?.kota_tujuan}
                      </h3>
                      <p className="text-sm text-gray-500 mb-2">
                        {deal.airline?.nama_maskapai}
                      </p>
                      <p className="text-xl font-bold text-blue-600">
                        {formatPrice(deal.harga_tiket)}
                      </p>
                    </div>
                    <Link
                      href={
                        isAuthenticated
                          ? `/customer?flight=${deal.id}`
                          : `/login?redirect=booking&flight=${deal.id}`
                      }
                      className="px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-600 font-medium rounded-full transition text-sm flex-shrink-0"
                    >
                      Details
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Most Popular Airlines */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-black text-gray-900 mb-3">
              MOST POPULAR AIRLINES
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              The world's leading airlines offer top-notch services ensuring memorable travel experiences for passengers
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {airlines.slice(0, 4).map((airline, index) => (
              <div
                key={airline.id}
                className="bg-white rounded-2xl overflow-hidden hover:shadow-xl transition group border border-gray-100"
              >
                <div className="relative h-40 overflow-hidden bg-gradient-to-br from-gray-100 to-gray-50">
                  <img
                    src="/airplane_hero.png"
                    alt={airline.nama_maskapai}
                    className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                </div>
                <div className="p-4 text-center">
                  <h3 className="font-bold text-gray-900 mb-1">
                    {airline.nama_maskapai}
                  </h3>
                  <p className="text-sm text-gray-500 mb-3">{airline.negara}</p>
                  <span className="inline-block px-4 py-1.5 bg-blue-50 text-blue-600 text-sm font-medium rounded-full">
                    {airline.kode_maskapai}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* Popular Routes */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-black text-gray-900 mb-3">
              POPULAR ROUTES
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              Explore our most traveled flight routes
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from(
              new Map(
                routes.map((r) => [`${r.kota_asal}|${r.kota_tujuan}`, r])
              ).values()
            )
              .slice(0, 6)
              .map((route, idx) => (
                <div
                  key={`${route.kota_asal}-${route.kota_tujuan}-${idx}`}
                  className="bg-white rounded-2xl overflow-hidden hover:shadow-xl transition group border border-gray-100"
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="font-bold text-gray-900 text-lg">
                          {route.kota_asal}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {route.negara_asal}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 px-4">
                        <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                        <div className="w-16 h-px bg-blue-600"></div>
                        <svg className="w-5 h-5 text-blue-600 transform rotate-90" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                        </svg>
                        <div className="w-16 h-px bg-blue-600"></div>
                        <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                      </div>

                      <div className="text-right">
                        <h3 className="font-bold text-gray-900 text-lg">
                          {route.kota_tujuan}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {route.negara_tujuan}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between py-4 border-t border-gray-100">
                      <div className="text-center">
                        <p className="text-xs text-gray-500 uppercase">Jarak</p>
                        <p className="font-bold text-gray-900">{route.jarak_km} km</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-500 uppercase">Durasi</p>
                        <p className="font-bold text-gray-900">
                          {Math.floor(route.durasi_menit / 60)}h {route.durasi_menit % 60}m
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setFrom(route.kota_asal);
                          setTo(route.kota_tujuan);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-full transition text-sm"
                      >
                        Explore
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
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
                <li><Link href="/display" className="text-gray-400 hover:text-white transition text-sm">Flights</Link></li>
                <li><Link href="/display" className="text-gray-400 hover:text-white transition text-sm">Routes</Link></li>
                <li><Link href="/display" className="text-gray-400 hover:text-white transition text-sm">Airlines</Link></li>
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
