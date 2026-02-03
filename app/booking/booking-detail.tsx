// app/booking/booking-detail.tsx

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Alert,
  Share,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { BookingService } from "@/services/booking-service";
import { Booking } from "@/types/booking";

export default function BookingDetailScreen() {
  const router = useRouter();
  const { bookingId } = useLocalSearchParams();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBookingDetail();
  }, []);

  const loadBookingDetail = async () => {
    try {
      const response = await BookingService.getBookingDetail(Number(bookingId));
      if (response.success && response.data) {
        setBooking(response.data);
      } else {
        Alert.alert("Error", response.message || "Gagal memuat detail booking");
        router.back();
      }
    } catch (error) {
      console.error("Load booking detail error:", error);
      Alert.alert("Error", "Terjadi kesalahan saat memuat data");
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = () => {
    if (!booking) return;

    Alert.alert(
      "Batalkan Pemesanan?",
      "Apakah Anda yakin ingin membatalkan pemesanan ini? Tindakan ini tidak dapat dibatalkan.",
      [
        { text: "Tidak", style: "cancel" },
        {
          text: "Ya, Batalkan",
          style: "destructive",
          onPress: cancelBooking,
        },
      ],
    );
  };

  const cancelBooking = async () => {
    if (!booking) return;

    try {
      const response = await BookingService.cancelBooking(booking.id);
      if (response.success) {
        Alert.alert("Berhasil", "Pemesanan berhasil dibatalkan", [
          {
            text: "OK",
            onPress: () => {
              router.replace("/(tabs)");
            },
          },
        ]);
      } else {
        Alert.alert("Gagal", response.message || "Gagal membatalkan pemesanan");
      }
    } catch (error) {
      console.error("Cancel booking error:", error);
      Alert.alert("Error", "Terjadi kesalahan");
    }
  };

  const handleShare = async () => {
    if (!booking || !booking.schedule) return;

    try {
      const message = `🎫 E-Tiket Bus
      
Kode Booking: ${booking.kode_booking}
Penumpang: ${booking.nama_penumpang}

📍 Rute: ${booking.schedule.rute_asal} → ${booking.schedule.rute_tujuan}
🚌 Bus: ${booking.schedule.bus.nama_bus} (${booking.schedule.bus.kode_bus})
📅 Tanggal: ${new Date(booking.schedule.tanggal_berangkat).toLocaleDateString("id-ID")}
🕐 Jam: ${booking.schedule.jam_berangkat}
💺 Kursi: ${booking.nomor_kursi}

Status: ${getStatusText(booking.status)}`;

      await Share.share({
        message: message,
      });
    } catch (error) {
      console.error("Share error:", error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "#ffc107";
      case "confirmed":
        return "#28a745";
      case "cancelled":
        return "#dc3545";
      default:
        return "#6c757d";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "Menunggu Konfirmasi";
      case "confirmed":
        return "Dikonfirmasi";
      case "cancelled":
        return "Dibatalkan";
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#667eea" />
        <Text style={styles.loadingText}>Memuat detail tiket...</Text>
      </View>
    );
  }

  if (!booking || !booking.schedule) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        {/* <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.replace("/(tabs)")}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>E-Tiket</Text>
        <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
          <Text style={styles.shareIcon}>↗️</Text>
        </TouchableOpacity> */}
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => router.replace("/(tabs)")}
        >
          <Text style={styles.headerButtonText}>🏠 Home</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>E-Tiket</Text>
        <TouchableOpacity style={styles.headerButton} onPress={handleShare}>
          <Text style={styles.headerButtonText}>↗️ Share</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Success Banner */}
        {booking.status === "confirmed" && (
          <View style={styles.successBanner}>
            <Text style={styles.successIcon}>✅</Text>
            <Text style={styles.successText}>Tiket Dikonfirmasi!</Text>
          </View>
        )}

        {/* Booking Code Card */}
        <View style={styles.bookingCodeCard}>
          <Text style={styles.bookingCodeLabel}>Kode Booking</Text>
          <Text style={styles.bookingCode}>{booking.kode_booking}</Text>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(booking.status) },
            ]}
          >
            <Text style={styles.statusText}>
              {getStatusText(booking.status)}
            </Text>
          </View>
        </View>

        {/* Passenger Info */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Informasi Penumpang</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Nama</Text>
            <Text style={styles.infoValue}>{booking.nama_penumpang}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>No. Identitas</Text>
            <Text style={styles.infoValue}>{booking.no_identitas}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>No. Telepon</Text>
            <Text style={styles.infoValue}>{booking.no_telepon}</Text>
          </View>
        </View>

        {/* Journey Info */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Detail Perjalanan</Text>

          <View style={styles.journeyContainer}>
            <View style={styles.journeyPoint}>
              <View style={styles.journeyDot} />
              <View style={styles.journeyInfo}>
                <Text style={styles.journeyLabel}>Keberangkatan</Text>
                <Text style={styles.journeyCity}>
                  {booking.schedule.rute_asal}
                </Text>
                <Text style={styles.journeyTime}>
                  {new Date(
                    booking.schedule.tanggal_berangkat,
                  ).toLocaleDateString("id-ID", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </Text>
                <Text style={styles.journeyTime}>
                  {booking.schedule.jam_berangkat}
                </Text>
              </View>
            </View>

            <View style={styles.journeyLine} />

            <View style={styles.journeyPoint}>
              <View style={[styles.journeyDot, styles.journeyDotEnd]} />
              <View style={styles.journeyInfo}>
                <Text style={styles.journeyLabel}>Tujuan</Text>
                <Text style={styles.journeyCity}>
                  {booking.schedule.rute_tujuan}
                </Text>
                {booking.schedule.jam_tiba && (
                  <Text style={styles.journeyTime}>
                    Estimasi tiba: {booking.schedule.jam_tiba}
                  </Text>
                )}
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Bus</Text>
            <Text style={styles.infoValue}>
              {booking.schedule.bus.nama_bus}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Kode Bus</Text>
            <Text style={styles.infoValue}>
              {booking.schedule.bus.kode_bus}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Plat Nomor</Text>
            <Text style={styles.infoValue}>{booking.schedule.bus.plat}</Text>
          </View>
        </View>

        {/* Seat & Payment */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Kursi & Pembayaran</Text>
          <View style={styles.seatPaymentContainer}>
            <View style={styles.seatContainer}>
              <Text style={styles.seatLabel}>Nomor Kursi</Text>
              <View style={styles.seatBox}>
                <Text style={styles.seatNumber}>{booking.nomor_kursi}</Text>
              </View>
            </View>

            <View style={styles.paymentContainer}>
              <Text style={styles.paymentLabel}>Total Harga</Text>
              <Text style={styles.paymentValue}>
                {formatCurrency(booking.total_harga)}
              </Text>
            </View>
          </View>
        </View>

        {/* Important Notes */}
        <View style={styles.notesCard}>
          <Text style={styles.notesTitle}>📌 Catatan Penting</Text>
          <Text style={styles.notesText}>
            • Tunjukkan kode booking ini saat check-in
          </Text>
          <Text style={styles.notesText}>
            • Harap datang 30 menit sebelum keberangkatan
          </Text>
          <Text style={styles.notesText}>
            • Bawa identitas asli sesuai data pemesanan
          </Text>
          <Text style={styles.notesText}>
            • Simpan tiket ini hingga perjalanan selesai
          </Text>
        </View>

        {/* Booking Info */}
        <View style={styles.bookingInfoCard}>
          <Text style={styles.bookingInfoText}>
            Dipesan pada:{" "}
            {new Date(booking.booking_date).toLocaleString("id-ID")}
          </Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Actions */}
      {booking.status !== "cancelled" && (
        <View style={styles.bottomContainer}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={handleCancelBooking}
          >
            <Text style={styles.cancelButtonText}>Batalkan Pemesanan</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  headerButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 8,
  },
  headerButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  container: {
    flex: 1,
    backgroundColor: "#f5f7fa",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f7fa",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    paddingTop: 60,
    backgroundColor: "#667eea",
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  backIcon: {
    fontSize: 24,
    color: "#fff",
    fontWeight: "bold",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
  },
  shareButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  shareIcon: {
    fontSize: 20,
  },
  content: {
    flex: 1,
  },
  successBanner: {
    backgroundColor: "#d4edda",
    margin: 15,
    marginBottom: 10,
    padding: 20,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    borderLeftWidth: 4,
    borderLeftColor: "#28a745",
  },
  successIcon: {
    fontSize: 30,
    marginRight: 15,
  },
  successText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#155724",
  },
  bookingCodeCard: {
    backgroundColor: "#fff",
    margin: 15,
    marginBottom: 10,
    padding: 25,
    borderRadius: 15,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
    borderWidth: 2,
    borderColor: "#667eea",
    borderStyle: "dashed",
  },
  bookingCodeLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 10,
  },
  bookingCode: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#667eea",
    letterSpacing: 2,
    marginBottom: 15,
  },
  statusBadge: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  card: {
    backgroundColor: "#fff",
    marginHorizontal: 15,
    marginBottom: 10,
    padding: 20,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: "#666",
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    textAlign: "right",
    flex: 1,
    marginLeft: 10,
  },
  journeyContainer: {
    marginBottom: 15,
  },
  journeyPoint: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  journeyDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#667eea",
    marginTop: 5,
    marginRight: 15,
  },
  journeyDotEnd: {
    backgroundColor: "#48bb78",
  },
  journeyLine: {
    width: 2,
    height: 30,
    backgroundColor: "#e2e8f0",
    marginLeft: 7,
    marginVertical: 8,
  },
  journeyInfo: {
    flex: 1,
  },
  journeyLabel: {
    fontSize: 12,
    color: "#999",
    marginBottom: 5,
  },
  journeyCity: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 5,
  },
  journeyTime: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: "#e2e8f0",
    marginVertical: 15,
  },
  seatPaymentContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  seatContainer: {
    alignItems: "center",
  },
  seatLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 10,
  },
  seatBox: {
    width: 80,
    height: 80,
    backgroundColor: "#667eea",
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  seatNumber: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#fff",
  },
  paymentContainer: {
    justifyContent: "center",
    alignItems: "flex-end",
  },
  paymentLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 5,
  },
  paymentValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#667eea",
  },
  notesCard: {
    backgroundColor: "#fff3cd",
    marginHorizontal: 15,
    marginBottom: 10,
    padding: 15,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: "#ffc107",
  },
  notesTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#856404",
    marginBottom: 10,
  },
  notesText: {
    fontSize: 13,
    color: "#856404",
    marginBottom: 5,
    lineHeight: 20,
  },
  bookingInfoCard: {
    marginHorizontal: 15,
    marginBottom: 10,
    padding: 10,
    alignItems: "center",
  },
  bookingInfoText: {
    fontSize: 12,
    color: "#999",
  },
  bottomContainer: {
    backgroundColor: "#fff",
    padding: 20,
    paddingBottom: 30,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
  },
  cancelButton: {
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#dc3545",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#dc3545",
    fontSize: 16,
    fontWeight: "bold",
  },
});
