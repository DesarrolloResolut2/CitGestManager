import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Event } from "@shared/schema";
import { 
  CalendarIcon, 
  UsersIcon, 
  ArrowRightIcon, 
  MapPinIcon, 
  ClockIcon,
  CalendarDaysIcon,
  TicketIcon,
  PlusIcon
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { format, formatDistance, isSameDay, addDays } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";

// Componente para un evento en esqueleto durante la carga
const EventSkeleton = () => (
  <div className="bg-gray-50 rounded-xl p-4 animate-pulse">
    <div className="flex gap-4">
      <Skeleton className="h-16 w-16 rounded-xl flex-shrink-0" />
      <div className="flex-1">
        <Skeleton className="h-5 w-40 mb-3" />
        <div className="space-y-2">
          <div className="flex items-center">
            <Skeleton className="h-4 w-4 mr-2 rounded-full" />
            <Skeleton className="h-3 w-32" />
          </div>
          <div className="flex items-center">
            <Skeleton className="h-4 w-4 mr-2 rounded-full" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      </div>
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
    if (isSameDay(addDays(now, 1), new Date(date))) {
      return "Mañana";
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
  
  // Función para obtener un color basado en el día del mes
  const getEventColor = (date: Date) => {
    const day = new Date(date).getDate();
    const colors = [
      "from-pink-500 to-rose-500",
      "from-orange-500 to-amber-500",
      "from-blue-500 to-indigo-500",
      "from-emerald-500 to-teal-500",
      "from-purple-500 to-violet-500"
    ];
    
    return colors[day % colors.length];
  };
  
  // Función para obtener el día y mes en formato corto
  const getShortDate = (date: Date) => {
    return format(new Date(date), "d MMM", { locale: es });
  };

  return (
    <div className="bg-white rounded-xl overflow-hidden shadow-lg">
      {/* Cabecera con gradiente */}
      <div className="bg-gradient-to-r from-rose-500 to-orange-600 p-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-white">Agenda de Acciones CIT</h2>
            <p className="text-rose-100 text-sm mt-1">Próximas actividades y encuentros</p>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button 
              onClick={navigateToEvents}
              className="rounded-full bg-white/20 text-white hover:bg-white/30 border-0 gap-1.5"
              size="sm"
            >
              <PlusIcon className="h-4 w-4" />
              <span>Crear</span>
            </Button>
          </div>
        </div>
      </div>
      
      {/* Contenido principal */}
      <div className="p-4">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(2)].map((_, index) => (
              <EventSkeleton key={index} />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {events?.slice(0, 2).map((event) => {
              // Obtener color de gradiente basado en la fecha del evento
              const gradientColor = getEventColor(event.eventDate);
              
              return (
                <div
                  key={event.id}
                  className="group cursor-pointer"
                  onClick={() => navigate(`/eventos/${event.id}`)}
                >
                  <div className="flex gap-4">
                    {/* Fecha del evento con gradiente */}
                    <div className="flex-shrink-0">
                      <div className={cn(
                        "h-16 w-16 rounded-xl flex flex-col items-center justify-center text-white bg-gradient-to-br shadow-md",
                        gradientColor
                      )}>
                        <span className="text-2xl font-bold">{format(new Date(event.eventDate), "d")}</span>
                        <span className="text-xs font-medium">{format(new Date(event.eventDate), "MMM", { locale: es })}</span>
                      </div>
                    </div>
                    
                    {/* Detalles del evento */}
                    <div className="flex-1">
                      <div className="flex items-center mb-1">
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-rose-100 text-rose-600">
                          {getRelativeTime(event.eventDate)}
                        </span>
                      </div>
                      
                      <h3 className="font-semibold text-gray-800 mb-2 group-hover:text-rose-600 transition-colors">
                        {event.title}
                      </h3>
                      
                      <div className="space-y-1">
                        <div className="flex items-center text-sm text-gray-600">
                          <ClockIcon className="h-4 w-4 mr-2 text-gray-400" />
                          <span>{formatTime(event.eventDate)}</span>
                        </div>
                        
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPinIcon className="h-4 w-4 mr-2 text-gray-400" />
                          <span className="truncate">{event.location || "Ubicación por confirmar"}</span>
                        </div>
                        
                        <div className="flex items-center mt-2 justify-between">
                          <div className="flex items-center text-sm text-gray-500">
                            <UsersIcon className="h-4 w-4 mr-1 text-gray-400" />
                            <span>24 asistentes</span>
                          </div>
                          
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 -mr-2 h-8"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/eventos/${event.id}`);
                            }}
                          >
                            <span className="sr-only">Ver evento</span>
                            <ArrowRightIcon className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 border-b border-dashed border-gray-200"></div>
                </div>
              );
            }) || (
              <div className="py-12 text-center">
                <div className="h-20 w-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CalendarDaysIcon className="h-10 w-10 text-rose-500" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No hay acciones CIT próximas</h3>
                <p className="text-gray-500 max-w-md mx-auto mb-6">
                  No hay acciones CIT programadas para los próximos días. ¿Por qué no creas una nueva?
                </p>
                <Button
                  className="bg-gradient-to-r from-rose-500 to-orange-600 text-white hover:from-rose-600 hover:to-orange-700 gap-2"
                  onClick={() => navigate("/eventos/nuevo")}
                >
                  <TicketIcon className="h-4 w-4" />
                  Crear nueva acción CIT
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Pie con acción */}
      <div className="bg-gradient-to-r from-gray-50 to-rose-50 p-4 flex justify-between items-center border-t border-gray-100">
        <div className="flex items-center text-sm text-gray-500">
          <CalendarIcon className="h-4 w-4 mr-2 text-rose-500" />
          <span>{events?.length ? `${events.length} acciones CIT programadas` : 'No hay acciones CIT'}</span>
        </div>
        
        <Button 
          variant="outline" 
          className="border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors gap-1.5 rounded-full px-4"
          onClick={navigateToEvents}
        >
          <span>Ver calendario</span>
          <ArrowRightIcon className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
