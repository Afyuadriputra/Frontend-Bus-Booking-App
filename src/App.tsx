import * as React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";

import HomePage from "@/page/HomePage.tsx";
import TripsPage from "@/page/TripsPage";
import TripSeatsPage from "@/page/TripSeatsPage";
import AdminPage from "@/page/AdminPage";
import { primeCsrfCookie } from "@/api/API";

export default function App() {
  React.useEffect(() => {
    // Pastikan csrftoken ter-set sebelum POST pertama.
    primeCsrfCookie();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/trips" element={<TripsPage />} />
        <Route path="/trips/:tripId" element={<TripSeatsPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Toaster richColors position="top-right" />
    </BrowserRouter>
  );
}
