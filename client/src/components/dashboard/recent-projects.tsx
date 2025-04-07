import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Project } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { 
  ClipboardCheckIcon, 
  ArrowRightIcon, 
  SearchIcon, 
  UserIcon,
  ActivityIcon,
  MoreHorizontalIcon,
  AlertCircleIcon
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format, formatDistance } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";

// Mapa de estados de proyecto a colores y estilos
const STATUS_MAP: Record<string, { color: string, bgColor: string, icon: JSX.Element }> = {
  "Activo": { 
    color: "text-emerald-600", 
    bgColor: "bg-emerald-50", 
    icon: <ActivityIcon className="h-3 w-3" />
  },
  "Pendiente": { 
    color: "text-amber-600", 
    bgColor: "bg-amber-50", 
    icon: <AlertCircleIcon className="h-3 w-3" />
  },
  "Planificación": { 
    color: "text-blue-600", 
    bgColor: "bg-blue-50", 
    icon: <ClipboardCheckIcon className="h-3 w-3" />
  },
  "Retrasado": { 
    color: "text-red-600", 
    bgColor: "bg-red-50", 
    icon: <AlertCircleIcon className="h-3 w-3" />
  },
  "Completado": { 
    color: "text-green-600", 
    bgColor: "bg-green-50", 
    icon: <ClipboardCheckIcon className="h-3 w-3" />
  },
};

// Componente personalizado para el estado del proyecto
const ProjectStatus = ({ status }: { status: string }) => {
  const statusStyle = STATUS_MAP[status] || {
    color: "text-slate-600",
    bgColor: "bg-slate-50",
    icon: <ActivityIcon className="h-3 w-3" />
  };

  return (
    <div className={cn(
      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
      statusStyle.bgColor, statusStyle.color
    )}>
      {statusStyle.icon}
      <span className="ml-1">{status}</span>
    </div>
  );
};

const ProjectRowSkeleton = () => (
  <tr>
    <td className="px-6 py-4">
      <div className="flex items-center">
        <Skeleton className="h-8 w-8 rounded-md mr-3" />
        <div className="space-y-1">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
    </td>
    <td className="px-6 py-4">
      <div className="flex items-center">
        <Skeleton className="h-7 w-7 rounded-full mr-2" />
        <Skeleton className="h-4 w-24" />
      </div>
    </td>
    <td className="px-6 py-4">
      <Skeleton className="h-5 w-20 rounded-full" />
    </td>
    <td className="px-6 py-4">
      <Skeleton className="h-4 w-20" />
    </td>
    <td className="px-6 py-4">
      <Skeleton className="h-8 w-8 rounded-full ml-auto" />
    </td>
  </tr>
);

export function RecentProjects() {
  const { data: projects, isLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });
  const [_, navigate] = useLocation();

  // Función para calcular tiempo relativo desde la última actualización
  const getTimeAgo = (date: Date) => {
    return formatDistance(new Date(date), new Date(), {
      addSuffix: true,
      locale: es
    });
  };

  // Función para obtener iniciales del responsable
  const getInitials = (name: string) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  // Función para manejar la navegación a proyectos
  const navigateToProjects = () => {
    navigate("/proyectos");
  };

  // Función para generar un color aleatorio basado en un string (nombre)
  const getAvatarColor = (name: string) => {
    const colors = [
      "bg-blue-500", "bg-purple-500", "bg-green-500", "bg-amber-500", 
      "bg-rose-500", "bg-cyan-500", "bg-indigo-500", "bg-emerald-500"
    ];
    
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    return colors[Math.abs(hash) % colors.length];
  };

  type StatusType = "Activo" | "Pendiente" | "Planificación" | "Retrasado" | "Completado";
  
  const statusColors: Record<StatusType, string> = {
    "Activo": "bg-gradient-to-r from-emerald-500 to-green-500",
    "Pendiente": "bg-gradient-to-r from-amber-500 to-orange-500",
    "Planificación": "bg-gradient-to-r from-blue-500 to-indigo-500",
    "Retrasado": "bg-gradient-to-r from-red-500 to-rose-500",
    "Completado": "bg-gradient-to-r from-teal-500 to-emerald-500",
  };

  return (
    <div className="bg-white rounded-xl overflow-hidden shadow-lg">
      {/* Cabecera con gradiente */}
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-white">Proyectos Destacados</h2>
            <p className="text-blue-100 text-sm mt-1">Visualiza y gestiona los proyectos activos</p>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-blue-300" />
              <input 
                type="search" 
                placeholder="Buscar proyecto" 
                className="pl-10 py-2 h-10 w-48 text-sm rounded-full border-0 bg-white/20 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-white/30" 
              />
            </div>
            <Button 
              onClick={navigateToProjects}
              className="rounded-full bg-white/20 text-white hover:bg-white/30 border-0"
              size="sm"
            >
              Añadir
            </Button>
          </div>
        </div>
      </div>
      
      {/* Contenido principal */}
      <div className="p-0">
        {isLoading ? (
          <div className="p-6 space-y-6">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="bg-gray-50 rounded-xl p-4 animate-pulse">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <Skeleton className="h-12 w-12 rounded-xl" />
                    <div>
                      <Skeleton className="h-5 w-40 mb-2" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                  <Skeleton className="h-8 w-20 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {projects?.length ? (
              <div className="divide-y divide-gray-100">
                {projects.slice(0, 4).map((project) => {
                  const responsableName = project.responsibleId 
                    ? `Usuario ${project.responsibleId}` 
                    : "Sin asignar";
                  
                  // Determinar el color basado en el estado
                  const statusColor = statusColors[project.status as keyof typeof statusColors] || "bg-gradient-to-r from-gray-400 to-gray-500";
                  
                  return (
                    <div 
                      key={project.id}
                      className="p-5 hover:bg-gray-50 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                      onClick={() => navigate(`/proyectos/${project.id}`)}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0">
                          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 border border-blue-200 flex items-center justify-center">
                            <ClipboardCheckIcon className="h-6 w-6 text-indigo-600" />
                          </div>
                        </div>
                        
                        <div>
                          <h3 className="font-semibold text-gray-800">{project.name}</h3>
                          <div className="flex items-center mt-1 text-xs text-gray-500 space-x-3">
                            <span>ID: {project.id}</span>
                            <span>•</span>
                            <span>{getTimeAgo(project.updatedAt)}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-6">
                        <div className="flex items-center space-x-2">
                          <Avatar className={cn("h-8 w-8", getAvatarColor(responsableName))}>
                            <AvatarFallback className="text-xs text-white">
                              {getInitials(responsableName)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm text-gray-600 hidden md:inline">{responsableName}</span>
                        </div>
                        
                        <div className={cn(
                          "px-4 py-1.5 rounded-full text-xs font-medium text-white shadow-sm",
                          statusColor
                        )}>
                          {project.status}
                        </div>
                        
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-full hover:bg-gray-100">
                              <MoreHorizontalIcon className="h-4 w-4 text-gray-500" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48 rounded-xl border-gray-200 p-2">
                            <DropdownMenuItem 
                              className="cursor-pointer rounded-lg hover:bg-gray-100 py-2"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/proyectos/${project.id}`);
                              }}
                            >
                              Ver detalles
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="cursor-pointer rounded-lg hover:bg-gray-100 py-2"
                              onClick={(e) => e.stopPropagation()}
                            >
                              Editar proyecto
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-16 px-6 text-center">
                <div className="h-20 w-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ClipboardCheckIcon className="h-10 w-10 text-blue-500" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No hay proyectos recientes</h3>
                <p className="text-gray-500 max-w-md mx-auto mb-6">
                  No se ha encontrado ningún proyecto en el sistema. Puedes crear nuevos proyectos
                  desde la sección de proyectos.
                </p>
                <Button
                  className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700"
                  onClick={navigateToProjects}
                >
                  Crear nuevo proyecto
                </Button>
              </div>
            )}
          </>
        )}
      </div>
      
      {/* Pie con acción */}
      <div className="bg-gradient-to-r from-gray-50 to-blue-50 p-4 flex justify-between items-center border-t border-gray-100">
        <p className="text-sm text-gray-500">
          {projects?.length ? `Mostrando ${Math.min(projects.length, 4)} de ${projects.length} proyectos` : 'No hay proyectos'}
        </p>
        
        <Button 
          variant="outline" 
          className="border-blue-200 text-blue-600 hover:bg-blue-50 transition-colors gap-1.5 rounded-full px-4"
          onClick={navigateToProjects}
        >
          <span>Ver todos</span>
          <ArrowRightIcon className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
