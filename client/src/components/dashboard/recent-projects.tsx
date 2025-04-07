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

  return (
    <Card className="shadow-sm border-slate-200 hover:shadow transition-shadow duration-300">
      <CardHeader className="border-b border-slate-100 bg-slate-50 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <ClipboardCheckIcon className="text-primary h-5 w-5" />
            <CardTitle className="text-lg font-bold text-slate-800">Proyectos Recientes</CardTitle>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="relative">
              <SearchIcon className="absolute left-2.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input 
                type="search" 
                placeholder="Buscar proyecto" 
                className="pl-8 py-1.5 h-9 w-40 text-sm rounded-md border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary/20 focus:outline-none bg-white" 
              />
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Proyecto</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Responsable</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Estado</th>
                <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Actualizado</th>
                <th className="text-right text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                // Skeleton loader para proyectos
                [...Array(4)].map((_, index) => (
                  <ProjectRowSkeleton key={index} />
                ))
              ) : (
                projects?.slice(0, 4).map((project) => {
                  // Generar nombre del responsable a partir del ID para mostrar
                  // (En una aplicación real, esto vendría de una relación)
                  const responsableName = project.responsibleId 
                    ? `Usuario ${project.responsibleId}` 
                    : "Sin asignar";
                  
                  return (
                    <tr 
                      key={project.id} 
                      className="hover:bg-slate-50 cursor-pointer transition-colors"
                      onClick={() => navigate(`/proyectos/${project.id}`)}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="h-8 w-8 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 mr-3">
                            <ClipboardCheckIcon className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="font-medium text-slate-800">{project.name}</div>
                            <div className="text-xs text-slate-500 mt-0.5">ID: {project.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <Avatar className={cn("h-7 w-7 mr-2", getAvatarColor(responsableName))}>
                            <AvatarFallback className="text-xs text-white">
                              {getInitials(responsableName)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm text-slate-700">{responsableName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <ProjectStatus status={project.status} />
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-slate-500">{getTimeAgo(project.updatedAt)}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-full">
                              <MoreHorizontalIcon className="h-4 w-4 text-slate-500" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-40">
                            <DropdownMenuItem 
                              className="text-xs cursor-pointer"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/proyectos/${project.id}`);
                              }}
                            >
                              Ver detalles
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-xs cursor-pointer"
                              onClick={(e) => e.stopPropagation()}
                            >
                              Editar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  );
                }) || (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center">
                      <div className="max-w-md mx-auto">
                        <ClipboardCheckIcon className="h-12 w-12 mx-auto text-slate-300 mb-3" />
                        <h3 className="text-lg font-medium text-slate-700 mb-1">No hay proyectos recientes</h3>
                        <p className="text-sm text-slate-500 mb-4">
                          No se ha encontrado ningún proyecto en el sistema. Puedes crear nuevos proyectos
                          desde la sección de proyectos.
                        </p>
                        <Button
                          variant="outline"
                          className="mx-auto"
                          onClick={navigateToProjects}
                        >
                          Ir a proyectos
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
      
      <CardFooter className="py-3 px-6 border-t border-slate-100 bg-slate-50 flex justify-between items-center">
        <p className="text-xs text-slate-500">
          Mostrando {projects?.length || 0} de {projects?.length || 0} proyectos
        </p>
        
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-primary hover:text-primary hover:bg-primary/5 gap-1"
          onClick={navigateToProjects}
        >
          Ver todos los proyectos
          <ArrowRightIcon className="h-3.5 w-3.5" />
        </Button>
      </CardFooter>
    </Card>
  );
}
