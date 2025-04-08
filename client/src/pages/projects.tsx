import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Project } from "@shared/schema";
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
  BuildingIcon
} from "lucide-react";

export default function Projects() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Consulta para obtener proyectos
  const { data: projects, isLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  // Consulta para obtener proyectos ejemplares
  const { data: exemplaryProjects } = useQuery<Project[]>({
    queryKey: ["/api/projects/exemplary"],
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

  // Proyectos activos
  const activeProjects = projects?.filter(project => project.status === "active") || [];
  // Proyectos completados
  const completedProjects = projects?.filter(project => project.status === "completed") || [];

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col overflow-y-auto bg-background">
        <Header onToggleSidebar={toggleSidebar} />
        
        <div className="p-4 md:p-6 space-y-6 flex-1">
          <div className="flex justify-end mb-6">
            <Button>
              <PlusIcon className="h-4 w-4 mr-2" />
              Nuevo Proyecto
            </Button>
          </div>
          
          {/* Experiencias ejemplares */}
          {exemplaryProjects && exemplaryProjects.length > 0 && (
            <div className="mb-8">
              <h2 className="text-lg font-medium mb-4 flex items-center">
                <StarIcon className="h-5 w-5 text-primary mr-2" />
                Experiencias Ejemplares
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {exemplaryProjects.map(project => (
                  <Card key={project.id} className="overflow-hidden border-t-4 border-t-primary shadow-md hover:shadow-lg transition-shadow">
                    <div className="h-32 bg-gradient-to-r from-amber-50 to-orange-50 flex items-center justify-center">
                      <div className="rounded-full p-4 bg-amber-100">
                        <StarIcon className="h-10 w-10 text-amber-600" />
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-medium text-lg truncate">{project.name}</h3>
                      <p className="text-sm text-gray-600 line-clamp-2 mt-2 mb-4">
                        {project.description}
                      </p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {project.status === "active" && (
                          <Badge className="bg-emerald-100 text-emerald-700 border-0 font-medium">En progreso</Badge>
                        )}
                        {project.isExemplary && (
                          <Badge className="bg-amber-100 text-amber-700 border-0 font-medium">Proyecto Ejemplar</Badge>
                        )}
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
            <Button variant="outline" className="shrink-0">
              <FilterIcon className="h-4 w-4 mr-2" />
              Filtros
            </Button>
          </div>
          
          {/* Lista de proyectos - Filtros principales */}
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="all">Todos los Proyectos</TabsTrigger>
              <TabsTrigger value="active">Activos</TabsTrigger>
              <TabsTrigger value="completed">Completados</TabsTrigger>
            </TabsList>
            
            {/* Filtros por CIT */}
            {Array.isArray(citCenters) && citCenters.length > 0 && (
              <div className="mb-6 mt-4">
                <h3 className="text-sm font-medium text-neutral-500 mb-3">Filtrar por Centro CIT</h3>
                <div className="flex flex-wrap gap-2">
                  {citCenters.map((center: any) => (
                    <Button 
                      key={center.id}
                      variant="outline" 
                      size="sm"
                      className="rounded-full hover:bg-primary/5 hover:text-primary hover:border-primary/20"
                      onClick={() => setSearchTerm(center.name)}
                    >
                      <BuildingIcon className="h-3.5 w-3.5 mr-1.5" />
                      {center.name}
                    </Button>
                  ))}
                </div>
              </div>
            )}
            
            <TabsContent value="all">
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
                  // Mostrar resultados de búsqueda
                  filteredProjects.length > 0 ? (
                    <>
                      <div className="text-sm text-neutral-500 mb-2">
                        Mostrando {filteredProjects.length} resultado{filteredProjects.length !== 1 ? 's' : ''} para "{searchTerm}"
                      </div>
                      {filteredProjects.map(project => (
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
                ) : projects && projects.length > 0 ? (
                  // Mostrar todos los proyectos
                  projects.map(project => (
                    <ProjectCard key={project.id} project={project} />
                  ))
                ) : (
                  // Mensaje cuando no hay proyectos
                  <div className="text-center py-12">
                    <FileBarChartIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-neutral-800 mb-1">No hay proyectos registrados</h3>
                    <p className="text-neutral-500">Crea un nuevo proyecto usando el botón "Nuevo Proyecto"</p>
                  </div>
                )}
              </div>
            </TabsContent>
            
            <TabsContent value="active">
              <div className="space-y-4">
                {isLoading ? (
                  // Mostrar skeletons durante la carga
                  [...Array(2)].map((_, index) => (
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
                ) : activeProjects.length > 0 ? (
                  // Mostrar proyectos activos
                  activeProjects.map(project => (
                    <ProjectCard key={project.id} project={project} />
                  ))
                ) : (
                  // Mensaje cuando no hay proyectos activos
                  <div className="text-center py-12">
                    <ClockIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-neutral-800 mb-1">No hay proyectos activos</h3>
                    <p className="text-neutral-500">Los proyectos en curso aparecerán aquí</p>
                  </div>
                )}
              </div>
            </TabsContent>
            
            <TabsContent value="completed">
              <div className="space-y-4">
                {isLoading ? (
                  // Mostrar skeletons durante la carga
                  [...Array(2)].map((_, index) => (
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
                ) : completedProjects.length > 0 ? (
                  // Mostrar proyectos completados
                  completedProjects.map(project => (
                    <ProjectCard key={project.id} project={project} />
                  ))
                ) : (
                  // Mensaje cuando no hay proyectos completados
                  <div className="text-center py-12">
                    <FileBarChartIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-neutral-800 mb-1">No hay proyectos completados</h3>
                    <p className="text-neutral-500">Los proyectos finalizados aparecerán aquí</p>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
        
        <Footer />
      </main>
    </div>
  );
}

// Componente para mostrar una tarjeta de proyecto
const ProjectCard = ({ project }: { project: Project }) => {
  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // Determinar color del fondo basado en el estado del proyecto
  const getBgColor = () => {
    switch (project.status) {
      case 'active':
        return 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100';
      case 'completed':
        return 'bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-100';
      case 'pending':
        return 'bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-100';
      default:
        return 'bg-gradient-to-r from-gray-50 to-slate-50 border-gray-100';
    }
  };

  return (
    <Card className={`shadow-md hover:shadow-lg transition-shadow border ${getBgColor()}`}>
      <CardContent className="p-5">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="font-medium text-lg line-clamp-1 text-gray-800">{project.name}</h3>
            <div className="flex items-center text-sm text-gray-500 mt-1">
              <CalendarIcon className="h-3.5 w-3.5 mr-1.5" />
              {formatDate(project.startDate)}
              {project.endDate && <> - {formatDate(project.endDate)}</>}
            </div>
          </div>
          <div>
            {project.status === 'active' && (
              <Badge className="bg-blue-100 text-blue-700 border-0 font-medium">En progreso</Badge>
            )}
            {project.status === 'completed' && (
              <Badge className="bg-emerald-100 text-emerald-700 border-0 font-medium">Completado</Badge>
            )}
            {project.status === 'pending' && (
              <Badge className="bg-amber-100 text-amber-700 border-0 font-medium">Pendiente</Badge>
            )}
          </div>
        </div>
        
        <p className="text-sm text-gray-600 line-clamp-2 mb-4">
          {project.description}
        </p>
        
        <div className="flex flex-wrap gap-2 mb-4">
          {project.isExemplary && (
            <Badge className="bg-amber-100 text-amber-700 border-0">
              <StarIcon className="h-3.5 w-3.5 mr-1.5" />
              Proyecto Ejemplar
            </Badge>
          )}
          
          {project.municipalityId && (
            <Badge className="bg-purple-100 text-purple-700 border-0">
              <MapPinIcon className="h-3.5 w-3.5 mr-1.5" />
              {project.municipalityId}
            </Badge>
          )}
        </div>
        
        <div className="flex justify-between items-center">
          <div className="flex items-center text-xs text-gray-500">
            <UserIcon className="h-4 w-4 mr-1.5" />
            <span>Responsable: ID {project.responsibleId}</span>
          </div>
          
          <Button size="sm" className="gap-1 bg-white hover:bg-gray-50 text-gray-800 border border-gray-200">
            Ver detalles
            <ChevronRightIcon className="h-4 w-4" />
          </Button>
        </div>
        
        {project.indicators && typeof project.indicators === 'object' && Object.keys(project.indicators).length > 0 && (
          <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
            <BarChart2Icon className="h-4 w-4 text-blue-500" />
            <div className="text-xs text-gray-600">
              <p>Indicadores: {Object.keys(project.indicators).length}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
