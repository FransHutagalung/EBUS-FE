import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
  Dimensions,
  Image,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useRouter } from "expo-router";
import { AuthService } from "@/services/auth-service";
import { ScheduleService } from "@/services/schedule-service";
import { User } from "@/types/auth";
import { Schedule } from "@/types/schedule";

const { width } = Dimensions.get("window");


const CITIES = [
  { label: "Pilih Kota", value: "" },
  { label: "Yogyakarta", value: "Yogyakarta" },
  { label: "Medan", value: "Medan" },
  { label: "Padang", value: "Padang" },
  { label: "Jakarta", value: "Jakarta" },
  { label: "Surabaya", value: "Surabaya" },
  { label: "Solo", value: "Solo" },
  { label: "Semarang", value: "Semarang" },
  { label: "Bandung", value: "Bandung" },
];


const carouselItems = [
  {
    id: "1",
    title: "Travel with Ease",
    description: "Experience comfortable and safe travel with our bus service.",
    image: require("../../assets/images/banner/banner1.jpg"),
  },
  {
    id: "2",
    title: "Fast Booking",
    description: "Book your tickets quickly and effortlessly.",
    image: require("../../assets/images/banner/banner2.jpg"),
  },
  {
    id: "3",
    title: "Affordable Prices",
    description: "Enjoy competitive pricing for all routes.",
    image: require("../../assets/images/banner/banner3.jpg"),
  },
  {
    id: "4",
    title: "Enjoy Your Trip",
    description: "Sit back and relax while we get you to your destination.",
    image: require("../../assets/images/banner/banner4.jpg"),
  },
];



const DATE_TABS = [
  { key: "today", label: "Hari Ini", offset: 0 },
  { key: "tomorrow", label: "Besok", offset: 1 },
  { key: "dayAfter", label: "Lusa", offset: 2 },
  { key: "threeDays", label: "3 Hari Lagi", offset: 3 },
];

export default function HomeScreen() {
  const router = useRouter();
  const scrollViewRef = useRef<ScrollView>(null);
  const [user, setUser] = useState<User | null>(null);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);

  // Filter states
  const [selectedOrigin, setSelectedOrigin] = useState("");
  const [selectedDestination, setSelectedDestination] = useState("");
  const [selectedDateTab, setSelectedDateTab] = useState("today");


  const [activeSlide, setActiveSlide] = useState(0);
  const carouselRef = useRef<ScrollView>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    // Auto-search when filters change
    if (selectedOrigin && selectedDestination) {
      searchSchedules();
    }
  }, [selectedOrigin, selectedDestination, selectedDateTab]);

  // Auto-scroll carousel
  useEffect(() => {
    const interval = setInterval(() => {
      const nextSlide = (activeSlide + 1) % carouselItems.length;
      setActiveSlide(nextSlide);
      carouselRef.current?.scrollTo({
        x: nextSlide * width,
        animated: true,
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [activeSlide]);

  const handleBookTicket = (schedule: Schedule) => {
    router.push({
      pathname: "/booking/schedule-detail",
      params: { scheduleId: schedule.id },
    });
  };

  const loadData = async () => {
    try {
      // Load user data
      const userResponse = await AuthService.getProfile();
      if (userResponse.success) {
        setUser(userResponse.data);
      }

      // Load today schedules by default
      const scheduleResponse = await ScheduleService.getTodaySchedules();
      if (scheduleResponse.success) {
        setSchedules(scheduleResponse.data);
      }
    } catch (error) {
      console.error("Load data error:", error);
      const storedUser = await AuthService.getUser();
      if (storedUser) {
        setUser(storedUser);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const searchSchedules = async () => {
    if (!selectedOrigin || !selectedDestination) {
      return;
    }

    setSearchLoading(true);
    try {
      const selectedDate = getDateForTab(selectedDateTab);
      const response = await ScheduleService.searchSchedules({
        tanggal: selectedDate,
        rute_asal: selectedOrigin,
        rute_tujuan: selectedDestination,
      });

      if (response.success) {
        setSchedules(response.data);
      }
    } catch (error) {
      console.error("Search error:", error);
      Alert.alert("Error", "Gagal mencari jadwal");
    } finally {
      setSearchLoading(false);
    }
  };

  const getDateForTab = (tabKey: string) => {
    const tab = DATE_TABS.find((t) => t.key === tabKey);
    const date = new Date();
    date.setDate(date.getDate() + (tab?.offset || 0));
    return date.toISOString().split("T")[0];
  };

  const getDateLabel = (tabKey: string) => {
    const tab = DATE_TABS.find((t) => t.key === tabKey);
    const date = new Date();
    date.setDate(date.getDate() + (tab?.offset || 0));
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const onRefresh = () => {
    setRefreshing(true);
    setSelectedOrigin("");
    setSelectedDestination("");
    setSelectedDateTab("today");
    loadData();
  };

  const handleLogout = async () => {
    Alert.alert("Logout", "Apakah Anda yakin ingin keluar?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Ya",
        onPress: async () => {
          await AuthService.logout();
          router.replace("/auth/login");
        },
      },
    ]);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleCarouselScroll = (event: any) => {
    const slideSize = event.nativeEvent.layoutMeasurement.width;
    const offset = event.nativeEvent.contentOffset.x;
    const activeIndex = Math.round(offset / slideSize);
    setActiveSlide(activeIndex);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#667eea" />
        <Text style={styles.loadingText}>Memuat data...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Halo,</Text>
          <Text style={styles.userName}>{user?.name || "User"} 👋</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Carousel */}
      <View style={styles.carouselContainer}>
        <ScrollView
          ref={carouselRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleCarouselScroll}
          scrollEventThrottle={16}
        >
          {carouselItems.map((item) => (
            <View key={item.id} style={styles.carouselSlide}>
             <Image source={item.image} style={styles.carouselImage} />
            </View>
          ))}
        </ScrollView>
        <View style={styles.pagination}>
          {carouselItems.map((_, index) => (
            <View
              key={index}
              style={[
                styles.paginationDot,
                index === activeSlide && styles.paginationDotActive,
              ]}
            />
          ))}
        </View>
      </View>

      {/* Search Filter */}
      <View style={styles.searchSection}>
        <Text style={styles.searchTitle}>Cari Jadwal Bus</Text>

        {/* Origin Picker */}
        <View style={styles.pickerContainer}>
          <Text style={styles.pickerLabel}> Kota Asal</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={selectedOrigin}
              onValueChange={(value) => setSelectedOrigin(value)}
              style={styles.picker}
            >
              {CITIES.map((city) => (
                <Picker.Item
                  key={city.value}
                  label={city.label}
                  value={city.value}
                />
              ))}
            </Picker>
          </View>
        </View>

        {/* Destination Picker */}
        <View style={styles.pickerContainer}>
          <Text style={styles.pickerLabel}> Kota Tujuan</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={selectedDestination}
              onValueChange={(value) => setSelectedDestination(value)}
              style={styles.picker}
            >
              {CITIES.map((city) => (
                <Picker.Item
                  key={city.value}
                  label={city.label}
                  value={city.value}
                />
              ))}
            </Picker>
          </View>
        </View>

        {/* Date Tabs */}
        <View style={styles.dateTabsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {DATE_TABS.map((tab) => (
              <TouchableOpacity
                key={tab.key}
                style={[
                  styles.dateTab,
                  selectedDateTab === tab.key && styles.dateTabActive,
                ]}
                onPress={() => setSelectedDateTab(tab.key)}
              >
                <Text
                  style={[
                    styles.dateTabText,
                    selectedDateTab === tab.key && styles.dateTabTextActive,
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>

      {/* Schedule Results */}
      <View style={styles.scheduleSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Jadwal Bus</Text>
          <Text style={styles.sectionSubtitle}>
            {getDateLabel(selectedDateTab)}
          </Text>
        </View>

        {searchLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#667eea" />
            <Text style={styles.loadingText}>Mencari jadwal...</Text>
          </View>
        ) : schedules.length > 0 ? (
          schedules.map((schedule) => (
            <View key={schedule.id} style={styles.scheduleCard}>
              <View style={styles.scheduleHeader}>
                <View>
                  <Text style={styles.busName}>{schedule.bus.nama_bus}</Text>
                  <Text style={styles.busCode}>{schedule.bus.kode_bus}</Text>
                </View>
                <View style={[styles.statusBadge, styles.statusAvailable]}>
                  <Text style={styles.statusText}>Tersedia</Text>
                </View>
              </View>

              <View style={styles.routeContainer}>
                <View style={styles.routeItem}>
                  <Text style={styles.routeLabel}>Dari</Text>
                  <Text style={styles.routeCity}>{schedule.rute_asal}</Text>
                </View>

                <View style={styles.routeArrow}>
                  <Text style={styles.arrowText}>→</Text>
                </View>

                <View style={styles.routeItem}>
                  <Text style={styles.routeLabel}>Ke</Text>
                  <Text style={styles.routeCity}>{schedule.rute_tujuan}</Text>
                </View>
              </View>

              <View style={styles.scheduleDetails}>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>🕐 Berangkat</Text>
                  <Text style={styles.detailValue}>
                    {schedule.jam_berangkat}
                  </Text>
                </View>

                {schedule.jam_tiba && (
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>🕐 Tiba</Text>
                    <Text style={styles.detailValue}>{schedule.jam_tiba}</Text>
                  </View>
                )}

                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>💺 Kursi</Text>
                  <Text style={styles.detailValue}>
                    {schedule.kursi_tersedia} tersedia
                  </Text>
                </View>

                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>💰 Harga</Text>
                  <Text style={styles.detailPrice}>
                    {formatCurrency(schedule.harga)}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                onPress={() => handleBookTicket(schedule)}
                style={styles.bookButton}
              >
                <Text style={styles.bookButtonText}>Pesan Tiket</Text>
              </TouchableOpacity>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📅</Text>
            <Text style={styles.emptyText}>
              {selectedOrigin && selectedDestination
                ? "Tidak ada jadwal yang tersedia"
                : "Pilih kota asal dan tujuan"}
            </Text>
            <Text style={styles.emptySubtext}>
              {selectedOrigin && selectedDestination
                ? "Coba pilih tanggal lain"
                : "untuk melihat jadwal bus"}
            </Text>
          </View>
        )}
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Menu Lainnya</Text>
        <View style={styles.menuGrid}>
          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuIcon}>🔍</Text>
            <Text style={styles.menuText}>Cari Jadwal</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuIcon}>🎫</Text>
            <Text style={styles.menuText}>Tiket Saya</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuIcon}>📝</Text>
            <Text style={styles.menuText}>Riwayat</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuIcon}>ℹ️</Text>
            <Text style={styles.menuText}>Bantuan</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f7fa",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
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
  greeting: {
    fontSize: 16,
    color: "#fff",
    opacity: 0.9,
  },
  userName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginTop: 5,
  },
  logoutButton: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#fff",
  },
  logoutText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  // Carousel Styles
  carouselContainer: {
    height: 180,
    marginBottom: 20,
    marginTop: 10,
    marginInline: 20,
    borderRadius: 10,
  },
  carouselSlide: {
    width: width,
    height: 180,
  },
  carouselImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  pagination: {
    flexDirection: "row",
    position: "absolute",
    bottom: 10,
    alignSelf: "center",
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.5)",
    marginHorizontal: 4,
  },
  paginationDotActive: {
    backgroundColor: "#fff",
    width: 20,
  },
  // Search Section Styles
  searchSection: {
    backgroundColor: "#fff",
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  searchTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
  },
  pickerContainer: {
    marginBottom: 15,
  },
  pickerLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 10,
    backgroundColor: "#f9f9f9",
    overflow: "hidden",
  },
  picker: {
    height: 50,
  },
  dateTabsContainer: {
    marginTop: 10,
  },
  dateTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginRight: 10,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
  },
  dateTabActive: {
    backgroundColor: "#667eea",
  },
  dateTabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  dateTabTextActive: {
    color: "#fff",
  },
  // Schedule Section Styles
  scheduleSection: {
    padding: 20,
    paddingTop: 0,
  },
  sectionHeader: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 5,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: "#666",
  },
  scheduleCard: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  scheduleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  busName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  busCode: {
    fontSize: 12,
    color: "#999",
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusAvailable: {
    backgroundColor: "#d4edda",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#155724",
  },
  routeContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  routeItem: {
    flex: 1,
  },
  routeLabel: {
    fontSize: 12,
    color: "#999",
    marginBottom: 5,
  },
  routeCity: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  routeArrow: {
    paddingHorizontal: 10,
  },
  arrowText: {
    fontSize: 20,
    color: "#667eea",
  },
  scheduleDetails: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 15,
  },
  detailItem: {
    width: "50%",
    marginBottom: 10,
  },
  detailLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  detailPrice: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#667eea",
  },
  bookButton: {
    backgroundColor: "#667eea",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  bookButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  emptyState: {
    alignItems: "center",
    padding: 40,
    backgroundColor: "#fff",
    borderRadius: 15,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 5,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
  },
  quickActions: {
    padding: 20,
    paddingTop: 0,
  },
  menuGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 15,
  },
  menuItem: {
    width: "47%",
    backgroundColor: "#fff",
    margin: "1.5%",
    padding: 20,
    borderRadius: 15,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 3,
  },
  menuIcon: {
    fontSize: 32,
    marginBottom: 10,
  },
  menuText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
});