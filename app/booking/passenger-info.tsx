// app/booking/passenger-info.tsx

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScheduleService } from '@/services/schedule-service';
import { BookingService } from '@/services/booking-service';
import { AuthService } from '@/services/auth-service';
import { Schedule } from '@/types/schedule';
import { User } from '@/types/auth';

export default function PassengerInfoScreen() {
  const router = useRouter();
  const { scheduleId, seatNumber } = useLocalSearchParams();
  
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    nama_penumpang: '',
    no_identitas: '',
    no_telepon: '',
  });

  const [errors, setErrors] = useState({
    nama_penumpang: '',
    no_identitas: '',
    no_telepon: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Load schedule detail
      const scheduleResponse = await ScheduleService.getScheduleDetail(
        Number(scheduleId)
      );
      if (scheduleResponse.success) {
        setSchedule(scheduleResponse.data);
      }

      // Load user data for auto-fill
      const userResponse = await AuthService.getProfile();
      if (userResponse.success) {
        setUser(userResponse.data);
        // Auto-fill with user name
        setFormData(prev => ({
          ...prev,
          nama_penumpang: userResponse.data.name || '',
        }));
      }
    } catch (error) {
      console.error('Load data error:', error);
      Alert.alert('Error', 'Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = {
      nama_penumpang: '',
      no_identitas: '',
      no_telepon: '',
    };

    // Validate nama penumpang
    if (!formData.nama_penumpang.trim()) {
      newErrors.nama_penumpang = 'Nama penumpang harus diisi';
      isValid = false;
    } else if (formData.nama_penumpang.trim().length < 3) {
      newErrors.nama_penumpang = 'Nama minimal 3 karakter';
      isValid = false;
    }

    // Validate no identitas
    if (!formData.no_identitas.trim()) {
      newErrors.no_identitas = 'Nomor identitas harus diisi';
      isValid = false;
    } else if (formData.no_identitas.trim().length < 10) {
      newErrors.no_identitas = 'Nomor identitas minimal 10 karakter';
      isValid = false;
    }

    // Validate no telepon
    if (!formData.no_telepon.trim()) {
      newErrors.no_telepon = 'Nomor telepon harus diisi';
      isValid = false;
    } else if (!/^[0-9]{10,15}$/.test(formData.no_telepon.trim())) {
      newErrors.no_telepon = 'Nomor telepon tidak valid (10-15 digit)';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    Alert.alert(
      'Konfirmasi Pemesanan',
      `Apakah data sudah benar?\n\nNama: ${formData.nama_penumpang}\nNo. Identitas: ${formData.no_identitas}\nNo. Telepon: ${formData.no_telepon}\nKursi: ${seatNumber}`,
      [
        { text: 'Cek Lagi', style: 'cancel' },
        {
          text: 'Ya, Pesan',
          onPress: processBooking,
        },
      ]
    );
  };

  const processBooking = async () => {
    setSubmitting(true);

    try {
      const response = await BookingService.createBooking({
        schedule_id: Number(scheduleId),
        nomor_kursi: Number(seatNumber),
        nama_penumpang: formData.nama_penumpang.trim(),
        no_identitas: formData.no_identitas.trim(),
        no_telepon: formData.no_telepon.trim(),
      });

      if (response.success && response.data) {
        Alert.alert(
          'Pemesanan Berhasil! 🎉',
          `Kode Booking: ${response.data.kode_booking}\n\nSilakan tunjukkan kode booking saat check-in`,
          [
            {
              text: 'Lihat Tiket',
              onPress: () => {
                router.replace({
                  pathname: '/booking/booking-detail',
                  params: { bookingId: response.data!.id },
                });
              },
            },
          ]
        );
      } else {
        Alert.alert(
          'Pemesanan Gagal',
          response.message || 'Terjadi kesalahan saat memesan tiket'
        );
      }
    } catch (error: any) {
      console.error('Booking error:', error);
      Alert.alert('Error', 'Terjadi kesalahan saat memproses pemesanan');
    } finally {
      setSubmitting(false);
    }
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
        <Text style={styles.loadingText}>Memuat data...</Text>
      </View>
    );
  }

  if (!schedule) {
    return null;
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Data Penumpang</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Booking Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Ringkasan Pemesanan</Text>
          
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Rute</Text>
            <Text style={styles.summaryValue}>
              {schedule.rute_asal} → {schedule.rute_tujuan}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Bus</Text>
            <Text style={styles.summaryValue}>
              {schedule.bus.nama_bus} ({schedule.bus.kode_bus})
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Tanggal</Text>
            <Text style={styles.summaryValue}>
              {new Date(schedule.tanggal_berangkat).toLocaleDateString('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Jam</Text>
            <Text style={styles.summaryValue}>{schedule.jam_berangkat}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Kursi</Text>
            <Text style={[styles.summaryValue, styles.seatNumber]}>
              Nomor {seatNumber}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total Harga</Text>
            <Text style={styles.totalValue}>
              {formatCurrency(schedule.harga)}
            </Text>
          </View>
        </View>

        {/* Form */}
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Informasi Penumpang</Text>

          <View style={styles.formGroup}>
            <Text style={styles.label}>
              Nama Lengkap <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, errors.nama_penumpang && styles.inputError]}
              placeholder="Masukkan nama lengkap"
              value={formData.nama_penumpang}
              onChangeText={(text) =>
                setFormData({ ...formData, nama_penumpang: text })
              }
              autoCapitalize="words"
            />
            {errors.nama_penumpang ? (
              <Text style={styles.errorText}>{errors.nama_penumpang}</Text>
            ) : null}
            <Text style={styles.hint}>Sesuai dengan identitas (KTP/SIM)</Text>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>
              Nomor Identitas (KTP/SIM) <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, errors.no_identitas && styles.inputError]}
              placeholder="Masukkan nomor identitas"
              value={formData.no_identitas}
              onChangeText={(text) =>
                setFormData({ ...formData, no_identitas: text })
              }
              keyboardType="number-pad"
              maxLength={16}
            />
            {errors.no_identitas ? (
              <Text style={styles.errorText}>{errors.no_identitas}</Text>
            ) : null}
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>
              Nomor Telepon <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, errors.no_telepon && styles.inputError]}
              placeholder="08xxxxxxxxxx"
              value={formData.no_telepon}
              onChangeText={(text) =>
                setFormData({ ...formData, no_telepon: text })
              }
              keyboardType="phone-pad"
              maxLength={15}
            />
            {errors.no_telepon ? (
              <Text style={styles.errorText}>{errors.no_telepon}</Text>
            ) : null}
            <Text style={styles.hint}>
              Nomor yang dapat dihubungi saat perjalanan
            </Text>
          </View>
        </View>

        {/* Terms */}
        <View style={styles.termsCard}>
          <Text style={styles.termsTitle}>⚠️ Perhatian</Text>
          <Text style={styles.termsText}>
            • Pastikan data yang Anda masukkan benar dan sesuai dengan identitas
          </Text>
          <Text style={styles.termsText}>
            • Satu penumpang hanya dapat memesan 1 tiket per jadwal
          </Text>
          <Text style={styles.termsText}>
            • Tiket yang sudah dipesan tidak dapat dikembalikan
          </Text>
          <Text style={styles.termsText}>
            • Harap datang 30 menit sebelum waktu keberangkatan
          </Text>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Bottom Button */}
      <View style={styles.bottomContainer}>
        <View style={styles.priceInfo}>
          <Text style={styles.priceLabel}>Total Pembayaran</Text>
          <Text style={styles.priceValue}>
            {formatCurrency(schedule.harga)}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>Pesan Sekarang</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
  content: {
    flex: 1,
  },
  summaryCard: {
    backgroundColor: '#fff',
    margin: 15,
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'right',
    flex: 1,
    marginLeft: 10,
  },
  seatNumber: {
    color: '#667eea',
  },
  divider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 15,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#667eea',
  },
  formCard: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginBottom: 15,
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  required: {
    color: '#e53e3e',
  },
  input: {
    backgroundColor: '#f7fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    color: '#333',
  },
  inputError: {
    borderColor: '#e53e3e',
  },
  errorText: {
    fontSize: 12,
    color: '#e53e3e',
    marginTop: 5,
  },
  hint: {
    fontSize: 12,
    color: '#999',
    marginTop: 5,
  },
  termsCard: {
    backgroundColor: '#fff3cd',
    marginHorizontal: 15,
    marginBottom: 15,
    padding: 15,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  termsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#856404',
    marginBottom: 10,
  },
  termsText: {
    fontSize: 12,
    color: '#856404',
    marginBottom: 5,
    lineHeight: 18,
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
  priceInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  priceLabel: {
    fontSize: 14,
    color: '#666',
  },
  priceValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#667eea',
  },
  submitButton: {
    backgroundColor: '#667eea',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#cbd5e0',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});