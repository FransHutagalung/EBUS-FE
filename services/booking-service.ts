// services/booking-service.ts

import { API_URL } from '@/config/api';
import { AuthService } from '@/services/auth-service';
import {
  SeatLayoutResponse,
  BookingRequest,
  BookingResponse,
  BookingsResponse,
} from '@/types/booking';

export class BookingService {
  // Get available seats for a schedule
  static async getSeatLayout(scheduleId: number): Promise<SeatLayoutResponse> {
    const token = await AuthService.getToken();

    const response = await fetch(`${API_URL}/schedules/${scheduleId}/seats`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });

    return response.json();
  }

  // Create a new booking
  static async createBooking(
    bookingData: BookingRequest
  ): Promise<BookingResponse> {
    const token = await AuthService.getToken();

    const response = await fetch(`${API_URL}/bookings`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bookingData),
    });

    return response.json();
  }

  // Get user's bookings
  static async getUserBookings(): Promise<BookingsResponse> {
    const token = await AuthService.getToken();

    const response = await fetch(`${API_URL}/bookings`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });

    return response.json();
  }

  // Get booking detail
  static async getBookingDetail(id: number): Promise<BookingResponse> {
    const token = await AuthService.getToken();

    const response = await fetch(`${API_URL}/bookings/${id}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });

    return response.json();
  }

  // Cancel booking
  static async cancelBooking(id: number): Promise<BookingResponse> {
    const token = await AuthService.getToken();

    const response = await fetch(`${API_URL}/bookings/${id}/cancel`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });

    return response.json();
  }

  // Get user's booking history (TAMBAHKAN INI)
  static async getUserHistory(): Promise<BookingsResponse> {
    const token = await AuthService.getToken();

    const response = await fetch(`${API_URL}/history`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });

    return response.json();
  }
}