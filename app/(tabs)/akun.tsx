import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { AuthService } from '@/services/auth-service';
import { AccountStats } from '@/types/auth';
import { Ionicons } from '@expo/vector-icons';

export default function AccountScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [accountData, setAccountData] = useState<AccountStats | null>(null);

  useEffect(() => {
    loadAccountData();
  }, []);

  const loadAccountData = async () => {
    try {
      setLoading(true);
      const response = await AuthService.getAccountStats();
      if (response.success) {
        setAccountData(response.data);
      }
    } catch (error) {
      console.error('Error loading account data:', error);
      Alert.alert('Error', 'Gagal memuat data akun');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAccountData();
    setRefreshing(false);
  };

  const handleLogout = () => {
    Alert.alert(
      'Konfirmasi Logout',
      'Apakah Anda yakin ingin keluar?',
      [
        {
          text: 'Batal',
          style: 'cancel',
        },
        {
          text: 'Ya, Keluar',
          style: 'destructive',
          onPress: async () => {
            try {
              await AuthService.logout();
              router.replace('/auth/login');
            } catch (error) {
              console.error('Logout error:', error);
              Alert.alert('Error', 'Gagal logout');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Memuat data akun...</Text>
      </View>
    );
  }

  if (!accountData) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Gagal memuat data akun</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadAccountData}>
          <Text style={styles.retryButtonText}>Coba Lagi</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const { user, total_bookings, confirmed_bookings, pending_bookings, cancelled_bookings } = accountData;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header Profile */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <Ionicons name="person-circle" size={70} color="#2563eb" />
        </View>
        <Text style={styles.nameText}>{user.name}</Text>
        <Text style={styles.emailText}>{user.email}</Text>
      </View>

      {/* Statistik Pemesanan - Simplified */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Statistik Pemesanan</Text>
        
        <View style={styles.statsContainer}>
          {/* Total */}
          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Ionicons name="receipt-outline" size={24} color="#2563eb" />
            </View>
            <Text style={styles.statNumber}>{total_bookings}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>

          {/* Dikonfirmasi */}
          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: '#dcfce7' }]}>
              <Ionicons name="checkmark-circle-outline" size={24} color="#16a34a" />
            </View>
            <Text style={styles.statNumber}>{confirmed_bookings}</Text>
            <Text style={styles.statLabel}>Konfirmasi</Text>
          </View>

          {/* Pending */}
          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: '#ffedd5' }]}>
              <Ionicons name="time-outline" size={24} color="#ea580c" />
            </View>
            <Text style={styles.statNumber}>{pending_bookings}</Text>
            <Text style={styles.statLabel}>Menunggu</Text>
          </View>

          {/* Dibatalkan */}
          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: '#fee2e2' }]}>
              <Ionicons name="close-circle-outline" size={24} color="#dc2626" />
            </View>
            <Text style={styles.statNumber}>{cancelled_bookings}</Text>
            <Text style={styles.statLabel}>Batal</Text>
          </View>
        </View>
      </View>

      {/* Menu Items */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Menu</Text>
        
        <View style={styles.menuContainer}>
          {/* Informasi Akun */}
          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => {/* Navigate to account info */}}
          >
            <View style={styles.menuLeft}>
              <View style={styles.menuIcon}>
                <Ionicons name="person-outline" size={22} color="#2563eb" />
              </View>
              <Text style={styles.menuText}>Informasi Akun</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
          </TouchableOpacity>

          {/* Riwayat Pemesanan */}
          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => router.push('/(tabs)/history')}
          >
            <View style={styles.menuLeft}>
              <View style={styles.menuIcon}>
                <Ionicons name="time-outline" size={22} color="#2563eb" />
              </View>
              <Text style={styles.menuText}>Riwayat Pemesanan</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
          </TouchableOpacity>

          {/* Feedback - BARU */}
          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => router.push('feedback/feedback')}
          >
            <View style={styles.menuLeft}>
              <View style={[styles.menuIcon, { backgroundColor: '#fef3c7' }]}>
                <Ionicons name="star-outline" size={22} color="#eab308" />
              </View>
              <Text style={styles.menuText}>Berikan Feedback</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
          </TouchableOpacity>

          {/* Logout */}
          <TouchableOpacity 
            style={[styles.menuItem, styles.menuItemLogout]}
            onPress={handleLogout}
          >
            <View style={styles.menuLeft}>
              <View style={[styles.menuIcon, { backgroundColor: '#fee2e2' }]}>
                <Ionicons name="log-out-outline" size={22} color="#dc2626" />
              </View>
              <Text style={[styles.menuText, styles.logoutText]}>Keluar</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Bergabung sejak {new Date(user.created_at).toLocaleDateString('id-ID', { 
            year: 'numeric', 
            month: 'long' 
          })}
        </Text>
        <Text style={styles.footerVersion}>Version 1.0.0</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6b7280',
  },
  errorText: {
    fontSize: 16,
    color: '#dc2626',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    backgroundColor: '#ffffff',
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 24,
    paddingHorizontal: 16,
  },
  avatarContainer: {
    marginBottom: 12,
  },
  nameText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  emailText: {
    fontSize: 14,
    color: '#6b7280',
  },
  section: {
    marginTop: 16,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  
  // Stats - Simplified & Clean
  statsContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#dbeafe',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  
  // Menu
  menuContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  menuItemLogout: {
    borderBottomWidth: 0,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuText: {
    fontSize: 15,
    color: '#111827',
    fontWeight: '500',
  },
  logoutText: {
    color: '#dc2626',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  footerText: {
    fontSize: 12,
    color: '#9ca3af',
    marginBottom: 4,
  },
  footerVersion: {
    fontSize: 11,
    color: '#d1d5db',
  },
});