// services/schedule-service.ts

import { API_URL } from '@/config/api';
import { AuthService } from '@/services/auth-service';
import { ScheduleResponse, ScheduleDetailResponse } from '@/types/schedule';

export class ScheduleService {
  static async getTodaySchedules(): Promise<ScheduleResponse> {
    const token = await AuthService.getToken();
    
    const response = await fetch(`${API_URL}/schedules/today`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
    });

    return response.json();
  }

  static async searchSchedules(params: {
    tanggal?: string;
    rute_asal?: string;
    rute_tujuan?: string;
  }): Promise<ScheduleResponse> {
    const token = await AuthService.getToken();
    
    const queryParams = new URLSearchParams();
    if (params.tanggal) queryParams.append('tanggal', params.tanggal);
    if (params.rute_asal) queryParams.append('rute_asal', params.rute_asal);
    if (params.rute_tujuan) queryParams.append('rute_tujuan', params.rute_tujuan);

    const response = await fetch(`${API_URL}/schedules/search?${queryParams}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
    });

    return response.json();
  }

  static async getScheduleDetail(id: number): Promise<ScheduleDetailResponse> {
    const token = await AuthService.getToken();
    
    const response = await fetch(`${API_URL}/schedules/${id}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
    });

    return response.json();
  }
}