import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Project } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { Skeleton } from "@/components/ui/skeleton";

export function RecentProjects() {
  const { data: projects, isLoading } = useQuery<Project[]>({
    queryKey: ["/api/projects"],
  });

  // Función para calcular tiempo relativo desde la última actualización
  const getTimeAgo = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days > 0) return `Hace ${days} día${days > 1 ? 's' : ''}`;
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours > 0) return `Hace ${hours} hora${hours > 1 ? 's' : ''}`;
    
    const minutes = Math.floor(diff / (1000 * 60));
    if (minutes > 0) return `Hace ${minutes} minuto${minutes > 1 ? 's' : ''}`;
    
    return "Hace un momento";
  };

  return (
    <Card className="card-shadow">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg font-heading">Proyectos Recientes</CardTitle>
          <Link href="/proyectos">
            <a className="text-primary text-sm hover:underline">Ver todos</a>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="text-left text-sm text-neutral-500 border-b">
                <th className="px-4 pb-3 font-medium">Nombre</th>
                <th className="px-4 pb-3 font-medium">Responsable</th>
                <th className="px-4 pb-3 font-medium">Estado</th>
                <th className="px-4 pb-3 font-medium">Actualizado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {isLoading ? (
                // Skeleton loader para proyectos
                [...Array(4)].map((_, index) => (
                  <tr key={index}>
                    <td className="px-4 py-3">
                      <Skeleton className="h-6 w-40" />
                    </td>
                    <td className="px-4 py-3">
                      <Skeleton className="h-6 w-24" />
                    </td>
                    <td className="px-4 py-3">
                      <Skeleton className="h-6 w-20 rounded-full" />
                    </td>
                    <td className="px-4 py-3">
                      <Skeleton className="h-6 w-28" />
                    </td>
                  </tr>
                ))
              ) : (
                projects?.slice(0, 4).map((project) => (
                  <tr key={project.id} className="hover:bg-neutral-50">
                    <td className="px-4 py-3">
                      <div className="font-medium">{project.name}</div>
                    </td>
                    <td className="px-4 py-3">{project.responsibleId}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={project.status} />
                    </td>
                    <td className="px-4 py-3 text-sm text-neutral-500">{getTimeAgo(project.updatedAt)}</td>
                  </tr>
                )) || (
                  // Datos de ejemplo cuando no hay proyectos
                  [
                    { 
                      id: 1, 
                      name: "Centro Digital Comunitario", 
                      responsable: "María López", 
                      status: "Activo", 
                      updatedAt: "Hace 2 días" 
                    },
                    { 
                      id: 2, 
                      name: "Red de Artesanos Local", 
                      responsable: "Juan Martínez", 
                      status: "Pendiente", 
                      updatedAt: "Hace 1 semana" 
                    },
                    { 
                      id: 3, 
                      name: "Formación Agrícola Digital", 
                      responsable: "Elena Ramírez", 
                      status: "Planificación", 
                      updatedAt: "Hace 3 días" 
                    },
                    { 
                      id: 4, 
                      name: "Mercado Sostenible", 
                      responsable: "Carlos Sánchez", 
                      status: "Retrasado", 
                      updatedAt: "Hace 5 días" 
                    }
                  ].map((project) => (
                    <tr key={project.id} className="hover:bg-neutral-50">
                      <td className="px-4 py-3">
                        <div className="font-medium">{project.name}</div>
                      </td>
                      <td className="px-4 py-3">{project.responsable}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={project.status} />
                      </td>
                      <td className="px-4 py-3 text-sm text-neutral-500">{project.updatedAt}</td>
                    </tr>
                  ))
                )
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
