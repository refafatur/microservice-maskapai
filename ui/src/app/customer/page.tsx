"use client";

import { useState, useEffect } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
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
  rute?: { asal: string; tujuan: string };
}

interface Ticket {
  id: number;
  kode_tiket: string;
  status: string;
  harga: number;
  penerbangan?: {
    kode_penerbangan: string;
    tanggal: string;
    jam_berangkat: string;
    rute?: { asal: string; tujuan: string };
  };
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
  } catch {
    return dateString;
  }
};

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
  }).format(value);
};

const isTodayFlight = (dateString: string): boolean => {
  try {
    const flightDate = new Date(dateString);
    const today = new Date();
    return flightDate.toDateString() === today.toDateString();
  } catch {
    return false;
  }
};

const isUpcomingFlight = (dateString: string): boolean => {
  try {
    const flightDate = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return flightDate >= today;
  } catch {
    return false;
  }
};

export default function CustomerDashboard() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<
    "beranda" | "flight" | "tiket" | "profil"
  >("beranda");
  const [showUpcomingFlights, setShowUpcomingFlights] = useState(true);
  const [tripType, setTripType] = useState<"one-way" | "round-trip">("one-way");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [passengers, setPassengers] = useState(1);
  const [classType, setClassType] = useState("economy");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [allFlights, setAllFlights] = useState<Flight[]>([]); // Semua penerbangan untuk dropdown
  const [flights, setFlights] = useState<Flight[]>([]); // Hasil pencarian
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fungsi untuk mendapatkan penerbangan yang akan ditampilkan di beranda (hari ini/upcoming)
  const getHomeFlights = () => {
    return allFlights.filter((flight) => isUpcomingFlight(flight.tanggal));
  };

  const fetchFlights = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (from) params.asal = from;
      if (to) params.tujuan = to;
      if (departureDate) params.tanggal = departureDate;

      console.log("Fetching flights with params:", params);
      const response = await api.get("/penerbangan", { params });
      console.log("Response from API:", response.data);

      // Handle response format: { data: [...] }
      const flightsData = Array.isArray(response.data.data)
        ? response.data.data
        : Array.isArray(response.data.data?.data)
        ? response.data.data.data
        : [];

      console.log("Processed flights data:", flightsData);
      setFlights(flightsData);
      setError("");
    } catch (err: any) {
      console.error("Error fetching flights:", err);
      console.error("Error details:", err.response?.data);
      setError(
        `Gagal memuat penerbangan: ${
          err.response?.data?.message || err.message
        }`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ticketsRes, flightsRes] = await Promise.all([
          api.get("/my-tickets"),
          api.get("/penerbangan"),
        ]);

        console.log("Tickets response:", ticketsRes.data);
        console.log("Flights response:", flightsRes.data);

        // Handle tickets response (myTickets uses pagination)
        let ticketsData = [];
        if (ticketsRes.data.data?.data) {
          // If it's paginated response
          ticketsData = ticketsRes.data.data.data;
        } else if (Array.isArray(ticketsRes.data.data)) {
          // If it's direct array
          ticketsData = ticketsRes.data.data;
        }

        // Handle flights response
        const flightsData = Array.isArray(flightsRes.data.data)
          ? flightsRes.data.data
          : Array.isArray(flightsRes.data.data?.data)
          ? flightsRes.data.data.data
          : [];

        setTickets(ticketsData);
        setAllFlights(flightsData); // Simpan semua penerbangan
        setFlights(flightsData); // Set flights awal dengan semua data untuk beranda
      } catch (err: any) {
        console.error("Error fetching initial data:", err);
        console.error("Error details:", err.response?.data);
        setError("Gagal memuat data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <ProtectedRoute roles={["customer"]}>
        <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
          <p className="text-gray-600">Loading...</p>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute roles={["customer"]}>
      <div className="min-h-screen bg-gray-50">
        {/* Main Content - with padding for bottom nav */}
        <div className="mx-auto px-4 sm:px-6 md:px-8 py-6 sm:py-8 pb-28 sm:pb-32">
          {activeTab === "beranda" && (
            <div>
              {/* Book Your Flight Card */}
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-3xl p-6 sm:p-8 text-white mb-0">
                <h2 className="text-3xl sm:text-4xl font-bold mb-8">
                  Book your flight
                </h2>

                {/* Trip Type Tabs */}
                <div className="flex gap-6 mb-8 pb-4 border-b border-white border-opacity-30">
                  <button
                    type="button"
                    onClick={() => setTripType("one-way")}
                    className={`font-semibold text-lg pb-3 transition border-b-2 ${
                      tripType === "one-way"
                        ? "border-white text-white"
                        : "border-transparent text-white text-opacity-60 hover:text-opacity-80"
                    }`}
                  >
                    One Way
                  </button>
                  <button
                    type="button"
                    onClick={() => setTripType("round-trip")}
                    className={`font-semibold text-lg pb-3 transition border-b-2 ${
                      tripType === "round-trip"
                        ? "border-white text-white"
                        : "border-transparent text-white text-opacity-60 hover:text-opacity-80"
                    }`}
                  >
                    Round Trip
                  </button>
                </div>

                {/* Search Form */}
                <div className="bg-white rounded-2xl p-6 sm:p-8 text-gray-900 shadow-lg">
                  {/* From & To Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8 pb-6 border-b border-gray-100">
                    <div>
                      <label className="block text-xs text-gray-500 font-medium mb-3 uppercase tracking-wide">
                        From
                      </label>
                      <div className="flex items-center gap-2">
                        <select
                          value={from}
                          onChange={(e) => setFrom(e.target.value)}
                          aria-label="Departure city"
                          className="w-full text-xl font-bold text-gray-900 outline-none"
                        >
                          <option value="">Pilih Kota Asal</option>
                          {allFlights
                            .map((f) => f.rute?.asal)
                            .filter((v, i, a) => v && a.indexOf(v) === i)
                            .map((city) => (
                              <option key={city} value={city}>
                                {city}
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>
                    <div className="relative">
                      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-gray-400 text-2xl">
                        ↔
                      </div>
                      <label className="block text-xs text-gray-500 font-medium mb-3 uppercase tracking-wide">
                        To
                      </label>
                      <div className="flex items-center gap-2">
                        <select
                          value={to}
                          onChange={(e) => setTo(e.target.value)}
                          aria-label="Destination city"
                          className="w-full text-xl font-bold text-gray-900 outline-none"
                        >
                          <option value="">Pilih Kota Tujuan</option>
                          {allFlights
                            .map((f) => f.rute?.tujuan)
                            .filter((v, i, a) => v && a.indexOf(v) === i)
                            .map((city) => (
                              <option key={city} value={city}>
                                {city}
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Departure Date */}
                  <div className="mb-8 pb-6 border-b border-gray-100">
                    <label
                      htmlFor="departure"
                      className="block text-xs text-gray-500 font-medium mb-3 uppercase tracking-wide"
                    >
                      Departure Date
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        id="departure"
                        type="date"
                        value={departureDate}
                        onChange={(e) => setDepartureDate(e.target.value)}
                        className="flex-1 text-lg font-bold text-gray-900 outline-none"
                      />
                      <svg
                        className="w-6 h-6 text-gray-400 flex-shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Search Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("flight");
                    }}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-lg transition shadow-md text-lg"
                  >
                    Search Flight
                  </button>
                </div>
              </div>

              {/* Upcoming Flights Section */}
              <div className="bg-white rounded-b-3xl p-6 sm:p-8 border-t border-gray-100">
                <button
                  onClick={() => setShowUpcomingFlights(!showUpcomingFlights)}
                  className="w-full flex justify-between items-center hover:opacity-80 transition group"
                >
                  <h3 className="text-2xl font-bold text-gray-900">
                    Upcoming Flights
                  </h3>
                  <svg
                    className={`w-6 h-6 text-gray-600 transition-transform duration-300 ${
                      showUpcomingFlights ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 14l-7 7m0 0l-7-7m7 7V3"
                    />
                  </svg>
                </button>

                {showUpcomingFlights && (
                  <>
                    {getHomeFlights().length === 0 ? (
                      <p className="text-gray-600 text-center py-8">
                        No upcoming flights
                      </p>
                    ) : (
                      <div className="space-y-4 mt-6">
                        {getHomeFlights()
                          .slice(0, 5)
                          .map((flight) => (
                            <div
                              key={flight.id}
                              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                            >
                              {/* Flight Header */}
                              <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-200">
                                <div>
                                  <p className="text-xs text-gray-500">
                                    {formatTanggal(flight.tanggal)}
                                  </p>
                                  <p className="text-sm text-gray-500 mt-1">
                                    {flight.jam_berangkat} - {flight.jam_tiba}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="text-sm font-semibold text-gray-900">
                                    {flight.kode_penerbangan}
                                  </p>
                                </div>
                              </div>

                              {/* Flight Route */}
                              <div className="flex items-center justify-between mb-4">
                                <div>
                                  <p className="text-sm font-semibold text-gray-900">
                                    {flight.rute?.asal}
                                  </p>
                                </div>
                                <div className="flex-1 flex items-center justify-center px-4">
                                  <div className="flex-1 h-0.5 bg-gray-300"></div>
                                  <svg
                                    className="w-4 h-4 text-gray-400 mx-2"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M13 7l5 5m0 0l-5 5m5-5H6"
                                    />
                                  </svg>
                                  <div className="flex-1 h-0.5 bg-gray-300"></div>
                                </div>
                                <div>
                                  <p className="text-sm font-semibold text-gray-900">
                                    {flight.rute?.tujuan}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Available Flights Section */}
              <div className="mt-12">
                <div className="mb-6">
                  <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                    ✈️ Penerbangan Tersedia
                  </h3>
                  <p className="text-gray-600 text-sm sm:text-base">
                    Temukan dan pesan penerbangan Anda sekarang
                  </p>
                </div>

                {getHomeFlights().length === 0 ? (
                  <div className="bg-white rounded-lg shadow border border-gray-100 p-6 sm:p-8 text-center">
                    <p className="text-xs sm:text-base text-gray-600 mb-4">
                      Tidak ada penerbangan tersedia
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                    {getHomeFlights()
                      .slice(0, 6)
                      .map((flight) => (
                        <Link
                          key={flight.id}
                          href={`/flights?search=${flight.rute?.asal}-${flight.rute?.tujuan}`}
                        >
                          <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition border border-gray-100 overflow-hidden hover:border-blue-300 cursor-pointer group">
                            {/* Header with Status */}
                            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 sm:p-6 border-b border-gray-100">
                              <div className="flex justify-between items-start mb-4">
                                <div>
                                  <p className="text-xs text-gray-500 font-medium mb-1 uppercase">
                                    {formatTanggal(flight.tanggal)}
                                  </p>
                                  <p className="text-lg sm:text-xl font-bold text-gray-900">
                                    {flight.kode_penerbangan}
                                  </p>
                                </div>
                                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                                  {flight.kursi_tersedia} kursi
                                </span>
                              </div>

                              {/* Time */}
                              <div className="flex items-center gap-3 text-sm">
                                <div>
                                  <p className="text-gray-500 text-xs">
                                    Berangkat
                                  </p>
                                  <p className="font-bold text-gray-900">
                                    {flight.jam_berangkat}
                                  </p>
                                </div>
                                <svg
                                  className="w-5 h-5 text-gray-400 flex-shrink-0"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 5l7 7-7 7"
                                  />
                                </svg>
                                <div>
                                  <p className="text-gray-500 text-xs">Tiba</p>
                                  <p className="font-bold text-gray-900">
                                    {flight.jam_tiba}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Route */}
                            <div className="p-4 sm:p-6">
                              <div className="flex items-center justify-between mb-6">
                                <div>
                                  <p className="text-xs text-gray-500 mb-1">
                                    Dari
                                  </p>
                                  <p className="text-lg sm:text-xl font-bold text-gray-900">
                                    {flight.rute?.asal}
                                  </p>
                                </div>
                                <svg
                                  className="w-6 h-6 text-gray-300"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                                  />
                                </svg>
                                <div className="text-right">
                                  <p className="text-xs text-gray-500 mb-1">
                                    Ke
                                  </p>
                                  <p className="text-lg sm:text-xl font-bold text-gray-900">
                                    {flight.rute?.tujuan}
                                  </p>
                                </div>
                              </div>

                              {/* Price */}
                              <div className="pt-6 border-t border-gray-200">
                                <div className="flex justify-between items-center">
                                  <span className="text-gray-600 font-medium">
                                    Harga Mulai Dari
                                  </span>
                                  <span className="text-2xl font-bold text-blue-600">
                                    {formatCurrency(flight.harga_tiket)}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Button */}
                            <div className="px-4 sm:px-6 pb-4 sm:pb-6">
                              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 sm:py-3 rounded-lg transition group-hover:shadow-lg">
                                Pesan Sekarang
                              </button>
                            </div>
                          </div>
                        </Link>
                      ))}
                  </div>
                )}

                {getHomeFlights().length > 6 && (
                  <div className="text-center mt-8">
                    <Link href="/flights">
                      <button className="inline-block bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-3 px-8 rounded-lg transition shadow-lg">
                        Lihat Semua Penerbangan
                      </button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "flight" && (
            <div>
              {/* Header */}
              <div className="mb-8">
                <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
                  ✈️ Cari Penerbangan
                </h2>
                <p className="text-gray-600 text-sm sm:text-base">
                  Temukan penerbangan terbaik dengan harga terjangkau
                </p>
              </div>

              {/* Search Form */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-200 p-6 sm:p-8 mb-8 shadow-sm">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    fetchFlights();
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 sm:gap-4"
                >
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                      Dari
                    </label>
                    <select
                      value={from}
                      onChange={(e) => setFrom(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white font-medium text-gray-900"
                    >
                      <option value="">Pilih Kota</option>
                      {allFlights
                        .map((f) => f.rute?.asal)
                        .filter((v, i, a) => v && a.indexOf(v) === i)
                        .map((city) => (
                          <option key={city} value={city}>
                            {city}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                      Ke
                    </label>
                    <select
                      value={to}
                      onChange={(e) => setTo(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white font-medium text-gray-900"
                    >
                      <option value="">Pilih Kota</option>
                      {allFlights
                        .map((f) => f.rute?.tujuan)
                        .filter((v, i, a) => v && a.indexOf(v) === i)
                        .map((city) => (
                          <option key={city} value={city}>
                            {city}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                      Tanggal
                    </label>
                    <input
                      type="date"
                      value={departureDate}
                      onChange={(e) => setDepartureDate(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white font-medium text-gray-900"
                    />
                  </div>
                  <button
                    type="submit"
                    className="col-span-1 sm:col-span-2 md:col-span-1 md:self-end bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-2.5 rounded-lg transition shadow-md hover:shadow-lg"
                  >
                    Cari
                  </button>
                </form>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 flex items-center gap-3">
                  <span className="text-xl">⚠️</span>
                  <p className="font-medium">{error}</p>
                </div>
              )}

              {loading ? (
                <div className="text-center py-12">
                  <div className="inline-block">
                    <div className="animate-spin">
                      <svg
                        className="w-12 h-12 text-blue-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"
                        />
                      </svg>
                    </div>
                  </div>
                  <p className="text-gray-600 font-medium mt-4">
                    Sedang memuat penerbangan...
                  </p>
                </div>
              ) : flights.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
                  <div className="text-5xl mb-4">🛫</div>
                  <p className="text-gray-600 text-lg font-medium mb-2">
                    Tidak ada penerbangan tersedia
                  </p>
                  <p className="text-gray-500 text-sm">
                    Coba ubah filter pencarian Anda
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {flights.map((flight) => (
                    <div
                      key={flight.id}
                      className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 hover:border-blue-300 group"
                    >
                      <div className="p-4 sm:p-6">
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6">
                          {/* Route & Date Info */}
                          <div className="sm:col-span-3">
                            <p className="text-xs text-gray-500 font-semibold mb-2 uppercase tracking-wide">
                              {formatTanggal(flight.tanggal)}
                            </p>
                            <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-1">
                              {flight.rute?.asal}
                              <span className="text-gray-400 mx-2">→</span>
                              {flight.rute?.tujuan}
                            </h3>
                            <p className="text-sm text-gray-600 font-medium">
                              {flight.kode_penerbangan}
                            </p>
                          </div>

                          {/* Departure */}
                          <div className="sm:col-span-2 flex flex-col justify-center">
                            <p className="text-xs text-gray-500 font-semibold mb-2 uppercase tracking-wide">
                              Berangkat
                            </p>
                            <p className="text-2xl sm:text-3xl font-bold text-blue-600">
                              {flight.jam_berangkat}
                            </p>
                          </div>

                          {/* Arrow */}
                          <div className="hidden sm:flex sm:col-span-1 items-center justify-center">
                            <svg
                              className="w-6 h-6 text-gray-400"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M13 7l5 5m0 0l-5 5m5-5H6"
                              />
                            </svg>
                          </div>

                          {/* Arrival */}
                          <div className="sm:col-span-2 flex flex-col justify-center">
                            <p className="text-xs text-gray-500 font-semibold mb-2 uppercase tracking-wide">
                              Tiba
                            </p>
                            <p className="text-2xl sm:text-3xl font-bold text-green-600">
                              {flight.jam_tiba}
                            </p>
                          </div>

                          {/* Seats & Price */}
                          <div className="sm:col-span-2 flex flex-col justify-center items-end">
                            <div className="mb-3">
                              <p className="text-xs text-gray-500 font-semibold mb-1 uppercase tracking-wide">
                                Kursi Tersedia
                              </p>
                              <span
                                className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${
                                  flight.kursi_tersedia > 5
                                    ? "bg-green-100 text-green-700"
                                    : flight.kursi_tersedia > 0
                                    ? "bg-yellow-100 text-yellow-700"
                                    : "bg-red-100 text-red-700"
                                }`}
                              >
                                {flight.kursi_tersedia}
                              </span>
                            </div>
                            <p className="text-xs text-gray-500 font-semibold mb-1">
                              Harga
                            </p>
                            <p className="text-2xl font-bold text-blue-600">
                              {formatCurrency(flight.harga_tiket).split(",")[0]}
                            </p>
                          </div>

                          {/* Book Button */}
                          <div className="sm:col-span-2 flex items-end">
                            <button
                              onClick={async () => {
                                try {
                                  await api.post("/tiket", {
                                    penerbangan_id: flight.id,
                                  });
                                  alert("Tiket berhasil dipesan!");
                                  const [ticketsRes, flightsRes] =
                                    await Promise.all([
                                      api.get("/my-tickets"),
                                      api.get("/penerbangan"),
                                    ]);
                                  setTickets(
                                    ticketsRes.data.data?.data ||
                                      ticketsRes.data.data ||
                                      []
                                  );
                                  setFlights(
                                    Array.isArray(flightsRes.data.data)
                                      ? flightsRes.data.data
                                      : []
                                  );
                                } catch (err: any) {
                                  alert(
                                    err.response?.data?.message ||
                                      "Booking gagal"
                                  );
                                }
                              }}
                              disabled={flight.kursi_tersedia === 0}
                              className={`w-full py-3 px-4 rounded-lg font-bold transition-all duration-200 ${
                                flight.kursi_tersedia === 0
                                  ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                                  : "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-md hover:shadow-lg group-hover:shadow-lg"
                              }`}
                            >
                              {flight.kursi_tersedia === 0 ? "Penuh" : "Pesan"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Footer Info */}
              {flights.length > 0 && (
                <div className="mt-8 text-center text-sm text-gray-600">
                  <p>Menampilkan {flights.length} penerbangan</p>
                </div>
              )}
            </div>
          )}

          {activeTab === "tiket" && (
            <div>
              {/* Header */}
              <div className="mb-6 sm:mb-8">
                <h2 className="text-2xl sm:text-4xl font-bold text-gray-900">
                  Tiket
                </h2>
                <p className="text-gray-600 text-sm sm:text-base mt-2">
                  Kelola tiket pesawat Anda
                </p>
              </div>

              {/* Tickets Section */}
              {tickets.length === 0 ? (
                <div className="bg-white rounded-lg shadow border border-gray-100 p-6 sm:p-8 text-center">
                  <p className="text-xs sm:text-base text-gray-600 mb-4">
                    Anda belum memiliki tiket
                  </p>
                  <Link href="/flights">
                    <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 sm:py-3 px-4 sm:px-6 text-xs sm:text-base rounded-lg transition">
                      Pesan Sekarang
                    </button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {tickets.map((ticket) => (
                    <Link
                      key={ticket.id}
                      href={`/customer/tickets/${ticket.id}`}
                    >
                      <button
                        type="button"
                        className="w-full text-left border border-gray-200 rounded-lg p-4 hover:shadow-md hover:border-blue-300 transition bg-white"
                      >
                        {/* Ticket Header */}
                        <div className="flex justify-between items-start mb-4 pb-4 border-b border-gray-200">
                          <div>
                            <p className="text-xs text-gray-500 mb-1">
                              {ticket.penerbangan?.tanggal
                                ? formatTanggal(ticket.penerbangan.tanggal)
                                : "-"}
                            </p>
                            <p className="text-lg font-bold text-gray-900">
                              {ticket.kode_tiket}
                            </p>
                          </div>
                          <div>
                            <span
                              className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                                ticket.status === "booked"
                                  ? "bg-green-100 text-green-800"
                                  : ticket.status === "checked_in"
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {ticket.status}
                            </span>
                          </div>
                        </div>

                        {/* Route Info */}
                        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                          <div>
                            <p className="text-xs text-gray-500 mb-1">Dari</p>
                            <p className="text-sm font-semibold text-gray-900">
                              {ticket.penerbangan?.rute?.asal}
                            </p>
                          </div>
                          <svg
                            className="w-4 h-4 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13 7l5 5m0 0l-5 5m5-5H6"
                            />
                          </svg>
                          <div>
                            <p className="text-xs text-gray-500 mb-1">Ke</p>
                            <p className="text-sm font-semibold text-gray-900">
                              {ticket.penerbangan?.rute?.tujuan}
                            </p>
                          </div>
                        </div>
                      </button>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "profil" && (
            <div>
              {/* Header */}
              <div className="mb-6 sm:mb-8">
                <h2 className="text-2xl sm:text-4xl font-bold text-gray-900">
                  Profil Saya
                </h2>
                <p className="text-xs sm:text-base text-gray-600 mt-2">
                  Kelola informasi akun Anda
                </p>
              </div>

              {/* Profile Card */}
              <div className="bg-white rounded-lg shadow border border-gray-100 overflow-hidden">
                <div className="p-4 sm:p-6 md:p-8">
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 mb-6 sm:mb-8">
                    <div className="w-20 sm:w-24 h-20 sm:h-24 bg-blue-100 rounded-full flex-shrink-0 flex items-center justify-center text-3xl sm:text-4xl">
                      👤
                    </div>
                    <div className="text-center sm:text-left">
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-900">
                        {user?.name}
                      </h3>
                      <p className="text-xs sm:text-base text-gray-600">
                        {user?.email}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 sm:space-y-4 border-t border-gray-100 pt-6 sm:pt-8">
                    <div>
                      <label className="block text-xs sm:text-sm font-semibold text-gray-600 mb-2">
                        Nama Lengkap
                      </label>
                      <p className="text-base sm:text-lg text-gray-900">
                        {user?.name}
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs sm:text-sm font-semibold text-gray-600 mb-2">
                        Email
                      </label>
                      <p className="text-base sm:text-lg text-gray-900">
                        {user?.email}
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs sm:text-sm font-semibold text-gray-600 mb-2">
                        Role
                      </label>
                      <p className="text-base sm:text-lg text-gray-900 capitalize">
                        {user?.role}
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs sm:text-sm font-semibold text-gray-600 mb-2">
                        Status Member
                      </label>
                      <span className="inline-block px-3 sm:px-4 py-1 sm:py-2 text-xs sm:text-sm bg-green-100 text-green-800 font-semibold rounded-full">
                        Aktif
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 mt-6 sm:mt-8 pt-6 sm:pt-8 flex flex-col gap-2 sm:gap-3">
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                      <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 sm:py-3 px-4 sm:px-6 text-sm sm:text-base rounded-lg transition">
                        Edit Profil
                      </button>
                      <button className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-900 font-semibold py-2 sm:py-3 px-4 sm:px-6 text-sm sm:text-base rounded-lg transition">
                        Ubah Password
                      </button>
                    </div>
                    <Link href="/login">
                      <button className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 sm:py-3 px-4 sm:px-6 text-sm sm:text-base rounded-lg transition">
                        Logout
                      </button>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Additional Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 md:gap-6 mt-6 sm:mt-8">
                <div className="bg-white rounded-lg shadow border border-gray-100 p-4 sm:p-6">
                  <h4 className="text-base sm:text-lg font-bold text-gray-900 mb-3 sm:mb-4">
                    📊 Statistik
                  </h4>
                  <div className="space-y-2 sm:space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs sm:text-base text-gray-600">
                        Total Penerbangan
                      </span>
                      <span className="font-bold text-sm sm:text-lg text-blue-600">
                        {tickets.length}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs sm:text-base text-gray-600">
                        Tiket Aktif
                      </span>
                      <span className="font-bold text-sm sm:text-lg text-green-600">
                        {tickets.filter((t) => t.status === "booked").length}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs sm:text-base text-gray-600">
                        Total Pengeluaran
                      </span>
                      <span className="font-bold text-sm sm:text-lg text-orange-600">
                        {formatCurrency(
                          tickets.reduce((sum, t) => sum + t.harga, 0)
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow border border-gray-100 p-4 sm:p-6">
                  <h4 className="text-base sm:text-lg font-bold text-gray-900 mb-3 sm:mb-4">
                    ⚙️ Pengaturan
                  </h4>
                  <div className="space-y-2 sm:space-y-3">
                    <label className="flex items-center gap-2 sm:gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="w-4 sm:w-5 h-4 sm:h-5"
                      />
                      <span className="text-xs sm:text-base text-gray-700">
                        Notifikasi Email
                      </span>
                    </label>
                    <label className="flex items-center gap-2 sm:gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="w-4 sm:w-5 h-4 sm:h-5"
                      />
                      <span className="text-xs sm:text-base text-gray-700">
                        Informasi Penerbangan
                      </span>
                    </label>
                    <label className="flex items-center gap-2 sm:gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="w-4 sm:w-5 h-4 sm:h-5"
                      />
                      <span className="text-xs sm:text-base text-gray-700">
                        Promo & Penawaran
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Navigation Bar */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
          <div className="mx-auto flex justify-around items-center">
            <button
              onClick={() => setActiveTab("beranda")}
              className={`flex-1 flex flex-col items-center justify-center gap-1 py-4 transition-colors ${
                activeTab === "beranda"
                  ? "text-blue-600"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <span className="text-2xl">🏠</span>
              <span className="text-xs font-semibold">Beranda</span>
            </button>
            <button
              onClick={() => setActiveTab("flight")}
              className={`flex-1 flex flex-col items-center justify-center gap-1 py-4 transition-colors ${
                activeTab === "flight"
                  ? "text-blue-600"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <span className="text-2xl">✈️</span>
              <span className="text-xs font-semibold">Penerbangan</span>
            </button>
            <button
              onClick={() => setActiveTab("tiket")}
              className={`flex-1 flex flex-col items-center justify-center gap-1 py-4 transition-colors ${
                activeTab === "tiket"
                  ? "text-blue-600"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <span className="text-2xl">🎫</span>
              <span className="text-xs font-semibold">Tiket Saya</span>
            </button>
            <button
              onClick={() => setActiveTab("profil")}
              className={`flex-1 flex flex-col items-center justify-center gap-1 py-4 transition-colors ${
                activeTab === "profil"
                  ? "text-blue-600"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <span className="text-2xl">👤</span>
              <span className="text-xs font-semibold">Profil</span>
            </button>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
