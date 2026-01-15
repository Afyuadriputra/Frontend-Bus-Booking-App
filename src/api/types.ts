export type SeatStatus = "AVAILABLE" | "HOLD" | "BOOKED";
export type BusType = "EKONOMI" | "EXEC" | "SLEEPER";

export interface ApiOk<T> {
  ok: true;
  message: string;
  data?: T;
}

export interface ApiErr {
  ok: false;
  message: string;
  data?: any;
}

export type ApiResponse<T> = ApiOk<T> | ApiErr;

// ======================
// /api/trips/
// ======================
export interface Trip {
  id: number;
  title: string;
  bus_type: BusType;
  route_from: string;
  route_to: string;
  depart_at: string;
  price: number;
  capacity_total: number;

  // opsional kalau kamu nanti mau tampilkan admin_wa di list
  admin_wa?: string;

  // ✅ NEW: URL gambar bus hasil upload/crop admin
  // Backend sebaiknya mengirim absolute URL: https://.../media/trip_bus/xxx.jpg
  bus_image_url?: string;

  // (opsional) kalau nanti kamu mau kirim juga metadata crop/thumbnail
  // bus_image_thumb_url?: string;
}

export interface TripsListResponse {
  ok: true;
  trips: Trip[];
}

// ======================
// /api/trips/<id>/seats/
// ======================
export interface SeatItem {
  id: number;
  code: string;
  status: SeatStatus;
  hold_until: string | null;
}

export interface SeatMapTripInfo {
  id: number;
  title: string;
  bus_type: BusType;
  route_from: string;
  route_to: string;
  depart_at: string;
  price: number;
  capacity_total: number;

  // ✅ Versi B: nomor admin untuk redirect WA
  admin_wa?: string;

  // ✅ OPTIONAL: kalau kamu mau tampilkan gambar di halaman seat map juga
  bus_image_url?: string;
}

export interface SeatMapData {
  trip: SeatMapTripInfo;
  seats: SeatItem[];
}

export type SeatMapResponse = ApiResponse<SeatMapData>;

// ======================
// /api/seats/hold/
// ======================
export interface HoldSeatRequest {
  trip_id: number;
  seat_code: string;
}

export interface SeatActionData {
  id: number;
  trip_id: number;
  code: string;
  status: SeatStatus;
  hold_until: string | null;
  claim_code: string | null;

  // optional: kalau backend mengirim, aman disimpan di type
  booking_code?: string | null;
}

export type HoldSeatResponse = ApiResponse<SeatActionData>;

// ======================
// /api/seats/release/
// ======================
export type ReleaseSeatRequest = HoldSeatRequest;
export type ReleaseSeatResponse = ApiResponse<SeatActionData>;

// ======================
// /api/hold/attach-contact/
// ======================
export interface AttachContactRequest {
  trip_id: number;
  customer_name: string;
  customer_wa: string;
}

export interface AttachContactData {
  claim_code: string;
  seat_codes: string[];
  hold_until: string | null;

  // ✅ Versi B: backend kirim nomor admin
  admin_wa?: string;
}

export type AttachContactResponse = ApiResponse<AttachContactData>;

// ======================
// /api/hold/claim/
// ======================
export interface ClaimHoldRequest {
  trip_id: number;
  claim_code: string;
  customer_wa?: string;
}

export interface ClaimHoldData {
  seat_codes: string[];
  hold_until: string | null;
}

export type ClaimHoldResponse = ApiResponse<ClaimHoldData>;

// ======================
// Admin - legacy confirm booked
// ======================
export interface AdminConfirmBookedRequest {
  trip_id: number;
  seat_codes: string[];
}

export interface AdminConfirmBookedData {
  seat_codes: string[];
}

export type AdminConfirmBookedResponse = ApiResponse<AdminConfirmBookedData>;

// ======================
// ✅ Admin - versi B generate booking code
// ======================
export interface AdminGenerateBookingCodeRequest {
  trip_id: number;
  seat_codes: string[];
}

export interface AdminGenerateBookingCodeData {
  seat_codes: string[];
  booking_code: string;
}

export type AdminGenerateBookingCodeResponse = ApiResponse<AdminGenerateBookingCodeData>;

// ======================
// /api/expire/
// ======================
export interface ExpireNowData {
  released: number;
}

export type ExpireNowResponse = ApiResponse<ExpireNowData>;
