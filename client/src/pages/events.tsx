import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Event } from "@shared/schema";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  CalendarIcon, 
  UsersIcon, 
  MapPinIcon, 
  ClockIcon, 
  PlusIcon,
  ExternalLinkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ArrowRightIcon
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import useEmblaCarousel from 'embla-carousel-react';
import { cn } from "@/lib/utils";
import { getEventTypeIcon } from "@/components/calendar/event-calendar";

// Importar componentes personalizados
import { EventCalendar } from "@/components/calendar/event-calendar";
import { CreateEventForm } from "@/components/calendar/create-event-form";

// Componente para mostrar un evento individual
type EventCardProps = {
  event: Event;
  isLoading?: boolean;
};

const EventCard = ({ event, isLoading = false }: EventCardProps) => {
  if (isLoading) {
    return (
      <Card className="card-shadow h-full">
        <CardContent className="p-4 flex flex-col h-full">
          <div className="flex items-center mb-3">
            <Skeleton className="h-10 w-10 rounded-full mr-3" />
            <div>
              <Skeleton className="h-5 w-40 mb-1" />
              <Skeleton className="h-3 w-28" />
            </div>
          </div>
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-3/4 mb-4" />
          <div className="flex flex-wrap gap-2 mb-4">
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-32 rounded-full" />
          </div>
          <div className="flex-grow"></div>
          <Skeleton className="h-9 w-full rounded" />
        </CardContent>
      </Card>
    );
  }

  // Formatear la fecha del evento
  const formattedDate = format(new Date(event.eventDate), "d MMMM, yyyy • HH:mm", { locale: es });
  
  // Truncar la descripción para controlar mejor la altura
  const truncateDescription = (text: string, maxLength: number = 100) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };
  
  return (
    <Card className="card-shadow h-full">
      <CardContent className="p-4 flex flex-col h-full">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center">
            <div className="bg-primary/10 p-2 rounded-full mr-3">
              <CalendarIcon className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-medium text-lg line-clamp-1">{event.title}</h3>
              <p className="text-sm text-neutral-500">{formattedDate}</p>
            </div>
          </div>
          <Badge variant={event.isVirtual ? "secondary" : "outline"}>
            {event.isVirtual ? "Virtual" : "Presencial"}
          </Badge>
        </div>
        
        <p className="text-neutral-600 mb-4 line-clamp-2">
          {truncateDescription(event.description)}
        </p>
        
        <div className="flex flex-col gap-2 mb-4">
          <div className="flex items-center text-sm text-neutral-600">
            <MapPinIcon className="h-4 w-4 mr-2 text-neutral-500 flex-shrink-0" />
            <span className="line-clamp-1">{event.location}</span>
          </div>
          
          {event.duration && (
            <div className="flex items-center text-sm text-neutral-600">
              <ClockIcon className="h-4 w-4 mr-2 text-neutral-500 flex-shrink-0" />
              {`${Math.floor(event.duration / 60)}h ${event.duration % 60}min`}
            </div>
          )}
          
          {event.capacity && (
            <div className="flex items-center text-sm text-neutral-600">
              <UsersIcon className="h-4 w-4 mr-2 text-neutral-500 flex-shrink-0" />
              {`Capacidad: ${event.capacity} personas`}
            </div>
          )}
        </div>
        
        <div className="flex-grow"></div>
        
        <Button className="w-full mt-auto">
          Inscribirse
          <ExternalLinkIcon className="h-4 w-4 ml-2" />
        </Button>
      </CardContent>
    </Card>
  );
};

// Componente de carrusel para eventos
function EventCarousel({ events, isLoading }: { events: Event[], isLoading: boolean }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ 
    loop: false,
    align: 'start',
    slidesToScroll: 1,
  });
  
  const scrollPrev = () => emblaApi && emblaApi.scrollPrev();
  const scrollNext = () => emblaApi && emblaApi.scrollNext();
  
  if (isLoading) {
    return (
      <div className="relative">
        <div className="flex overflow-hidden space-x-4 p-1">
          {[...Array(3)].map((_, index) => (
            <div key={index} className="min-w-[300px] flex-[0_0_300px] md:min-w-[350px] md:flex-[0_0_350px]">
              <EventCard event={{} as Event} isLoading={true} />
            </div>
          ))}
        </div>
      </div>
    );
  }
  
  if (events.length === 0) {
    return (
      <div className="text-center py-12">
        <CalendarIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-neutral-800 mb-1">No hay eventos próximos</h3>
        <p className="text-neutral-500">Crea un nuevo evento usando el botón "Crear Evento"</p>
      </div>
    );
  }
  
  return (
    <div className="relative">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex space-x-4 py-1">
          {events.map(event => (
            <div key={event.id} className="min-w-[300px] flex-[0_0_300px] md:min-w-[350px] md:flex-[0_0_350px]">
              <EventCard event={event} />
            </div>
          ))}
        </div>
      </div>
      
      {events.length > 1 && (
        <div className="flex justify-end mt-4 space-x-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="h-8 w-8 p-0 rounded-full" 
            onClick={scrollPrev}
          >
            <ChevronLeftIcon className="h-4 w-4" />
            <span className="sr-only">Anterior</span>
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="h-8 w-8 p-0 rounded-full" 
            onClick={scrollNext}
          >
            <ChevronRightIcon className="h-4 w-4" />
            <span className="sr-only">Siguiente</span>
          </Button>
        </div>
      )}
    </div>
  );
}

// Componente principal de Eventos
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

export default function Events() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);
  
  // Consulta para obtener eventos
  const { data: events, isLoading } = useQuery<Event[]>({
    queryKey: ["/api/events"],
  });
  
  const upcomingEvents = events?.filter(e => new Date(e.eventDate) > new Date()) || [];
  const pastEvents = events?.filter(e => new Date(e.eventDate) <= new Date()) || [];
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  const openCreateForm = () => {
    setIsCreateFormOpen(true);
  };
  
  const closeCreateForm = () => {
    setIsCreateFormOpen(false);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col overflow-y-auto">
        <Header onToggleSidebar={toggleSidebar} />
        
        <div className="max-w-screen-xl mx-auto w-full pt-8 pb-10 px-6">
          {/* Título y última actualización */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Calendario de Eventos
            </h1>
            <LastUpdate />
          </div>
          
          <div className="flex justify-end mb-6">
            <Button onClick={openCreateForm} className="bg-primary hover:bg-primary/90">
              <PlusIcon className="h-4 w-4 mr-2" />
              Crear Evento
            </Button>
          </div>
          
          {/* Formulario de creación de eventos */}
          <CreateEventForm 
            isOpen={isCreateFormOpen} 
            onClose={closeCreateForm} 
          />
          
          {/* Calendario interactivo de eventos en un diseño de tarjeta moderna */}
          <DashboardSection
            title="Calendario de Eventos"
            icon={<CalendarIcon className="h-5 w-5" />}
            className="mb-8"
          >
            <EventCalendar />
          </DashboardSection>
          
          {/* Próximos eventos con estilo moderno */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
            <div className="lg:col-span-8">
              <DashboardSection
                title="Próximos Eventos"
                icon={<CalendarIcon className="h-5 w-5" />}
                className="h-full"
                bgColor="bg-gradient-to-br from-amber-50 to-orange-50"
                showViewAll={false}
              >
                <div className="p-6">
                  {isLoading ? (
                    <div className="space-y-4">
                      {[...Array(3)].map((_, index) => (
                        <div key={index} className="flex gap-4 items-center p-4 bg-white/60 rounded-lg">
                          <Skeleton className="h-12 w-12 rounded-full" />
                          <div className="flex-1">
                            <Skeleton className="h-5 w-3/4 mb-2" />
                            <Skeleton className="h-4 w-1/2" />
                          </div>
                          <Skeleton className="h-8 w-20 rounded-md" />
                        </div>
                      ))}
                    </div>
                  ) : upcomingEvents.length > 0 ? (
                    <div className="space-y-3">
                      {upcomingEvents.slice(0, 5).map(event => (
                        <div 
                          key={event.id} 
                          className="flex gap-4 items-center p-4 bg-white/60 hover:bg-white rounded-lg transition-colors border border-amber-100 shadow-sm"
                          style={{ borderLeft: `4px solid ${event.color || "#4f46e5"}` }}
                        >
                          <div className="p-3 rounded-full text-white" style={{ backgroundColor: event.color || "#4f46e5" }}>
                            {getEventTypeIcon(event.eventType || undefined)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-gray-900 truncate">{event.title}</h3>
                            <p className="text-sm text-gray-500 flex items-center">
                              <CalendarIcon className="h-3.5 w-3.5 mr-1.5 inline" />
                              {new Date(event.eventDate).toLocaleDateString('es-ES', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                          <Button size="sm" variant="outline" className="shrink-0">
                            Ver
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <CalendarIcon className="h-12 w-12 text-amber-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-neutral-800 mb-1">No hay eventos próximos</h3>
                      <p className="text-neutral-500">Crea un nuevo evento usando el botón "Crear Evento"</p>
                    </div>
                  )}
                </div>
              </DashboardSection>
            </div>
            
            <div className="lg:col-span-4">
              <DashboardSection
                title="Eventos pasados recientes"
                icon={<ClockIcon className="h-5 w-5" />}
                className="h-full"
                bgColor="bg-gradient-to-br from-blue-50 to-indigo-50"
              >
                <div className="p-4">
                  {isLoading ? (
                    <div className="space-y-4">
                      {[...Array(3)].map((_, index) => (
                        <div key={index} className="p-3 bg-white/60 rounded-lg border border-blue-100">
                          <Skeleton className="h-5 w-3/4 mb-2" />
                          <Skeleton className="h-4 w-1/2" />
                        </div>
                      ))}
                    </div>
                  ) : pastEvents.length > 0 ? (
                    <div className="space-y-3">
                      {pastEvents.slice(0, 4).map(event => (
                        <div 
                          key={event.id} 
                          className="p-3 bg-white/60 hover:bg-white rounded-lg transition-colors border border-blue-100 shadow-sm"
                        >
                          <h4 className="font-medium text-gray-900 line-clamp-1">{event.title}</h4>
                          <p className="text-xs text-gray-500 flex items-center mt-1">
                            <CalendarIcon className="h-3 w-3 mr-1 inline" />
                            {new Date(event.eventDate).toLocaleDateString('es-ES', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <ClockIcon className="h-8 w-8 text-blue-300 mx-auto mb-3" />
                      <p className="text-sm text-neutral-500">No hay eventos pasados</p>
                    </div>
                  )}
                </div>
              </DashboardSection>
            </div>
          </div>
        </div>
        
        <Footer />
      </main>
    </div>
  );
}
