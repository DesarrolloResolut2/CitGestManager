import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { DashboardCards } from "@/components/dashboard/dashboard-cards";
import { RecentProjects } from "@/components/dashboard/recent-projects";
import { UpcomingEvents } from "@/components/dashboard/upcoming-events";
import { TerritoryOverview } from "@/components/dashboard/territory-overview";
import { PerformanceMetrics } from "@/components/dashboard/performance-metrics";
import { RecentDocuments } from "@/components/dashboard/recent-documents";

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Barra lateral */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      {/* Contenido principal */}
      <main className="flex-1 flex flex-col overflow-y-auto bg-background">
        <Header onToggleSidebar={toggleSidebar} />
        
        {/* Contenido del Dashboard */}
        <div className="p-4 md:p-6 space-y-6 flex-1">
          <h1 className="text-2xl font-heading font-semibold mb-6">Panel de Control</h1>
          
          {/* Tarjetas de resumen */}
          <DashboardCards />
          
          {/* Proyectos y eventos */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
            <div className="lg:col-span-2">
              <RecentProjects />
            </div>
            <div>
              <UpcomingEvents />
            </div>
          </div>
          
          {/* Mapa y métricas */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
            <div className="lg:col-span-2">
              <TerritoryOverview />
            </div>
            <div className="space-y-6">
              <PerformanceMetrics />
              <RecentDocuments />
            </div>
          </div>
        </div>
        
        <Footer />
      </main>
    </div>
  );
}
