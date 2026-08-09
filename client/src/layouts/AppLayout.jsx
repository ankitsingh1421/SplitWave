import { Outlet } from "react-router-dom";
import Sidebar from "../components/Layout/Sidebar";
import MobileNavbar from "../components/Layout/MobileNavbar";
import Topbar from "../components/Layout/Topbar";

export default function AppLayout() {
  return (
    <div className="flex min-h-screen bg-surface-light dark:bg-surface-dark">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
      <MobileNavbar />
    </div>
  );
}
