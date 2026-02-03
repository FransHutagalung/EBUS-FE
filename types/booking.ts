// types/booking.ts

import { User } from "./auth";
import { Schedule } from "./schedule";

export interface Seat {
    number: number;
    is_available: boolean;
    position: 'left' | 'right';
}

export interface SeatLayout {
    schedule: Schedule;
    total_seats: number;
    available_seats: number;
    seats: Seat[];
}

export interface SeatLayoutResponse {
    success: boolean;
    data: SeatLayout;
    message?: string;
}

// export interface Booking {
//     id: number;
//     kode_booking: string;
//     user_id: number;
//     schedule_id: number;
//     nomor_kursi: number;
//     nama_penumpang: string;
//     no_identitas: string;
//     no_telepon: string;
//     total_harga: number;
//     status: 'pending' | 'confirmed' | 'cancelled';
//     booking_date: string;
//     created_at: string;
//     updated_at: string;
//     schedule?: Schedule;
//     user?: User;
// }

export interface BookingRequest {
    schedule_id: number;
    nomor_kursi: number;
    nama_penumpang: string;
    no_identitas: string;
    no_telepon: string;
}

export interface BookingResponse {
    success: boolean;
    data?: Booking;
    message?: string;
    errors?: any;
}

export interface BookingsResponse {
    success: boolean;
    data: Booking[];
}

export interface BookingHistory {
    id: number;
    booking_id: number;
    user_id: number | null;
    action: 'created' | 'confirmed' | 'cancelled' | 'updated';
    old_status: string | null;
    new_status: string | null;
    notes: string | null;
    performed_by: 'admin' | 'user';
    created_at: string;
    updated_at: string;
}

// Update interface Booking untuk include histories
export interface Booking {
    id: number;
    kode_booking: string;
    user_id: number;
    schedule_id: number;
    nomor_kursi: number;
    nama_penumpang: string;
    no_identitas: string;
    no_telepon: string;
    total_harga: number;
    status: 'pending' | 'confirmed' | 'cancelled';
    booking_date: string;
    created_at: string;
    updated_at: string;
    schedule?: Schedule;
    user?: User;
    histories?: BookingHistory[];
}