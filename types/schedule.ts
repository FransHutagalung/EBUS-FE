

export interface Bus {
  id: number;
  nama_bus: string;
  kode_bus: string;
  plat: string;
  warna: string;
  kapasitas: number;
  status: 'aktif' | 'nonaktif';
  created_at: string;
  updated_at: string;
  gambar: string | null;
  tipe_bus: string;
  wifi ?: boolean;
  ac ?: boolean;
}

export interface Schedule {
  id: number;
  bus_id: number;
  rute_asal: string;
  rute_tujuan: string;
  tanggal_berangkat: string;
  jam_berangkat: string;
  jam_tiba: string | null;
  harga: number;
  kursi_tersedia: number;
  status: 'tersedia' | 'penuh' | 'berjalan' | 'selesai';
  created_at: string;
  updated_at: string;
  bus: Bus;
}

export interface ScheduleResponse {
  success: boolean;
  data: Schedule[];
}

export interface ScheduleDetailResponse {
  success: boolean;
  data: Schedule;
  message?: string;
}