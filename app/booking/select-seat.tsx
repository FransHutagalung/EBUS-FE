// app/booking/select-seat.tsx

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BookingService } from '@/services/booking-service';
import { Seat, SeatLayout } from '@/types/booking';

export default function SelectSeatScreen() {
  const router = useRouter();
  const { scheduleId } = useLocalSearchParams();
  const [seatLayout, setSeatLayout] = useState<SeatLayout | null>(null);
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSeatLayout();
  }, []);

  const loadSeatLayout = async () => {
    try {
      const response = await BookingService.getSeatLayout(Number(scheduleId));
      if (response.success) {
        setSeatLayout(response.data);
      } else {
        Alert.alert('Error', response.message || 'Gagal memuat layout kursi');
        router.back();
      }
    } catch (error) {
      console.error('Load seat layout error:', error);
      Alert.alert('Error', 'Terjadi kesalahan saat memuat data');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleSeatPress = (seat: Seat) => {
    if (!seat.is_available) {
      Alert.alert('Kursi Tidak Tersedia', 'Kursi ini sudah dipesan');
      return;
    }

    setSelectedSeat(seat.number);
  };

  const handleContinue = () => {
    if (!selectedSeat) {
      Alert.alert('Pilih Kursi', 'Silakan pilih kursi terlebih dahulu');
      return;
    }

    router.push({
      pathname: '/booking/passenger-info',
      params: {
        scheduleId: scheduleId,
        seatNumber: selectedSeat,
      },
    });
  };

  const renderSeat = (seat: Seat) => {
    const isSelected = selectedSeat === seat.number;

    return (
      <TouchableOpacity
        key={seat.number}
        style={[
          styles.seat,
          !seat.is_available && styles.seatOccupied,
          isSelected && styles.seatSelected,
        ]}
        onPress={() => handleSeatPress(seat)}
        disabled={!seat.is_available}
      >
        <Text
          style={[
            styles.seatNumber,
            !seat.is_available && styles.seatNumberOccupied,
            isSelected && styles.seatNumberSelected,
          ]}
        >
          {seat.number}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderBusLayout = () => {
    if (!seatLayout) return null;

    const rows: JSX.Element[] = [];
    const seatsPerRow = 4; // 2 kiri, 2 kanan
    const totalRows = Math.ceil(seatLayout.total_seats / seatsPerRow);

    for (let row = 0; row < totalRows; row++) {
      const rowSeats: Seat[] = [];
      const startIdx = row * seatsPerRow;

      for (let i = 0; i < seatsPerRow; i++) {
        const seatIdx = startIdx + i;
        if (seatIdx < seatLayout.seats.length) {
          rowSeats.push(seatLayout.seats[seatIdx]);
        }
      }

      rows.push(
        <View key={row} style={styles.busRow}>
          {/* Left side - 2 seats */}
          <View style={styles.seatGroup}>
            {rowSeats.slice(0, 2).map((seat) => renderSeat(seat))}
          </View>

          {/* Aisle */}
          <View style={styles.aisle} />

          {/* Right side - 2 seats */}
          <View style={styles.seatGroup}>
            {rowSeats.slice(2, 4).map((seat) => renderSeat(seat))}
          </View>
        </View>
      );
    }

    return rows;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#667eea" />
        <Text style={styles.loadingText}>Memuat layout kursi...</Text>
      </View>
    );
  }

  if (!seatLayout) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pilih Kursi</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Schedule Info */}
      <View style={styles.scheduleInfo}>
        <Text style={styles.routeText}>
          {seatLayout.schedule.rute_asal} → {seatLayout.schedule.rute_tujuan}
        </Text>
        <Text style={styles.busText}>
          {seatLayout.schedule.bus.nama_bus} •{' '}
          {seatLayout.schedule.bus.kode_bus}
        </Text>
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, styles.legendAvailable]} />
          <Text style={styles.legendText}>Tersedia</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, styles.legendSelected]} />
          <Text style={styles.legendText}>Dipilih</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, styles.legendOccupied]} />
          <Text style={styles.legendText}>Terisi</Text>
        </View>
      </View>

      {/* Bus Layout */}
      <ScrollView style={styles.busContainer}>
        {/* Driver Section */}
        <View style={styles.driverSection}>
          <View style={styles.driverSeat}>
            <Text style={styles.driverIcon}>🚗</Text>
          </View>
        </View>

        {/* Seats */}
        <View style={styles.seatsContainer}>{renderBusLayout()}</View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Section */}
      <View style={styles.bottomContainer}>
        {selectedSeat ? (
          <View style={styles.selectedInfo}>
            <View>
              <Text style={styles.selectedLabel}>Kursi Terpilih</Text>
              <Text style={styles.selectedSeatNumber}>
                Nomor {selectedSeat}
              </Text>
            </View>
            <View>
              <Text style={styles.selectedLabel}>Harga</Text>
              <Text style={styles.selectedPrice}>
                {formatCurrency(seatLayout.schedule.harga)}
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.noSelectionInfo}>
            <Text style={styles.noSelectionText}>
              Silakan pilih kursi untuk melanjutkan
            </Text>
            <Text style={styles.availableSeatsText}>
              {seatLayout.available_seats} kursi tersedia
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.continueButton,
            !selectedSeat && styles.continueButtonDisabled,
          ]}
          onPress={handleContinue}
          disabled={!selectedSeat}
        >
          <Text style={styles.continueButtonText}>Lanjutkan</Text>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#667eea',
  },
  backButton: {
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
  scheduleInfo: {
    backgroundColor: '#fff',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  routeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  busText: {
    fontSize: 14,
    color: '#666',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#fff',
    padding: 15,
    marginBottom: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendBox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    marginRight: 8,
  },
  legendAvailable: {
    backgroundColor: '#e2e8f0',
    borderWidth: 1,
    borderColor: '#cbd5e0',
  },
  legendSelected: {
    backgroundColor: '#667eea',
  },
  legendOccupied: {
    backgroundColor: '#cbd5e0',
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
  busContainer: {
    flex: 1,
  },
  driverSection: {
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#e2e8f0',
    marginHorizontal: 20,
  },
  driverSeat: {
    width: 60,
    height: 60,
    backgroundColor: '#fff',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#cbd5e0',
  },
  driverIcon: {
    fontSize: 30,
  },
  seatsContainer: {
    padding: 20,
  },
  busRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    alignItems: 'center',
  },
  seatGroup: {
    flexDirection: 'row',
    gap: 10,
  },
  aisle: {
    width: 40,
  },
  seat: {
    width: 50,
    height: 50,
    backgroundColor: '#e2e8f0',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e0',
  },
  seatOccupied: {
    backgroundColor: '#cbd5e0',
    borderColor: '#a0aec0',
  },
  seatSelected: {
    backgroundColor: '#667eea',
    borderColor: '#5568d3',
  },
  seatNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  seatNumberOccupied: {
    color: '#718096',
  },
  seatNumberSelected: {
    color: '#fff',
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
  selectedInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  selectedLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  selectedSeatNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  selectedPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#667eea',
    textAlign: 'right',
  },
  noSelectionInfo: {
    marginBottom: 15,
    alignItems: 'center',
  },
  noSelectionText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  availableSeatsText: {
    fontSize: 12,
    color: '#999',
  },
  continueButton: {
    backgroundColor: '#667eea',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  continueButtonDisabled: {
    backgroundColor: '#cbd5e0',
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});