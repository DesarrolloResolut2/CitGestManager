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
import { BarChart3Icon, MapPinIcon, FileTextIcon, CalendarIcon, ClipboardCheckIcon } from "lucide-react";

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Componente Card de Instagram
  const InstagramCard = ({ 
    title, 
    children, 
    icon 
  }: { 
    title: string, 
    children: React.ReactNode, 
    icon?: React.ReactNode 
  }) => (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-6 shadow-sm">
      <div className="flex items-center justify-between p-3 border-b border-gray-100">
        <div className="flex items-center space-x-2">
          {icon}
          <h3 className="font-bold text-base">{title}</h3>
        </div>
      </div>
      <div className="p-0">
        {children}
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Barra lateral */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      {/* Contenido principal */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        <Header onToggleSidebar={toggleSidebar} />
        
        {/* Contenido del Dashboard con estilo visual de Instagram */}
        <div className="max-w-screen-lg mx-auto w-full pt-6 pb-8 px-4">
          {/* Dashboard Cards */}
          <div className="mb-6">
            <DashboardCards />
          </div>
          
          {/* Contenido principal */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Columna principal */}
            <div className="md:col-span-2 space-y-4">
              {/* Proyectos Recientes */}
              <InstagramCard
                title="Proyectos activos"
                icon={<ClipboardCheckIcon className="h-5 w-5 text-primary" />}
              >
                <RecentProjects />
              </InstagramCard>
              
              {/* Mapa del territorio */}
              <InstagramCard 
                title="Mapa territorial" 
                icon={<MapPinIcon className="h-5 w-5 text-primary" />}
              >
                <TerritoryOverview />
              </InstagramCard>
            </div>
            
            {/* Sidebar Derecho - similar a Instagram */}
            <div className="hidden md:block space-y-6">
              {/* Eventos próximos */}
              <InstagramCard 
                title="Eventos próximos"
                icon={<CalendarIcon className="h-5 w-5 text-primary" />}
              >
                <UpcomingEvents />
              </InstagramCard>
              
              {/* Métricas de rendimiento */}
              <InstagramCard 
                title="Métricas de rendimiento" 
                icon={<BarChart3Icon className="h-5 w-5 text-primary" />}
              >
                <PerformanceMetrics />
              </InstagramCard>
              
              {/* Documentos recientes */}
              <InstagramCard 
                title="Documentos recientes" 
                icon={<FileTextIcon className="h-5 w-5 text-primary" />}
              >
                <RecentDocuments />
              </InstagramCard>
              
              {/* Footer Links - Estilo Instagram */}
              <div className="p-4">
                <div className="flex flex-wrap text-xs text-gray-500 gap-2">
                  <a href="#" className="hover:underline">Acerca de</a>
                  <span className="text-gray-300">•</span>
                  <a href="#" className="hover:underline">Ayuda</a>
                  <span className="text-gray-300">•</span>
                  <a href="#" className="hover:underline">Privacidad</a>
                  <span className="text-gray-300">•</span>
                  <a href="#" className="hover:underline">Términos</a>
                </div>
                <div className="mt-4 text-xs text-gray-400">
                  © 2025 CITGEST - Todos los derechos reservados
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <Footer />
      </main>
    </div>
  );
}
