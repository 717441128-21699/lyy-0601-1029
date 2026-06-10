import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { MainLayout } from "@/components/layout/MainLayout";
import { Dashboard } from "@/pages/Dashboard";
import { MemberList } from "@/pages/members/MemberList";
import { CourseList } from "@/pages/courses/CourseList";
import { CheckinPage } from "@/pages/checkin/CheckinPage";
import { WalletPage } from "@/pages/wallet/WalletPage";
import { CoachStats } from "@/pages/statistics/CoachStats";
import { CourseStats } from "@/pages/statistics/CourseStats";
import { MemberStats } from "@/pages/statistics/MemberStats";
import { RevenueStats } from "@/pages/statistics/RevenueStats";
import { PrintPage } from "@/pages/statistics/PrintPage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/members" element={<MemberList />} />
          <Route path="/courses" element={<CourseList />} />
          <Route path="/checkin" element={<CheckinPage />} />
          <Route path="/wallet" element={<WalletPage />} />
          <Route path="/statistics/coaches" element={<CoachStats />} />
          <Route path="/statistics/courses" element={<CourseStats />} />
          <Route path="/statistics/members" element={<MemberStats />} />
          <Route path="/statistics/revenue" element={<RevenueStats />} />
          <Route path="/statistics/print" element={<PrintPage />} />
        </Route>
      </Routes>
    </Router>
  );
}
