import axios, { AxiosError, type AxiosInstance, type AxiosResponse } from "axios";
import type {
  ApiErr,
  ApiResponse,
  TripsListResponse,
  SeatMapResponse,
  HoldSeatRequest,
  HoldSeatResponse,
  ReleaseSeatRequest,
  ReleaseSeatResponse,
  AttachContactRequest,
  AttachContactResponse,
  ClaimHoldRequest,
  ClaimHoldResponse,
  AdminConfirmBookedRequest,
  AdminConfirmBookedResponse,
  AdminGenerateBookingCodeRequest,
  AdminGenerateBookingCodeResponse,
  ExpireNowResponse,
} from "./types";

const BASE_URL = import.meta.env.VITE_API_BASE_URL as string; // contoh: http://localhost:8000
const ADMIN_HEADER_NAME = "X-ADMIN-KEY";

export class ApiHttpError extends Error {
  status: number;
  payload?: unknown;

  constructor(message: string, status: number, payload?: unknown) {
    super(message);
    this.name = "ApiHttpError";
    this.status = status;
    this.payload = payload;
  }
}

function isApiErr(x: any): x is ApiErr {
  return x && x.ok === false && typeof x.message === "string";
}

const http: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },

  // ✅ Axios otomatis akan mengambil csrftoken cookie dan set header X-CSRFToken untuk unsafe methods
  xsrfCookieName: "csrftoken",
  xsrfHeaderName: "X-CSRFToken",
});

async function handle<T>(p: Promise<AxiosResponse<any>>): Promise<ApiResponse<T>> {
  try {
    const res = await p;
    return res.data as ApiResponse<T>;
  } catch (e) {
    const err = e as AxiosError;
    const status = err.response?.status ?? 0;
    const payload = err.response?.data;

    // backend style error {ok:false,message:"..."}
    if (isApiErr(payload)) return payload as ApiResponse<T>;

    throw new ApiHttpError(
      status ? `HTTP Error ${status}` : "Network/CORS error",
      status,
      payload
    );
  }
}

/**
 * PRIME CSRF:
 * Panggil sekali (startup) agar Django meng-set csrftoken cookie via GET /health/
 * Pastikan backend health memakai @ensure_csrf_cookie
 */
export async function primeCsrfCookie(): Promise<void> {
  await http.get("/health/");
}

export const API = {
  // GET /health/
  health(): Promise<ApiResponse<undefined>> {
    return handle(http.get("/health/"));
  },

  // GET /api/trips/ (special response: {ok:true, trips:[...]})
  async tripsList(): Promise<TripsListResponse> {
    try {
      const res = await http.get("/api/trips/");
      return res.data as TripsListResponse;
    } catch (e) {
      const err = e as AxiosError;
      const status = err.response?.status ?? 0;
      const payload = err.response?.data;
      throw new ApiHttpError(status ? `HTTP Error ${status}` : "Network/CORS error", status, payload);
    }
  },

  // GET /api/trips/<trip_id>/seats/
  seatMap(tripId: number): Promise<SeatMapResponse> {
    return handle(http.get(`/api/trips/${tripId}/seats/`));
  },

  // POST /api/seats/hold/
  holdSeat(payload: HoldSeatRequest): Promise<HoldSeatResponse> {
    return handle(http.post("/api/seats/hold/", payload));
  },

  // POST /api/seats/release/
  releaseSeat(payload: ReleaseSeatRequest): Promise<ReleaseSeatResponse> {
    return handle(http.post("/api/seats/release/", payload));
  },

  // POST /api/hold/attach-contact/
  attachContact(payload: AttachContactRequest): Promise<AttachContactResponse> {
    return handle(http.post("/api/hold/attach-contact/", payload));
  },

  // POST /api/hold/claim/
  claimHold(payload: ClaimHoldRequest): Promise<ClaimHoldResponse> {
    return handle(http.post("/api/hold/claim/", payload));
  },

  // ✅ Versi B: POST /api/admin/generate-booking-code/
  adminGenerateBookingCode(
    payload: AdminGenerateBookingCodeRequest,
    adminKey?: string
  ): Promise<AdminGenerateBookingCodeResponse> {
    return handle(
      http.post("/api/admin/generate-booking-code/", payload, {
        headers: adminKey ? { [ADMIN_HEADER_NAME]: adminKey } : undefined,
      })
    );
  },

  // (Legacy) POST /api/admin/confirm-booked/
  adminConfirmBooked(
    payload: AdminConfirmBookedRequest,
    adminKey?: string
  ): Promise<AdminConfirmBookedResponse> {
    return handle(
      http.post("/api/admin/confirm-booked/", payload, {
        headers: adminKey ? { [ADMIN_HEADER_NAME]: adminKey } : undefined,
      })
    );
  },

  // POST /api/expire/
  expireNow(): Promise<ExpireNowResponse> {
    return handle(http.post("/api/expire/", {}));
  },
};
