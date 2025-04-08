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
import { 
  BarChart3Icon, 
  MapPinIcon, 
  FileTextIcon, 
  CalendarIcon, 
  ClipboardCheckIcon, 
  ArrowRightIcon,
  Clock3Icon
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Componente moderno para las secciones del dashboard
  const DashboardSection = ({ 
    title, 
    children, 
    icon,
    showViewAll = true,
    className = "",
    bgColor = "bg-white",
    headingColor = "text-gray-800"
  }: { 
    title: string, 
    children: React.ReactNode, 
    icon?: React.ReactNode,
    showViewAll?: boolean,
    className?: string,
    bgColor?: string,
    headingColor?: string
  }) => (
    <div className={cn("rounded-xl overflow-hidden shadow-md", bgColor, className)}>
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          {icon && <div className="text-primary">{icon}</div>}
          <h2 className={cn("font-semibold text-lg", headingColor)}>{title}</h2>
        </div>
        {showViewAll && (
          <button className="flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80 transition-colors">
            <span>Ver todo</span>
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        )}
      </div>
      <div className="p-0">
        {children}
      </div>
    </div>
  );

  // Componente para mostrar la última actualización
  const LastUpdate = () => (
    <div className="flex items-center text-sm text-gray-500 mb-6">
      <Clock3Icon className="h-4 w-4 mr-2" />
      <span>Última actualización: {new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', hour: '2-digit', minute: '2-digit' })}</span>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      {/* Barra lateral */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      {/* Contenido principal */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        <Header onToggleSidebar={toggleSidebar} />
        
        {/* Contenido del Dashboard - Diseño Moderno */}
        <div className="max-w-screen-xl mx-auto w-full pt-8 pb-10 px-6">
          {/* Título y última actualización */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Panel de Control</h1>
            <LastUpdate />
          </div>
          
          {/* Dashboard Cards */}
          <div className="mb-10">
            <DashboardCards />
          </div>
          
          {/* Contenido principal - con layout de filas para mejor equilibrio visual */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Fila 1: Proyectos Activos y Panel lateral */}
            <div className="lg:col-span-8 flex flex-col">
              <DashboardSection
                title="Proyectos Activos"
                icon={<ClipboardCheckIcon className="h-5 w-5" />}
                className="h-full mb-8"
              >
                <RecentProjects />
              </DashboardSection>
              
              <DashboardSection
                title="Distribución Territorial" 
                icon={<MapPinIcon className="h-5 w-5" />}
                className="h-full"
              >
                <TerritoryOverview />
              </DashboardSection>
            </div>
            
            {/* Panel lateral - Contenido compacto */}
            <div className="lg:col-span-4 space-y-6">
              {/* Eventos próximos */}
              <DashboardSection 
                title="Próximos Eventos"
                icon={<CalendarIcon className="h-5 w-5" />}
                bgColor="bg-gradient-to-br from-amber-50 to-orange-50"
                className="border border-amber-100"
              >
                <div className="max-h-[300px] overflow-y-auto">
                  <UpcomingEvents />
                </div>
              </DashboardSection>
              
              {/* Métricas de rendimiento */}
              <DashboardSection 
                title="Análisis de Rendimiento" 
                icon={<BarChart3Icon className="h-5 w-5" />}
                bgColor="bg-gradient-to-br from-blue-50 to-indigo-50"
                className="border border-blue-100"
              >
                <PerformanceMetrics />
              </DashboardSection>
              
              {/* Documentos recientes */}
              <DashboardSection 
                title="Documentos Recientes" 
                icon={<FileTextIcon className="h-5 w-5" />}
                bgColor="bg-gradient-to-br from-emerald-50 to-teal-50"
                className="border border-emerald-100"
              >
                <div className="max-h-[250px] overflow-y-auto">
                  <RecentDocuments />
                </div>
              </DashboardSection>
              
              {/* Footer Links */}
              <div className="p-4 rounded-xl bg-white shadow-sm border border-gray-100">
                <div className="flex flex-wrap text-xs text-gray-500 gap-2">
                  <a href="#" className="hover:text-primary">Acerca de</a>
                  <span className="text-gray-300">•</span>
                  <a href="#" className="hover:text-primary">Ayuda</a>
                  <span className="text-gray-300">•</span>
                  <a href="#" className="hover:text-primary">Privacidad</a>
                  <span className="text-gray-300">•</span>
                  <a href="#" className="hover:text-primary">Términos</a>
                </div>
                <div className="mt-3 text-xs text-gray-400">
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
