import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { BookingService } from '@/services/booking-service';
import { Booking } from '@/types/booking';

export default function HistoryScreen() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const response = await BookingService.getUserHistory();
      if (response.success) {
        setBookings(response.data);
      } else {
        Alert.alert('Error', 'Gagal memuat riwayat');
      }
    } catch (error) {
      console.error('Load history error:', error);
      Alert.alert('Error', 'Terjadi kesalahan saat memuat data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadHistory();
  }, []);

  const handleBookingPress = (booking: Booking) => {
    router.push({
      pathname: '/booking/booking-detail',
      params: { bookingId: booking.id },
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#ffc107';
      case 'confirmed':
        return '#28a745';
      case 'cancelled':
        return '#dc3545';
      default:
        return '#6c757d';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pending';
      case 'confirmed':
        return 'Selesai';
      case 'cancelled':
        return 'Batal';
      default:
        return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return '⏳';
      case 'confirmed':
        return '✅';
      case 'cancelled':
        return '❌';
      default:
        return '📋';
    }
  };

  const groupBookingsByDate = () => {
    const groups: { [key: string]: Booking[] } = {};

    bookings.forEach((booking) => {
      const date = new Date(booking.booking_date);
      const dateKey = date.toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
      });

      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(booking);
    });

    return groups;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#667eea" />
        <Text style={styles.loadingText}>Memuat riwayat...</Text>
      </View>
    );
  }

  const groupedBookings = groupBookingsByDate();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Riwayat Pemesanan</Text>
        <Text style={styles.headerSubtitle}>
          {bookings.length} transaksi
        </Text>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {bookings.length > 0 ? (
          Object.keys(groupedBookings).map((dateKey) => (
            <View key={dateKey} style={styles.dateGroup}>
              <Text style={styles.dateHeader}>{dateKey}</Text>
              
              {groupedBookings[dateKey].map((booking) => (
                <TouchableOpacity
                  key={booking.id}
                  style={styles.bookingCard}
                  onPress={() => handleBookingPress(booking)}
                >
                  {/* Card Header - Status dan Kode */}
                  <View style={styles.cardHeader}>
                    <View style={styles.leftSection}>
                      <Text style={styles.statusIcon}>
                        {getStatusIcon(booking.status)}
                      </Text>
                      <View style={styles.codeInfo}>
                        <Text style={styles.bookingCode} numberOfLines={1}>
                          {booking.kode_booking}
                        </Text>
                        <Text style={styles.bookingDate}>
                          {new Date(booking.booking_date).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </Text>
                      </View>
                    </View>
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: getStatusColor(booking.status) },
                      ]}
                    >
                      <Text style={styles.statusText} numberOfLines={1}>
                        {getStatusText(booking.status)}
                      </Text>
                    </View>
                  </View>

                  {booking.schedule && (
                    <>
                      {/* Route Info */}
                      <View style={styles.routeContainer}>
                        <Text style={styles.routeText} numberOfLines={2}>
                          {booking.schedule.rute_asal} → {booking.schedule.rute_tujuan}
                        </Text>
                        <Text style={styles.busText} numberOfLines={1}>
                          {booking.schedule.bus.nama_bus}
                        </Text>
                      </View>

                      {/* Details Row */}
                      <View style={styles.detailsRow}>
                        <View style={styles.detailItem}>
                          <Text style={styles.detailLabel}>📅 Tanggal</Text>
                          <Text style={styles.detailValue} numberOfLines={2}>
                            {new Date(booking.schedule.tanggal_berangkat).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </Text>
                        </View>

                        <View style={styles.detailItem}>
                          <Text style={styles.detailLabel}>💺 Kursi</Text>
                          <Text style={styles.detailValue} numberOfLines={1}>
                            {booking.nomor_kursi}
                          </Text>
                        </View>

                        <View style={styles.detailItem}>
                          <Text style={styles.detailLabel}>💰 Total</Text>
                          <Text style={styles.priceValue} numberOfLines={1}>
                            {formatCurrency(booking.total_harga)}
                          </Text>
                        </View>
                      </View>

                      {/* History Timeline */}
                      {booking.histories && booking.histories.length > 0 && (
                        <View style={styles.historyContainer}>
                          <Text style={styles.historyTitle}>Timeline:</Text>
                          {booking.histories.slice(0, 3).map((history, index) => (
                            <View key={history.id} style={styles.historyItem}>
                              <View style={styles.historyDot} />
                              <View style={styles.historyContent}>
                                <Text style={styles.historyAction} numberOfLines={1}>
                                  {history.action === 'created' && '📝 Pemesanan dibuat'}
                                  {history.action === 'confirmed' && '✅ Dikonfirmasi'}
                                  {history.action === 'cancelled' && '❌ Dibatalkan'}
                                </Text>
                                <Text style={styles.historyTime}>
                                  {new Date(history.created_at).toLocaleString('id-ID', {
                                    day: 'numeric',
                                    month: 'short',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </Text>
                              </View>
                            </View>
                          ))}
                        </View>
                      )}
                    </>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📜</Text>
            <Text style={styles.emptyText}>Belum ada riwayat</Text>
            <Text style={styles.emptySubtext}>
              Riwayat pemesanan Anda akan muncul di sini
            </Text>
          </View>
        )}

        <View style={{ height: 20 }} />
      </ScrollView>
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
  header: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 25,
    backgroundColor: '#667eea',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
  },
  content: {
    flex: 1,
  },
  dateGroup: {
    marginBottom: 20,
  },
  dateHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#e2e8f0',
  },
  bookingCard: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginTop: 10,
    padding: 15,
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
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10, // Beri jarak dengan status badge
  },
  statusIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  codeInfo: {
    flex: 1,
  },
  bookingCode: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
  },
  bookingDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    minWidth: 60, // Lebar minimum
    alignItems: 'center',
  },
  statusText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  routeContainer: {
    marginBottom: 12,
  },
  routeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  busText: {
    fontSize: 13,
    color: '#666',
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 8, // Jarak antar item
  },
  detailItem: {
    flex: 1,
    minWidth: 0, // Penting untuk text wrapping
  },
  detailLabel: {
    fontSize: 11,
    color: '#666',
    marginBottom: 3,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  priceValue: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#667eea',
  },
  historyContainer: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
    marginTop: 8,
  },
  historyTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 8,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  historyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#667eea',
    marginTop: 6,
    marginRight: 10,
  },
  historyContent: {
    flex: 1,
  },
  historyAction: {
    fontSize: 12,
    color: '#333',
    marginBottom: 2,
  },
  historyTime: {
    fontSize: 10,
    color: '#999',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginTop: 60,
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});