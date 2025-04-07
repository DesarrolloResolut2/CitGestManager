import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Event } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { 
  CalendarIcon, 
  UsersIcon, 
  ArrowRightIcon, 
  MapPinIcon, 
  ClockIcon,
  CalendarDaysIcon,
  ExternalLinkIcon
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format, formatDistance, isSameDay } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";

// Colores para los eventos
const EVENT_COLORS = [
  { bg: "bg-blue-50", border: "border-blue-300", text: "text-blue-700", icon: "text-blue-500", dot: "bg-blue-500" },
  { bg: "bg-purple-50", border: "border-purple-300", text: "text-purple-700", icon: "text-purple-500", dot: "bg-purple-500" },
  { bg: "bg-amber-50", border: "border-amber-300", text: "text-amber-700", icon: "text-amber-500", dot: "bg-amber-500" },
  { bg: "bg-emerald-50", border: "border-emerald-300", text: "text-emerald-700", icon: "text-emerald-500", dot: "bg-emerald-500" },
];

// Componente para un evento en esqueleto durante la carga
const EventSkeleton = () => (
  <div className="rounded-lg overflow-hidden border border-slate-200 shadow-sm">
    <div className="bg-slate-50 p-3 border-b border-slate-200">
      <div className="flex justify-between items-center">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-5 w-5 rounded-full" />
      </div>
    </div>
    <div className="p-4">
      <Skeleton className="h-6 w-3/4 mb-3" />
      <div className="space-y-2">
        <div className="flex items-center">
          <Skeleton className="h-4 w-4 mr-2 rounded-full" />
          <Skeleton className="h-3.5 w-40" />
        </div>
        <div className="flex items-center">
          <Skeleton className="h-4 w-4 mr-2 rounded-full" />
          <Skeleton className="h-3.5 w-32" />
        </div>
      </div>
    </div>
    <div className="bg-slate-50 p-3 border-t border-slate-200 flex justify-between items-center">
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-8 w-20 rounded-md" />
    </div>
  </div>
);

export function UpcomingEvents() {
  const { data: events, isLoading } = useQuery<Event[]>({
    queryKey: ["/api/events", { upcoming: true }],
  });
  const [_, navigate] = useLocation();

  // Función para formatear fechas
  const formatDate = (date: Date) => {
    return format(new Date(date), "d MMMM, yyyy", { locale: es });
  };

  // Función para formatear tiempo relativo
  const getRelativeTime = (date: Date) => {
    const now = new Date();
    if (isSameDay(now, new Date(date))) {
      return "Hoy";
    }
    return formatDistance(new Date(date), now, { addSuffix: true, locale: es });
  };

  // Función para formatear hora
  const formatTime = (date: Date) => {
    return format(new Date(date), "HH:mm", { locale: es });
  };

  // Función para navegar a eventos
  const navigateToEvents = () => {
    navigate("/eventos");
  };

  return (
    <Card className="border-slate-200 shadow-sm hover:shadow transition-shadow duration-300">
      <CardHeader className="border-b border-slate-100 bg-slate-50 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <CalendarDaysIcon className="text-primary h-5 w-5" />
            <CardTitle className="text-lg font-bold text-slate-800">Próximos Eventos</CardTitle>
          </div>
          <Badge variant="outline" className="text-xs bg-primary/5 hover:bg-primary/10 text-primary border-primary/20">
            {isLoading ? "Cargando..." : `${events?.length || 0} eventos`}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="p-4 space-y-4">
        {isLoading ? (
          // Skeleton loader para eventos
          <div className="space-y-4">
            {[...Array(3)].map((_, index) => (
              <EventSkeleton key={index} />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {events?.slice(0, 3).map((event, index) => {
              // Obtener colores según el índice
              const colorScheme = EVENT_COLORS[index % EVENT_COLORS.length];
              
              return (
                <div 
                  key={event.id} 
                  className={cn(
                    "rounded-lg overflow-hidden border shadow-sm transition-all duration-200 hover:shadow group",
                    colorScheme.border
                  )}
                >
                  {/* Cabecera del evento */}
                  <div className={cn("p-3 border-b flex justify-between items-center", colorScheme.bg)}>
                    <div className="flex items-center">
                      <span className={cn("h-2 w-2 rounded-full mr-2", colorScheme.dot)}></span>
                      <span className={cn("text-xs font-medium", colorScheme.text)}>
                        {getRelativeTime(event.eventDate)}
                      </span>
                    </div>
                    <CalendarIcon className={cn("h-4 w-4", colorScheme.icon)} />
                  </div>
                  
                  {/* Contenido del evento */}
                  <div className="p-4">
                    <h4 className="font-bold text-slate-800 mb-3 group-hover:text-primary transition-colors">
                      {event.title}
                    </h4>
                    <div className="space-y-2">
                      <div className="flex items-center text-sm text-slate-600">
                        <ClockIcon className="h-4 w-4 mr-2 text-slate-400" />
                        <span>{formatDate(event.eventDate)} • {formatTime(event.eventDate)}</span>
                      </div>
                      <div className="flex items-center text-sm text-slate-600">
                        <MapPinIcon className="h-4 w-4 mr-2 text-slate-400" />
                        <span>{event.location || "Ubicación no especificada"}</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Pie del evento */}
                  <div className="p-3 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
                    <div className="flex items-center text-xs text-slate-500">
                      <UsersIcon className="h-3.5 w-3.5 mr-1" />
                      <span>24 inscritos</span>
                    </div>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className={cn("text-xs gap-1", colorScheme.text, "hover:bg-slate-100")}
                      onClick={() => navigate(`/eventos/${event.id}`)}
                    >
                      Ver detalles
                      <ArrowRightIcon className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              );
            }) || (
              <div className="text-center py-8 px-4 bg-slate-50 rounded-lg border border-slate-200">
                <CalendarDaysIcon className="h-12 w-12 mx-auto text-slate-300 mb-3" />
                <h3 className="text-lg font-medium text-slate-700 mb-2">No hay eventos próximos</h3>
                <p className="text-sm text-slate-500 mb-4">
                  No hay eventos programados para los próximos días
                </p>
                <Button 
                  size="sm" 
                  variant="outline"
                  className="mx-auto"
                  onClick={() => navigate("/eventos")}
                >
                  Ver todos los eventos
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
      
      <CardFooter className="py-3 px-4 border-t border-slate-100 bg-slate-50 flex justify-end">
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-primary hover:text-primary hover:bg-primary/5 gap-1"
          onClick={navigateToEvents}
        >
          Ver calendario completo
          <ArrowRightIcon className="h-3.5 w-3.5" />
        </Button>
      </CardFooter>
    </Card>
  );
}
