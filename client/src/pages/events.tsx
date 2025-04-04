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
  ChevronRightIcon
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import useEmblaCarousel from 'embla-carousel-react';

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
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col overflow-y-auto bg-background">
        <Header onToggleSidebar={toggleSidebar} />
        
        <div className="p-4 md:p-6 space-y-6 flex-1">
          <div className="flex justify-end mb-6">
            <Button onClick={openCreateForm}>
              <PlusIcon className="h-4 w-4 mr-2" />
              Crear Evento
            </Button>
          </div>
          
          {/* Formulario de creación de eventos */}
          <CreateEventForm 
            isOpen={isCreateFormOpen} 
            onClose={closeCreateForm} 
          />
          
          {/* Calendario interactivo de eventos */}
          <EventCalendar />
          
          {/* Lista de eventos */}
          <div>
            <Tabs defaultValue="upcoming" className="w-full">
              <TabsList className="mb-6">
                <TabsTrigger value="upcoming">Próximos Eventos</TabsTrigger>
                <TabsTrigger value="past">Eventos Pasados</TabsTrigger>
              </TabsList>
              
              <TabsContent value="upcoming">
                {/* Carrusel para eventos próximos */}
                <div className="mb-2">
                  <EventCarousel events={upcomingEvents} isLoading={isLoading} />
                </div>
              </TabsContent>
              
              <TabsContent value="past">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {isLoading ? (
                    // Mostrar skeletons durante la carga
                    [...Array(3)].map((_, index) => (
                      <EventCard key={index} event={{} as Event} isLoading={true} />
                    ))
                  ) : pastEvents.length > 0 ? (
                    // Mostrar eventos pasados
                    pastEvents.map(event => (
                      <EventCard key={event.id} event={event} />
                    ))
                  ) : (
                    // Mensaje cuando no hay eventos pasados
                    <div className="col-span-full text-center py-12">
                      <CalendarIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-neutral-800 mb-1">No hay eventos pasados</h3>
                      <p className="text-neutral-500">Los eventos completados aparecerán aquí</p>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
        
        <Footer />
      </main>
    </div>
  );
}
