// app/booking/schedule-detail.tsx

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScheduleService } from '@/services/schedule-service';
import { Schedule } from '@/types/schedule';
import { API_URL } from '@/config/api';
import { Stack } from "expo-router"; 


export const options = {
  headerShown: false, // Matikan header bawaan
};

export default function ScheduleDetailScreen() {
  
  const router = useRouter();
  const { scheduleId } = useLocalSearchParams();
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadScheduleDetail();
  }, []);

  const loadScheduleDetail = async () => {
    try {
      const response = await ScheduleService.getScheduleDetail(
        Number(scheduleId)
      );
      if (response.success) {
        setSchedule(response.data);
      } else {
        Alert.alert('Error', response.message || 'Gagal memuat detail jadwal');
      }
    } catch (error) {
      console.error('Load schedule detail error:', error);
      Alert.alert('Error', 'Terjadi kesalahan saat memuat data');
    } finally {
      setLoading(false);
    }
  };

  const getBusImageUrl = (gambar: string | null) => {
    if (!gambar) {
      return "https://via.placeholder.com/400x200/667eea/ffffff?text=Bus+Image";
    }
    // Construct full URL for bus image

    console.log('gambar ' + `${API_URL.replace('/api', '')}/storage/${gambar}`);
    return `${API_URL.replace('/api', '')}/storage/${gambar}`;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const handleSelectSeat = () => {
    if (schedule) {
      router.push({
        pathname: '/booking/select-seat',
        params: { scheduleId: schedule.id },
      });
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#667eea" />
        <Text style={styles.loadingText}>Memuat detail jadwal...</Text>
      </View>
    );
  }

  if (!schedule) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Jadwal tidak ditemukan</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Kembali</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backIconButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detail Jadwal</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Bus Image & Info Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>🚌 Informasi Bus</Text>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>Tersedia</Text>
            </View>
          </View>

          {/* Bus Image */}
          <View style={styles.busImageContainer}>
            <Image
              source={{ uri: getBusImageUrl(schedule.bus.gambar) }}
              style={styles.busImage}
              resizeMode="cover"
            />
            <View style={styles.busImageOverlay}>
              <Text style={styles.busImageName}>{schedule.bus.nama_bus}</Text>
              <Text style={styles.busImageCode}>{schedule.bus.kode_bus}</Text>
            </View>
          </View>

          {/* Bus Features */}
          <View style={styles.busFeatures}>
            {schedule.bus.ac && (
              <View style={styles.featureBadge}>
                <Text style={styles.featureText}>❄️ AC</Text>
              </View>
            )}
            {schedule.bus.wifi && (
              <View style={styles.featureBadge}>
                <Text style={styles.featureText}>📶 WiFi</Text>
              </View>
            )}
            <View style={styles.featureBadge}>
              <Text style={styles.featureText}>
                💺 {schedule.bus.kapasitas} Kursi
              </Text>
            </View>
            {schedule.bus.tipe_bus && (
              <View style={styles.featureBadge}>
                <Text style={styles.featureText}>
                  🚌 {schedule.bus.tipe_bus}
                </Text>
              </View>
            )}
          </View>

          {/* Bus Details */}
          <View style={styles.divider} />
          <View style={styles.busInfo}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Nama Bus</Text>
              <Text style={styles.infoValue}>{schedule.bus.nama_bus}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Kode Bus</Text>
              <Text style={styles.infoValue}>{schedule.bus.kode_bus}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Plat Nomor</Text>
              <Text style={styles.infoValue}>{schedule.bus.plat}</Text>
            </View>
            {schedule.bus.warna && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Warna</Text>
                <Text style={styles.infoValue}>{schedule.bus.warna}</Text>
              </View>
            )}
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Kapasitas</Text>
              <Text style={styles.infoValue}>{schedule.bus.kapasitas} kursi</Text>
            </View>
          </View>
        </View>

        {/* Route Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🗺️ Rute Perjalanan</Text>

          <View style={styles.routeContainer}>
            <View style={styles.routePoint}>
              <View style={styles.routeDot} />
              <View style={styles.routeInfo}>
                <Text style={styles.routeLabel}>Keberangkatan</Text>
                <Text style={styles.routeCity}>{schedule.rute_asal}</Text>
                <Text style={styles.routeTime}>
                  {formatDate(schedule.tanggal_berangkat)}
                </Text>
                <Text style={styles.routeTime}>{schedule.jam_berangkat}</Text>
              </View>
            </View>

            <View style={styles.routeLine} />

            <View style={styles.routePoint}>
              <View style={[styles.routeDot, styles.routeDotDestination]} />
              <View style={styles.routeInfo}>
                <Text style={styles.routeLabel}>Tujuan</Text>
                <Text style={styles.routeCity}>{schedule.rute_tujuan}</Text>
                {schedule.jam_tiba && (
                  <Text style={styles.routeTime}>
                    Estimasi tiba: {schedule.jam_tiba}
                  </Text>
                )}
              </View>
            </View>
          </View>
        </View>

        {/* Seat & Price Info */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>💳 Informasi Tiket</Text>

          <View style={styles.ticketInfoContainer}>
            <View style={styles.ticketInfoItem}>
              <Text style={styles.ticketInfoIcon}>💺</Text>
              <View>
                <Text style={styles.ticketInfoLabel}>Kursi Tersedia</Text>
                <Text style={styles.ticketInfoValue}>
                  {schedule.kursi_tersedia} kursi
                </Text>
              </View>
            </View>

            <View style={styles.ticketDivider} />

            <View style={styles.ticketInfoItem}>
              <Text style={styles.ticketInfoIcon}>💰</Text>
              <View>
                <Text style={styles.ticketInfoLabel}>Harga Tiket</Text>
                <Text style={styles.ticketInfoPrice}>
                  {formatCurrency(schedule.harga)}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Terms & Conditions */}
        <View style={styles.termsCard}>
          <Text style={styles.termsTitle}>📌 Ketentuan Pemesanan</Text>
          <View style={styles.termsList}>
            <Text style={styles.termItem}>
              • Satu penumpang hanya dapat memesan 1 tiket per jadwal
            </Text>
            <Text style={styles.termItem}>
              • Harap datang 30 menit sebelum keberangkatan
            </Text>
            <Text style={styles.termItem}>
              • Tunjukkan kode booking saat check-in
            </Text>
            <Text style={styles.termItem}>
              • Pembatalan dapat dilakukan maksimal 2 jam sebelum keberangkatan
            </Text>
            <Text style={styles.termItem}>
              • Bawa identitas asli sesuai data pemesanan
            </Text>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Button */}
      <View style={styles.bottomContainer}>
        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel}>Total Harga</Text>
          <Text style={styles.priceValue}>
            {formatCurrency(schedule.harga)}
          </Text>
        </View>
        <TouchableOpacity
          style={[
            styles.selectSeatButton,
            schedule.kursi_tersedia === 0 && styles.disabledButton,
          ]}
          onPress={handleSelectSeat}
          disabled={schedule.kursi_tersedia === 0}
        >
          <Text style={styles.selectSeatButtonText}>
            {schedule.kursi_tersedia === 0 ? 'Kursi Penuh' : 'Pilih Kursi →'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f7fa',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f7fa',
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#667eea',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 10,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#667eea',
  },
  backIconButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  card: {
    backgroundColor: '#fff',
    margin: 15,
    marginBottom: 0,
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  statusBadge: {
    backgroundColor: '#d4edda',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#155724',
  },
  // Bus Image Styles
  busImageContainer: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 15,
    position: 'relative',
  },
  busImage: {
    width: '100%',
    height: '100%',
  },
  busImageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 15,
  },
  busImageName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  busImageCode: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
  },
  busFeatures: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  featureBadge: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginRight: 8,
    marginBottom: 8,
  },
  featureText: {
    fontSize: 12,
    color: '#333',
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 15,
  },
  busInfo: {
    marginTop: 5,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'right',
  },
  routeContainer: {
    marginTop: 10,
  },
  routePoint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  routeDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#667eea',
    marginTop: 5,
    marginRight: 15,
  },
  routeDotDestination: {
    backgroundColor: '#48bb78',
  },
  routeLine: {
    width: 2,
    height: 40,
    backgroundColor: '#e2e8f0',
    marginLeft: 7,
    marginVertical: 5,
  },
  routeInfo: {
    flex: 1,
  },
  routeLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 5,
  },
  routeCity: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  routeTime: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  ticketInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ticketInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  ticketInfoIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  ticketInfoLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  ticketInfoValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  ticketInfoPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#667eea',
  },
  ticketDivider: {
    width: 1,
    height: 50,
    backgroundColor: '#e2e8f0',
    marginHorizontal: 15,
  },
  termsCard: {
    backgroundColor: '#fff3cd',
    margin: 15,
    marginBottom: 0,
    padding: 15,
    borderRadius: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  termsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#856404',
    marginBottom: 10,
  },
  termsList: {
    marginTop: 5,
  },
  termItem: {
    fontSize: 13,
    color: '#856404',
    marginBottom: 6,
    lineHeight: 20,
  },
  bottomContainer: {
    backgroundColor: '#fff',
    padding: 20,
    paddingBottom: 30,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
  },
  priceContainer: {
    marginBottom: 15,
  },
  priceLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  priceValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#667eea',
  },
  selectSeatButton: {
    backgroundColor: '#667eea',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  selectSeatButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
});