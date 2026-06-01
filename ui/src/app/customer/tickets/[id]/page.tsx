"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import api from "@/lib/api";

interface TicketDetail {
  id: number;
  user_id: number;
  penerbangan_id: number;
  kode_tiket: string;
  status: string;
  harga: number;
  nomor_kursi: string;
  qr_code?: string;
  created_at?: string;
  updated_at?: string;
  user?: {
    id: number;
    name: string;
    email: string;
  };
  penerbangan?: {
    id: number;
    kode_penerbangan: string;
    tanggal: string;
    jam_berangkat: string;
    jam_tiba: string;
    status: string;
    rute?: {
      id: number;
      asal: string;
      tujuan: string;
    };
    pesawat?: {
      id: number;
      nama_pesawat: string;
      kode_pesawat: string;
      tipe_pesawat: string;
      kapasitas: number;
      airline_id: number;
    };
    airline?: {
      id: number;
      nama: string;
      kode: string;
    };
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

    return `${dayName}, ${day} ${month} ${year}`;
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

const calculateDuration = (jamBerangkat: string, jamTiba: string): string => {
  try {
    const [startHour, startMin] = jamBerangkat.split(":").map(Number);
    const [endHour, endMin] = jamTiba.split(":").map(Number);

    let startTotalMin = startHour * 60 + startMin;
    let endTotalMin = endHour * 60 + endMin;

    if (endTotalMin <= startTotalMin) {
      endTotalMin += 24 * 60; // Tambah 24 jam jika tiba hari berikutnya
    }

    const diffMin = endTotalMin - startTotalMin;
    const hours = Math.floor(diffMin / 60);
    const mins = diffMin % 60;

    return `~${hours}h ${mins}m`;
  } catch {
    return "-";
  }
};

const getStatusColor = (
  status: string
): {
  bg: string;
  text: string;
  label: string;
} => {
  switch (status) {
    case "booked":
      return { bg: "bg-green-100", text: "text-green-800", label: "Terjual" };
    case "checked_in":
      return { bg: "bg-blue-100", text: "text-blue-800", label: "Check-in" };
    case "cancelled":
      return { bg: "bg-red-100", text: "text-red-800", label: "Batal" };
    default:
      return { bg: "bg-gray-100", text: "text-gray-800", label: status };
  }
};

export default function TicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const ticketId = params.id as string;

  const [ticket, setTicket] = useState<TicketDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTicketDetail = async () => {
      try {
        const response = await api.get(`/my-tickets/${ticketId}`);
        const ticketData = response.data.data || response.data;
        setTicket(ticketData);
        setError(null);
      } catch (err: any) {
        setError(err.response?.data?.message || "Gagal memuat detail tiket");
        setTicket(null);
      } finally {
        setLoading(false);
      }
    };

    if (ticketId) {
      fetchTicketDetail();
    }
  }, [ticketId]);

  const handleDownload = () => {
    // TODO: Implement ticket download/print
    alert("Fitur download sedang dalam pengembangan");
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Memuat detail tiket...</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (error || !ticket) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 sm:p-6 md:p-8">
          <div className="max-w-2xl mx-auto">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6 font-semibold"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Kembali
            </button>
            <div className="bg-white rounded-lg shadow-lg p-6 sm:p-8 text-center border border-red-100">
              <svg
                className="w-12 h-12 text-red-500 mx-auto mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4v2m0 0a9 9 0 110-18 9 9 0 010 18z"
                />
              </svg>
              <p className="text-gray-700 text-lg">
                {error || "Tiket tidak ditemukan"}
              </p>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  const statusColor = getStatusColor(ticket.status);
  const duration = calculateDuration(
    ticket.penerbangan?.jam_berangkat || "00:00",
    ticket.penerbangan?.jam_tiba || "00:00"
  );

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 sm:p-6 md:p-8">
        <div className="max-w-2xl mx-auto">
          {/* Back Button */}
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6 font-semibold"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Kembali ke Tiket
          </button>

          {/* Main Ticket Card */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-t-2xl p-6 sm:p-8 text-white shadow-xl">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-blue-100 text-sm font-medium mb-2">
                  Booking ID
                </p>
                <h1 className="text-3xl sm:text-4xl font-bold">
                  {ticket.kode_tiket}
                </h1>
              </div>
              <span
                className={`inline-block px-4 py-2 rounded-full font-semibold text-sm ${statusColor.bg} ${statusColor.text}`}
              >
                {statusColor.label}
              </span>
            </div>

            {/* Route Summary */}
            <div className="flex items-center justify-between pt-6 border-t border-blue-400">
              <div>
                <p className="text-blue-100 text-xs font-medium mb-1">DARI</p>
                <p className="text-2xl font-bold">
                  {ticket.penerbangan?.rute?.asal
                    ?.substring(0, 3)
                    .toUpperCase() || "DEL"}
                </p>
                <p className="text-sm text-blue-100 mt-1">
                  {ticket.penerbangan?.rute?.asal || "-"}
                </p>
              </div>

              <div className="flex-1 flex flex-col items-center gap-2 px-4">
                <p className="text-blue-100 text-xs font-medium">{duration}</p>
                <div className="flex-1 h-0.5 w-16 bg-blue-300"></div>
                <svg
                  className="w-6 h-6 text-blue-100"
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
                <div className="flex-1 h-0.5 w-16 bg-blue-300"></div>
              </div>

              <div>
                <p className="text-blue-100 text-xs font-medium mb-1">KE</p>
                <p className="text-2xl font-bold">
                  {ticket.penerbangan?.rute?.tujuan
                    ?.substring(0, 3)
                    .toUpperCase() || "DAC"}
                </p>
                <p className="text-sm text-blue-100 mt-1">
                  {ticket.penerbangan?.rute?.tujuan || "-"}
                </p>
              </div>
            </div>
          </div>

          {/* White Details Section */}
          <div className="bg-white rounded-b-2xl shadow-xl overflow-hidden">
            {/* Flight Details */}
            <div className="p-6 sm:p-8 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Detail Penerbangan
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                <div>
                  <p className="text-xs text-gray-500 font-medium mb-2">
                    Tanggal
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-gray-900">
                    {formatTanggal(ticket.penerbangan?.tanggal || "")}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium mb-2">
                    Waktu Berangkat
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-gray-900">
                    {ticket.penerbangan?.jam_berangkat}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium mb-2">
                    Waktu Tiba
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-gray-900">
                    {ticket.penerbangan?.jam_tiba}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium mb-2">
                    Maskapai
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-gray-900">
                    {ticket.penerbangan?.airline?.nama || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium mb-2">
                    Flight Code
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-gray-900">
                    {ticket.penerbangan?.kode_penerbangan || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium mb-2">
                    Tipe Pesawat
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-gray-900">
                    {ticket.penerbangan?.pesawat?.tipe_pesawat || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium mb-2">
                    Kapasitas
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-gray-900">
                    {ticket.penerbangan?.pesawat?.kapasitas || "N/A"}
                  </p>
                </div>
              </div>
            </div>

            {/* Passenger & Seat Details */}
            <div className="p-6 sm:p-8 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Detail Penumpang & Kursi
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <p className="text-xs text-gray-500 font-medium mb-2">
                    Nama Penumpang
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-gray-900">
                    {ticket.user?.name || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium mb-2">
                    Email
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-gray-900">
                    {ticket.user?.email || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium mb-2">
                    Nomor Kursi
                  </p>
                  <p className="text-lg font-bold text-blue-600">
                    {ticket.nomor_kursi}
                  </p>
                </div>
              </div>
            </div>

            {/* Baggage & Preferences */}
            <div className="p-6 sm:p-8 border-b border-gray-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <p className="text-xs text-gray-500 font-medium mb-2">
                    Harga Tiket
                  </p>
                  <p className="text-lg font-bold text-green-600">
                    {formatCurrency(ticket.harga)}
                  </p>
                </div>
              </div>
            </div>

            {/* PNR Section */}
            <div className="p-6 sm:p-8 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 font-medium mb-2">
                    PNR (Booking Reference)
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {ticket.kode_tiket}
                  </p>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(ticket.kode_tiket);
                    alert("Kode tiket disalin!");
                  }}
                  className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-semibold hover:bg-blue-200 transition"
                >
                  Salin
                </button>
              </div>
            </div>

            {/* Download Button */}
            <div className="p-6 sm:p-8">
              <button
                onClick={handleDownload}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-3 sm:py-4 px-6 rounded-lg transition flex items-center justify-center gap-2 shadow-lg"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                Unduh / Cetak Tiket
              </button>
            </div>
          </div>

          {/* Barcode Section */}
          <div className="bg-white rounded-b-2xl shadow-xl mt-4 p-6 sm:p-8 text-center">
            <p className="text-xs text-gray-500 font-medium mb-4">
              Barcode Tiket
            </p>
            <div className="bg-gray-100 p-4 rounded-lg inline-block">
              <svg
                width="200"
                height="80"
                viewBox="0 0 200 80"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect width="200" height="80" fill="white" />
                <text
                  x="100"
                  y="50"
                  textAnchor="middle"
                  fontSize="12"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  {ticket.kode_tiket}
                </text>
                <line
                  x1="20"
                  y1="65"
                  x2="30"
                  y2="65"
                  stroke="black"
                  strokeWidth="2"
                />
                <line
                  x1="35"
                  y1="65"
                  x2="45"
                  y2="65"
                  stroke="white"
                  strokeWidth="2"
                />
                <line
                  x1="50"
                  y1="65"
                  x2="60"
                  y2="65"
                  stroke="black"
                  strokeWidth="2"
                />
                <line
                  x1="65"
                  y1="65"
                  x2="75"
                  y2="65"
                  stroke="white"
                  strokeWidth="2"
                />
                <line
                  x1="80"
                  y1="65"
                  x2="90"
                  y2="65"
                  stroke="black"
                  strokeWidth="2"
                />
                <line
                  x1="95"
                  y1="65"
                  x2="105"
                  y2="65"
                  stroke="white"
                  strokeWidth="2"
                />
                <line
                  x1="110"
                  y1="65"
                  x2="120"
                  y2="65"
                  stroke="black"
                  strokeWidth="2"
                />
                <line
                  x1="125"
                  y1="65"
                  x2="135"
                  y2="65"
                  stroke="white"
                  strokeWidth="2"
                />
                <line
                  x1="140"
                  y1="65"
                  x2="150"
                  y2="65"
                  stroke="black"
                  strokeWidth="2"
                />
                <line
                  x1="155"
                  y1="65"
                  x2="165"
                  y2="65"
                  stroke="white"
                  strokeWidth="2"
                />
                <line
                  x1="170"
                  y1="65"
                  x2="180"
                  y2="65"
                  stroke="black"
                  strokeWidth="2"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
