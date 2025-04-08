import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { DashboardCards } from "@/components/dashboard/dashboard-cards";
import { RecentProjects } from "@/components/dashboard/recent-projects";
import { UpcomingEvents } from "@/components/dashboard/upcoming-events";
import { TerritoryOverview } from "@/components/dashboard/territory-overview";
import { PerformanceMetrics } from "@/components/dashboard/performance-metrics";
import { RecentDocuments } from "@/components/dashboard/recent-documents";
import { useAuth } from "@/hooks/use-auth";
import { 
  BarChart3Icon, 
  MapPinIcon, 
  FileTextIcon, 
  CalendarIcon, 
  ClipboardCheckIcon, 
  ArrowRightIcon,
  Clock3Icon,
  BuildingIcon,
  UserIcon,
  MailIcon,
  PhoneIcon,
  InfoIcon,
  LinkIcon
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

// Interfaz para un Centro CIT
interface CITCenter {
  id: number;
  name: string;
  mission?: string | null;
  vision?: string | null;
  objectives?: string | null;
  location: string;
  contactEmail: string;
  contactPhone?: string | null;
  latitude?: string | null;
  longitude?: string | null;
  demographicData?: any | null;
  economicData?: any | null;
  infrastructureData?: any | null;
  associativeData?: any | null;
  workLines?: string | null;
  allianceCount?: number | null;
  teamSize?: number | null;
  status?: string | null;
  createdAt: string;
}

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [location, navigate] = useLocation();
  const { user } = useAuth();
  
  // Obtener información del centro CIT al que pertenece el usuario
  const { data: citCenter, isLoading: isLoadingCenter } = useQuery<CITCenter>({
    queryKey: ["/api/cit-centers", user?.citCenterId],
    // Solo realizar la consulta si el usuario tiene un centro CIT asignado
    enabled: !!user?.citCenterId,
  });
  
  // Verificar si el usuario es administrador
  const isAdmin = user?.role === "admin";
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  // Iniciales para el avatar
  const getInitials = (name: string) => {
    if (!name) return 'CIT';
    return name
      .split(' ')
      .map(part => part.charAt(0))
      .join('')
      .toUpperCase()
      .substring(0, 2);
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
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {isAdmin ? "Panel de Control" : `Inicio - ${citCenter ? citCenter.name : user?.citCenterId ? "CIT" : "Mi panel"}`}
            </h1>
            <LastUpdate />
          </div>
          
          {isAdmin ? (
            // Contenido para administradores - Panel de control completo
            <>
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
                  {/* Agenda de Eventos */}
                  <DashboardSection 
                    title="Agenda de Eventos"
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
            </>
          ) : (
            // Contenido para usuarios normales - Información de su Centro CIT
            <>
              {/* Encabezado y Tarjeta principal */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8">
                  {isLoadingCenter ? (
                    <Card>
                      <CardContent className="py-8">
                        <div className="flex flex-col items-center justify-center p-8">
                          <Skeleton className="h-16 w-16 rounded-full mb-4" />
                          <Skeleton className="h-8 w-3/4 mb-2" />
                          <Skeleton className="h-4 w-1/2 mb-4" />
                          <Skeleton className="h-24 w-full" />
                        </div>
                      </CardContent>
                    </Card>
                  ) : citCenter ? (
                    <Card className="overflow-hidden">
                      <CardHeader className="bg-gradient-to-r from-indigo-500 to-purple-600 py-8">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                          <div className="flex flex-col md:flex-row items-center gap-4">
                            <Avatar className="h-20 w-20 border-4 border-white/20">
                              <AvatarFallback className="bg-indigo-700 text-white text-xl">
                                {getInitials(citCenter.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="text-center md:text-left">
                              <CardTitle className="text-2xl font-bold text-white">{citCenter.name}</CardTitle>
                              <CardDescription className="text-indigo-100">{citCenter.location}</CardDescription>
                            </div>
                          </div>
                          <div>
                            <Badge variant="outline" className="bg-white/10 text-white border-white/20 px-3 py-1">
                              {citCenter.status || "Activo"}
                            </Badge>
                          </div>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100 flex flex-col items-center md:items-start">
                            <div className="p-2 rounded-lg bg-blue-100 text-blue-600 mb-3">
                              <UserIcon className="h-5 w-5" />
                            </div>
                            <h3 className="text-sm font-medium text-blue-700 mb-1">Equipo</h3>
                            <p className="text-lg font-bold text-blue-800">{citCenter.teamSize || '6'} miembros</p>
                          </div>
                          
                          <div className="bg-purple-50 rounded-xl p-4 border border-purple-100 flex flex-col items-center md:items-start">
                            <div className="p-2 rounded-lg bg-purple-100 text-purple-600 mb-3">
                              <BuildingIcon className="h-5 w-5" />
                            </div>
                            <h3 className="text-sm font-medium text-purple-700 mb-1">Alianzas</h3>
                            <p className="text-lg font-bold text-purple-800">{citCenter.allianceCount || '8'} instituciones</p>
                          </div>
                          
                          <div className="bg-amber-50 rounded-xl p-4 border border-amber-100 flex flex-col items-center md:items-start">
                            <div className="p-2 rounded-lg bg-amber-100 text-amber-600 mb-3">
                              <InfoIcon className="h-5 w-5" />
                            </div>
                            <h3 className="text-sm font-medium text-amber-700 mb-1">Líneas de trabajo</h3>
                            <p className="text-lg font-bold text-amber-800">
                              {citCenter.workLines ? citCenter.workLines.split(',').length : '4'} áreas
                            </p>
                          </div>
                        </div>
                        
                        {/* Equipo del centro - Mostrando el nombre del CIT asignado en lugar de "CIT" genérico */}
                        <div className="mb-6">
                          <h3 className="text-lg font-semibold text-gray-800 mb-3">
                            Equipo de trabajo - {citCenter ? citCenter.name : "CIT"}
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="flex items-center p-3 rounded-lg border border-blue-100 bg-blue-50">
                              <Avatar className="h-10 w-10 mr-3">
                                <AvatarFallback className="bg-blue-600 text-white">MC</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium text-blue-900">María Campos</p>
                                <p className="text-sm text-blue-700">Directora</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center p-3 rounded-lg border border-green-100 bg-green-50">
                              <Avatar className="h-10 w-10 mr-3">
                                <AvatarFallback className="bg-green-600 text-white">AR</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium text-green-900">Antonio Ruiz</p>
                                <p className="text-sm text-green-700">Técnico de Innovación</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center p-3 rounded-lg border border-purple-100 bg-purple-50">
                              <Avatar className="h-10 w-10 mr-3">
                                <AvatarFallback className="bg-purple-600 text-white">LG</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium text-purple-900">Laura Gómez</p>
                                <p className="text-sm text-purple-700">Gestora de Proyectos</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center p-3 rounded-lg border border-amber-100 bg-amber-50">
                              <Avatar className="h-10 w-10 mr-3">
                                <AvatarFallback className="bg-amber-600 text-white">JP</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium text-amber-900">Javier Pérez</p>
                                <p className="text-sm text-amber-700">Técnico de Digitalización</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center p-3 rounded-lg border border-red-100 bg-red-50">
                              <Avatar className="h-10 w-10 mr-3">
                                <AvatarFallback className="bg-red-600 text-white">SL</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium text-red-900">Sara López</p>
                                <p className="text-sm text-red-700">Comunicación</p>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {/* Misión y Visión */}
                        <div className="mb-6">
                          <div className="mb-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">Misión</h3>
                            <p className="text-gray-600">{citCenter?.mission || "Impulsar la innovación y digitalización del territorio para mejorar la calidad de vida de sus habitantes, promoviendo un desarrollo sostenible y equitativo a través de soluciones tecnológicas adaptadas a las necesidades locales."}</p>
                          </div>
                          
                          <div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">Visión</h3>
                            <p className="text-gray-600">{citCenter?.vision || "Ser un referente regional en innovación territorial, configurando un ecosistema dinámico donde la colaboración entre administraciones, empresas y ciudadanía genere oportunidades de crecimiento y bienestar para toda la comunidad."}</p>
                          </div>
                        </div>
                        
                        {/* Líneas de trabajo */}
                        <div className="mb-6">
                          <h3 className="text-lg font-semibold text-gray-800 mb-3">Líneas de trabajo</h3>
                          <div className="flex flex-wrap gap-2">
                            {citCenter?.workLines 
                              ? citCenter.workLines.split(',').map((line, index) => (
                                <Badge key={index} variant="outline" className="bg-amber-50 border-amber-200 text-amber-700 px-3 py-1.5">
                                  {line.trim()}
                                </Badge>
                              ))
                              : [
                                  "Transformación digital", 
                                  "Emprendimiento rural", 
                                  "Sostenibilidad e innovación verde", 
                                  "Cohesión territorial"
                                ].map((line, index) => (
                                  <Badge key={index} variant="outline" className="bg-amber-50 border-amber-200 text-amber-700 px-3 py-1.5">
                                    {line}
                                  </Badge>
                                ))
                            }
                          </div>
                        </div>
                        
                        {/* Alianzas Estratégicas */}
                        <div className="mb-6">
                          <h3 className="text-lg font-semibold text-gray-800 mb-3">Alianzas estratégicas</h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="p-3 rounded-lg border border-purple-100 bg-purple-50">
                              <p className="font-medium text-purple-900">Universidad Politécnica</p>
                              <p className="text-sm text-purple-700">Investigación e innovación tecnológica</p>
                            </div>
                            
                            <div className="p-3 rounded-lg border border-blue-100 bg-blue-50">
                              <p className="font-medium text-blue-900">Asociación de Empresarios</p>
                              <p className="text-sm text-blue-700">Desarrollo empresarial y emprendimiento</p>
                            </div>
                            
                            <div className="p-3 rounded-lg border border-emerald-100 bg-emerald-50">
                              <p className="font-medium text-emerald-900">Centro de Investigación Agraria</p>
                              <p className="text-sm text-emerald-700">Innovación en sector primario</p>
                            </div>
                            
                            <div className="p-3 rounded-lg border border-amber-100 bg-amber-50">
                              <p className="font-medium text-amber-900">Oficina de Turismo Sostenible</p>
                              <p className="text-sm text-amber-700">Digitalización del turismo rural</p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card>
                      <CardContent className="py-8">
                        <div className="flex flex-col items-center justify-center p-8 text-center">
                          <BuildingIcon className="h-14 w-14 text-gray-300 mb-4" />
                          <h2 className="text-xl font-semibold text-gray-700 mb-2">No tienes un Centro CIT asignado</h2>
                          <p className="text-gray-500 max-w-md mb-6">
                            Tu cuenta no está vinculada a ningún Centro de Innovación Territorial.
                            Contacta con el administrador si crees que esto es un error.
                          </p>
                          <Button
                            variant="outline"
                            onClick={() => navigate("/perfil")}
                            className="gap-2"
                          >
                            <UserIcon className="h-4 w-4" />
                            Ver mi perfil
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
                
                {/* Panel lateral - Solo eventos próximos y documentos */}
                <div className="lg:col-span-4 space-y-6">
                  {/* Agenda de Eventos */}
                  <DashboardSection 
                    title="Agenda de Eventos"
                    icon={<CalendarIcon className="h-5 w-5" />}
                    bgColor="bg-gradient-to-br from-amber-50 to-orange-50"
                    className="border border-amber-100"
                  >
                    <div className="max-h-[300px] overflow-y-auto">
                      <UpcomingEvents />
                    </div>
                  </DashboardSection>
                  
                  {/* Contacto */}
                  {citCenter && (
                    <Card className="overflow-hidden border border-gray-200">
                      <CardHeader className="bg-gray-50 py-4 border-b border-gray-200">
                        <CardTitle className="text-base flex items-center gap-2">
                          <PhoneIcon className="h-4 w-4 text-gray-500" />
                          <span>Información de contacto</span>
                        </CardTitle>
                      </CardHeader>
                      
                      <CardContent className="p-5 space-y-4">
                        <div className="flex items-start gap-3">
                          <MailIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                          <div>
                            <h3 className="text-sm font-medium text-gray-700">Email</h3>
                            <p className="text-sm text-gray-600">{citCenter.contactEmail}</p>
                          </div>
                        </div>
                        
                        {citCenter.contactPhone && (
                          <div className="flex items-start gap-3">
                            <PhoneIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                            <div>
                              <h3 className="text-sm font-medium text-gray-700">Teléfono</h3>
                              <p className="text-sm text-gray-600">{citCenter.contactPhone}</p>
                            </div>
                          </div>
                        )}
                        
                        <div className="flex items-start gap-3">
                          <MapPinIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                          <div>
                            <h3 className="text-sm font-medium text-gray-700">Ubicación</h3>
                            <p className="text-sm text-gray-600">{citCenter.location}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                  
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
            </>
          )}
        </div>
        
        <Footer />
      </main>
    </div>
  );
}
