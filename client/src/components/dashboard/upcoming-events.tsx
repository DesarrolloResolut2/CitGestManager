import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Event } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarIcon, UsersIcon, ExternalLinkIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export function UpcomingEvents() {
  const { data: events, isLoading } = useQuery<Event[]>({
    queryKey: ["/api/events", { upcoming: true }],
  });

  // Función para formatear fechas
  const formatDate = (date: Date) => {
    return format(new Date(date), "d MMMM, yyyy", { locale: es });
  };

  return (
    <Card className="card-shadow">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg font-heading">Próximos Eventos</CardTitle>
          <Link href="/eventos">
            <a className="text-primary text-sm hover:underline">Ver todos</a>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          // Skeleton loader para eventos
          [...Array(3)].map((_, index) => (
            <div key={index} className="border-l-4 border-primary p-3">
              <div className="flex items-center mb-1">
                <Skeleton className="h-4 w-28 mr-2" />
              </div>
              <Skeleton className="h-6 w-60 mb-2" />
              <Skeleton className="h-4 w-40 mb-3" />
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
          ))
        ) : (
          events?.slice(0, 3).map((event, index) => {
            // Determinar el color de borde según el índice
            const borderColors = ["border-primary", "border-secondary", "border-accent"];
            const textColors = ["text-primary-dark", "text-secondary-dark", "text-accent-dark"];
            
            const borderColor = borderColors[index % borderColors.length];
            const textColor = textColors[index % textColors.length];
            
            return (
              <div 
                key={event.id} 
                className={`border-l-4 ${borderColor} p-3 hover:bg-neutral-50 transition-colors`}
              >
                <div className={`flex items-center text-sm ${textColor} font-medium mb-1`}>
                  <CalendarIcon className="h-4 w-4 mr-1" />
                  <span>{formatDate(event.eventDate)}</span>
                </div>
                <h4 className="font-medium mb-1">{event.title}</h4>
                <p className="text-sm text-neutral-600 mb-2">{event.location}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center text-sm text-neutral-500">
                    <UsersIcon className="h-4 w-4 mr-1" />
                    <span>24 inscritos</span>
                  </div>
                  <Link href={`/eventos/${event.id}`}>
                    <a className="text-primary text-sm hover:underline flex items-center">
                      Detalles
                      <ExternalLinkIcon className="h-3 w-3 ml-1" />
                    </a>
                  </Link>
                </div>
              </div>
            );
          }) || (
            // Datos de ejemplo cuando no hay eventos
            [
              { 
                id: 1, 
                title: "Foro de Innovación Rural", 
                date: "12 Octubre, 2023", 
                location: "Centro Cultural, Municipio Las Flores", 
                participants: 24,
                color: "border-primary",
                textColor: "text-primary-dark"
              },
              { 
                id: 2, 
                title: "Taller de Digitalización para Artesanos", 
                date: "18 Octubre, 2023", 
                location: "Telecentro Municipal, San Miguel", 
                participants: 12,
                color: "border-secondary",
                textColor: "text-secondary-dark"
              },
              { 
                id: 3, 
                title: "Seminario: Fondos Europeos para la Innovación Territorial", 
                date: "25 Octubre, 2023", 
                location: "Virtual (Zoom)", 
                participants: 47,
                color: "border-accent",
                textColor: "text-accent-dark"
              }
            ].map((event) => (
              <div 
                key={event.id} 
                className={`border-l-4 ${event.color} p-3 hover:bg-neutral-50 transition-colors`}
              >
                <div className={`flex items-center text-sm ${event.textColor} font-medium mb-1`}>
                  <CalendarIcon className="h-4 w-4 mr-1" />
                  <span>{event.date}</span>
                </div>
                <h4 className="font-medium mb-1">{event.title}</h4>
                <p className="text-sm text-neutral-600 mb-2">{event.location}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center text-sm text-neutral-500">
                    <UsersIcon className="h-4 w-4 mr-1" />
                    <span>{event.participants} inscritos</span>
                  </div>
                  <Link href={`/eventos/${event.id}`}>
                    <a className="text-primary text-sm hover:underline flex items-center">
                      Detalles
                      <ExternalLinkIcon className="h-3 w-3 ml-1" />
                    </a>
                  </Link>
                </div>
              </div>
            ))
          )
        )}
      </CardContent>
    </Card>
  );
}
