import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Project as ProjectSchema } from "@shared/schema";

// Definimos interfaz Project compatible con cambios en la base de datos
interface Project extends Omit<ProjectSchema, 'citCenterId'> {
  citCenterId?: number | null;
}
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { 
  SearchIcon, 
  PlusIcon, 
  FilterIcon, 
  CalendarIcon, 
  UserIcon,
  BarChart2Icon,
  StarIcon, 
  ChevronRightIcon,
  ImageIcon,
  FileBarChartIcon,
  ClockIcon,
  MapPinIcon,
  BuildingIcon,
  ArrowRightIcon,
  ClipboardCheckIcon
} from "lucide-react";

// Componente de tarjeta de proyecto
const ProjectCard = ({ project }: { project: Project }) => {
  // Consulta para obtener centros CIT
  const { data: citCenters } = useQuery({
    queryKey: ["/api/cit-centers"],
  });
  
  // Buscar el nombre del CIT Center asociado al proyecto
  const getCITCenterName = (citCenterId?: number | null) => {
    if (citCenterId === null || citCenterId === undefined || !citCenters || !Array.isArray(citCenters)) return "No asignado";
    const center = citCenters.find((c: any) => c && c.id === citCenterId);
    return center && center.name ? center.name : "No asignado";
  };
  
  // Obtener color según estado
  const getStatusColor = (status: string) => {
    switch (status) {
      case "planificación":
      case "planificado":
        return "bg-amber-100 text-amber-700";
      case "activo":
      case "en_curso":
        return "bg-emerald-100 text-emerald-700";
      case "completado":
      case "finalizado":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };
  
  // Obtener etiqueta de estado en español
  const getStatusLabel = (status: string) => {
    switch (status) {
      case "planificación":
        return "En planificación";
      case "activo":
        return "En ejecución";
      case "completado":
        return "Finalizado";
      case "planificado": // Para compatibilidad con valores anteriores
        return "En planificación";
      case "en_curso": // Para compatibilidad con valores anteriores
        return "En ejecución";
      case "finalizado": // Para compatibilidad con valores anteriores
        return "Finalizado";
      default:
        return status;
    }
  };
  
  return (
    <Card className="overflow-hidden shadow-sm border-l-4 hover:shadow-md transition-shadow"
          style={{ borderLeftColor: 
            project.status === "planificación" || project.status === "planificado" ? "#fcd34d" : 
            project.status === "activo" || project.status === "en_curso" ? "#10b981" : 
            project.status === "completado" || project.status === "finalizado" ? "#3b82f6" : "#e5e7eb" }}>
      <CardContent className="p-5">
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3 className="font-medium text-lg">{project.name}</h3>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <p className="flex items-center">
                <CalendarIcon className="h-3.5 w-3.5 mr-1.5 inline" />
                {new Date(project.startDate).toLocaleDateString('es-ES', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                })}
                {project.endDate && (
                  <> - {new Date(project.endDate).toLocaleDateString('es-ES', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  })}</>
                )}
              </p>
              {project.citCenterId && (
                <p className="flex items-center">
                  <BuildingIcon className="h-3.5 w-3.5 mr-1.5 inline" />
                  {getCITCenterName(project.citCenterId)}
                </p>
              )}
            </div>
          </div>
          <Badge className={getStatusColor(project.status || "")}>
            {getStatusLabel(project.status || "")}
          </Badge>
        </div>
        
        <p className="text-gray-600 mb-4 line-clamp-2">
          {project.description}
        </p>
        
        {project.indicators && typeof project.indicators === 'object' && !Array.isArray(project.indicators) && Object.keys(project.indicators).length > 0 && (
          <div className="grid grid-cols-2 gap-2 mb-4 p-3 bg-gray-50 rounded-lg">
            {Object.entries(project.indicators as Record<string, any>).map(([key, value]) => (
              <div key={key} className="flex flex-col">
                <span className="text-xs text-gray-500 capitalize">{key.replace(/_/g, " ")}</span>
                <span className="text-sm font-medium">{String(value)}</span>
              </div>
            ))}
          </div>
        )}
        
        <div className="flex justify-between items-center mt-4">
          <div className="flex gap-2">
            {project.isExemplary && (
              <Badge variant="outline" className="bg-purple-50 text-purple-600 border-purple-200">
                <StarIcon className="h-3 w-3 mr-1" />
                Ejemplar
              </Badge>
            )}
          </div>
          
          <Button size="sm" variant="outline" className="gap-1">
            Ver detalle
            <ChevronRightIcon className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// Componente para secciones del dashboard (reutilizado del dashboard.tsx)
const DashboardSection = ({ 
  title, 
  children, 
  icon,
  showViewAll = false,
  className = "",
  bgColor = "bg-white",
  headingColor = "text-gray-800",
  viewAllLink
}: { 
  title: string, 
  children: React.ReactNode, 
  icon?: React.ReactNode,
  showViewAll?: boolean,
  className?: string,
  bgColor?: string,
  headingColor?: string,
  viewAllLink?: string
}) => (
  <div className={cn("rounded-xl overflow-hidden shadow-md", bgColor, className)}>
    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
      <div className="flex items-center gap-3">
        {icon && <div className="text-primary">{icon}</div>}
        <h2 className={cn("font-semibold text-lg", headingColor)}>{title}</h2>
      </div>
      {showViewAll && (
        <a href={viewAllLink} className="flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80 transition-colors">
          <span>Ver todo</span>
          <ArrowRightIcon className="h-4 w-4" />
        </a>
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
    <ClockIcon className="h-4 w-4 mr-2" />
    <span>Última actualización: {new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'long', hour: '2-digit', minute: '2-digit' })}</span>
  </div>
);

export default function Projects() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [citFilter, setCitFilter] = useState("all");
  
  // Consulta para obtener proyectos
  const { data: projects, isLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  // Consulta para obtener proyectos ejemplares
  const { data: exemplaryProjects } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
    queryFn: async () => {
      const response = await fetch('/api/projects?exemplary=true');
      if (!response.ok) {
        throw new Error('Error al cargar proyectos ejemplares');
      }
      return response.json();
    }
  });
  
  // Consulta para obtener centros CIT
  const { data: citCenters } = useQuery({
    queryKey: ["/api/cit-centers"],
  });
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Filtrar proyectos por término de búsqueda
  const filteredProjects = projects?.filter(project => 
    project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (project.description && project.description.toLowerCase().includes(searchTerm.toLowerCase()))
  ) || [];

  // Filtrar proyectos por estado
  const getProjectsByStatus = (status: string) => {
    if (status === "all") return filteredProjects;
    return filteredProjects.filter(project => {
      if (status === "planificado") return project.status === "planificación" || project.status === "planificado";
      if (status === "ejecucion") return project.status === "activo" || project.status === "en_curso";
      if (status === "finalizado") return project.status === "completado" || project.status === "finalizado";
      return true;
    });
  };

  // Filtrar proyectos por CIT
  const getProjectsByCIT = (projects: Project[], citId: string | number) => {
    if (citId === "all") return projects;
    return projects.filter(project => project.citCenterId === Number(citId));
  };

  // Obtener proyectos filtrados por estado
  const filteredProjectsByStatus = getProjectsByStatus(statusFilter);
  
  // Obtener proyectos filtrados por estado y CIT
  const filteredProjectsByCIT = getProjectsByCIT(filteredProjectsByStatus, citFilter);

  // Proyectos por estado - para estadísticas (incluimos los formatos alternativos)
  const planificadosProjects = projects?.filter(project => 
    project.status === "planificación" || project.status === "planificado"
  ) || [];
  const enEjecucionProjects = projects?.filter(project => 
    project.status === "activo" || project.status === "en_curso"
  ) || [];
  const finalizadosProjects = projects?.filter(project => 
    project.status === "completado" || project.status === "finalizado"
  ) || [];

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col overflow-y-auto">
        <Header onToggleSidebar={toggleSidebar} />
        
        <div className="max-w-screen-xl mx-auto w-full pt-8 pb-10 px-6">
          {/* Título y última actualización */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  Proyectos de Innovación Territorial
                </h1>
                <LastUpdate />
              </div>
              <div className="flex items-center bg-white p-3 rounded-lg shadow-sm border">
                <span className="text-lg font-bold text-gray-800 mr-2">{projects?.length || 0}</span>
                <span className="text-gray-500 text-sm">proyectos registrados</span>
              </div>
            </div>
          </div>
          
          <div className="flex justify-end mb-6">
            <Button className="bg-primary hover:bg-primary/90">
              <PlusIcon className="h-4 w-4 mr-2" />
              Nuevo Proyecto
            </Button>
          </div>
          
          {/* Tarjetas de estadísticas de proyectos */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div 
              className="p-6 rounded-xl border shadow-sm"
              style={{ 
                background: "linear-gradient(to bottom right, #fef9c3, #fef3c7)", 
                borderColor: "#fcd34d" 
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-full bg-amber-100 border border-amber-200">
                  <ClipboardCheckIcon className="h-6 w-6 text-amber-600" />
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-full py-1 px-3">
                  <span className="text-amber-800 font-semibold">{planificadosProjects.length} proyectos</span>
                </div>
              </div>
              <h3 className="text-xl font-bold text-amber-900 mb-2">En Planificación</h3>
              <div className="flex justify-between items-end">
                <p className="text-sm text-amber-700">Proyectos en fase de diseño</p>
                <p className="text-4xl font-bold text-amber-700">{planificadosProjects.length}</p>
              </div>
            </div>
            
            <div 
              className="p-6 rounded-xl border shadow-sm"
              style={{ 
                background: "linear-gradient(to bottom right, #dcfce7, #d1fae5)", 
                borderColor: "#6ee7b7" 
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-full bg-emerald-100 border border-emerald-200">
                  <BarChart2Icon className="h-6 w-6 text-emerald-600" />
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-full py-1 px-3">
                  <span className="text-emerald-800 font-semibold">{enEjecucionProjects.length} proyectos</span>
                </div>
              </div>
              <h3 className="text-xl font-bold text-emerald-900 mb-2">En Ejecución</h3>
              <div className="flex justify-between items-end">
                <p className="text-sm text-emerald-700">Proyectos activos en desarrollo</p>
                <p className="text-4xl font-bold text-emerald-700">{enEjecucionProjects.length}</p>
              </div>
            </div>
            
            <div 
              className="p-6 rounded-xl border shadow-sm"
              style={{ 
                background: "linear-gradient(to bottom right, #dbeafe, #e0f2fe)", 
                borderColor: "#93c5fd" 
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-full bg-blue-100 border border-blue-200">
                  <FileBarChartIcon className="h-6 w-6 text-blue-600" />
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-full py-1 px-3">
                  <span className="text-blue-800 font-semibold">{finalizadosProjects.length} proyectos</span>
                </div>
              </div>
              <h3 className="text-xl font-bold text-blue-900 mb-2">Finalizados</h3>
              <div className="flex justify-between items-end">
                <p className="text-sm text-blue-700">Proyectos completados con éxito</p>
                <p className="text-4xl font-bold text-blue-700">{finalizadosProjects.length}</p>
              </div>
            </div>
          </div>
          
          {/* Experiencias ejemplares */}
          {exemplaryProjects && exemplaryProjects.length > 0 && (
            <DashboardSection
              title="Experiencias Ejemplares"
              icon={<StarIcon className="h-5 w-5" />}
              className="mb-8"
              bgColor="bg-gradient-to-br from-amber-50 to-orange-50"
              showViewAll={false}
            >
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {exemplaryProjects.map(project => (
                    <Card key={project.id} className="overflow-hidden border-none shadow-md hover:shadow-lg transition-shadow">
                      <div className="h-32 bg-gradient-to-r from-amber-500 to-orange-500 flex items-center justify-center">
                        <div className="rounded-full p-4 bg-white/20">
                          <StarIcon className="h-10 w-10 text-white" />
                        </div>
                      </div>
                      <CardContent className="p-5">
                        <h3 className="font-semibold text-lg truncate">{project.name}</h3>
                        <p className="text-sm text-gray-600 line-clamp-2 mt-2 mb-4">
                          {project.description}
                        </p>
                        <div className="flex flex-wrap gap-2 mb-4">
                          {(project.status === "activo" || project.status === "en_curso") && (
                            <Badge className="bg-emerald-100 text-emerald-700 border-0 font-medium">En ejecución</Badge>
                          )}
                          {(project.status === "completado" || project.status === "finalizado") && (
                            <Badge className="bg-blue-100 text-blue-700 border-0 font-medium">Finalizado</Badge>
                          )}
                          {(project.status === "planificación" || project.status === "planificado") && (
                            <Badge className="bg-amber-100 text-amber-700 border-0 font-medium">En planificación</Badge>
                          )}
                          <Badge className="bg-purple-100 text-purple-700 border-0 font-medium">Destacado</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <div className="flex items-center text-xs text-gray-500">
                            <CalendarIcon className="h-3.5 w-3.5 mr-1.5" />
                            {new Date(project.startDate).toLocaleDateString('es-ES', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </div>
                          <Button size="sm" variant="outline" className="gap-1">
                            Ver detalle
                            <ChevronRightIcon className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </DashboardSection>
          )}
          
          {/* Barra de búsqueda y filtros */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 h-4 w-4" />
              <Input 
                placeholder="Buscar proyectos..." 
                className="pl-10"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button 
                variant={statusFilter === "all" ? "default" : "outline"} 
                className="shrink-0"
                onClick={() => setStatusFilter("all")}
              >
                Todos
              </Button>
              <Button 
                variant={statusFilter === "planificado" ? "default" : "outline"} 
                className={statusFilter === "planificado" ? "shrink-0 bg-amber-600 hover:bg-amber-700 text-white border-amber-600" : "shrink-0"}
                onClick={() => setStatusFilter("planificado")}
              >
                <ClipboardCheckIcon className="h-4 w-4 mr-2" />
                Planificados
              </Button>
              <Button 
                variant={statusFilter === "ejecucion" ? "default" : "outline"} 
                className={statusFilter === "ejecucion" ? "shrink-0 bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600" : "shrink-0"}
                onClick={() => setStatusFilter("ejecucion")}
              >
                <BarChart2Icon className="h-4 w-4 mr-2" />
                En ejecución
              </Button>
              <Button 
                variant={statusFilter === "finalizado" ? "default" : "outline"} 
                className={statusFilter === "finalizado" ? "shrink-0 bg-blue-600 hover:bg-blue-700 text-white border-blue-600" : "shrink-0"}
                onClick={() => setStatusFilter("finalizado")}
              >
                <FileBarChartIcon className="h-4 w-4 mr-2" />
                Finalizados
              </Button>
            </div>
          </div>
          
          {/* Filtros por CIT */}
          {Array.isArray(citCenters) && citCenters.length > 0 && (
            <DashboardSection
              title="Filtrar por Centro CIT"
              icon={<BuildingIcon className="h-5 w-5" />}
              className="mb-6"
              bgColor="bg-white"
            >
              <div className="p-4 flex flex-wrap gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  className={cn(
                    "rounded-full hover:bg-primary/5 hover:text-primary hover:border-primary/20",
                    citFilter === "all" && "bg-primary/10 text-primary border-primary/30"
                  )}
                  onClick={() => setCitFilter("all")}
                >
                  <BuildingIcon className="h-3.5 w-3.5 mr-1.5" />
                  Todos los CITs
                </Button>
                {citCenters.map((center: any) => (
                  <Button 
                    key={center.id}
                    variant="outline" 
                    size="sm"
                    className={cn(
                      "rounded-full hover:bg-primary/5 hover:text-primary hover:border-primary/20",
                      citFilter === center.id && "bg-primary/10 text-primary border-primary/30"
                    )}
                    onClick={() => setCitFilter(center.id)}
                  >
                    <BuildingIcon className="h-3.5 w-3.5 mr-1.5" />
                    {center.name}
                  </Button>
                ))}
              </div>
            </DashboardSection>
          )}
          
          {/* Lista de proyectos filtrados */}
          <DashboardSection
            title={
              statusFilter === "planificado" ? "Proyectos en planificación" :
              statusFilter === "ejecucion" ? "Proyectos en ejecución" :
              statusFilter === "finalizado" ? "Proyectos finalizados" :
              "Todos los proyectos"
            }
            icon={
              statusFilter === "planificado" ? <ClipboardCheckIcon className="h-5 w-5" /> :
              statusFilter === "ejecucion" ? <BarChart2Icon className="h-5 w-5" /> :
              statusFilter === "finalizado" ? <FileBarChartIcon className="h-5 w-5" /> :
              <BuildingIcon className="h-5 w-5" />
            }
            bgColor="bg-white"
          >
            <div className="p-6">
              <div className="space-y-4">
                {isLoading ? (
                  // Mostrar skeletons durante la carga
                  [...Array(3)].map((_, index) => (
                    <Card key={index} className="card-shadow">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <Skeleton className="h-6 w-48 mb-1" />
                            <Skeleton className="h-4 w-32" />
                          </div>
                          <Skeleton className="h-6 w-24 rounded-full" />
                        </div>
                        <Skeleton className="h-4 w-full mb-1" />
                        <Skeleton className="h-4 w-4/5 mb-4" />
                        <div className="flex justify-between items-center">
                          <div className="flex gap-2">
                            <Skeleton className="h-8 w-8 rounded-full" />
                            <Skeleton className="h-8 w-8 rounded-full" />
                          </div>
                          <Skeleton className="h-9 w-28 rounded" />
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : searchTerm ? (
                  // Mostrar resultados de búsqueda con estado y CIT filtrados
                  filteredProjectsByCIT.length > 0 ? (
                    <>
                      <div className="text-sm text-neutral-500 mb-2">
                        Mostrando {filteredProjectsByCIT.length} resultado{filteredProjectsByCIT.length !== 1 ? 's' : ''} para "{searchTerm}"
                      </div>
                      {filteredProjectsByCIT.map(project => (
                        <ProjectCard key={project.id} project={project} />
                      ))}
                    </>
                  ) : (
                    <div className="text-center py-12">
                      <SearchIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-neutral-800 mb-1">No se encontraron proyectos</h3>
                      <p className="text-neutral-500">No hay proyectos que coincidan con "{searchTerm}"</p>
                    </div>
                  )
                ) : filteredProjectsByCIT.length > 0 ? (
                  // Mostrar todos los proyectos con estado y CIT filtrados
                  filteredProjectsByCIT.map(project => (
                    <ProjectCard key={project.id} project={project} />
                  ))
                ) : (
                  // Mensaje cuando no hay proyectos
                  <div className="text-center py-12">
                    <FileBarChartIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-neutral-800 mb-1">No hay proyectos disponibles</h3>
                    <p className="text-neutral-500">
                      {statusFilter === "planificado" 
                        ? "No hay proyectos en fase de planificación" 
                        : statusFilter === "ejecucion" 
                        ? "No hay proyectos en ejecución actualmente" 
                        : statusFilter === "finalizado" 
                        ? "No hay proyectos finalizados"
                        : "Crea un nuevo proyecto usando el botón 'Nuevo Proyecto'"}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </DashboardSection>
        </div>
        
        <Footer />
      </main>
    </div>
  );
}