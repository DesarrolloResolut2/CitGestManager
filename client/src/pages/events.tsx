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
  Calendar, 
  CalendarIcon, 
  UsersIcon, 
  MapPinIcon, 
  ClockIcon, 
  PlusIcon,
  ExternalLinkIcon
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

// Componente para mostrar un evento individual
type EventCardProps = {
  event: Event;
  isLoading?: boolean;
};

const EventCard = ({ event, isLoading = false }: EventCardProps) => {
  if (isLoading) {
    return (
      <Card className="card-shadow">
        <CardContent className="p-4">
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
          <Skeleton className="h-9 w-full rounded" />
        </CardContent>
      </Card>
    );
  }

  // Formatear la fecha del evento
  const formattedDate = format(new Date(event.eventDate), "d MMMM, yyyy • HH:mm", { locale: es });
  
  return (
    <Card className="card-shadow">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center">
            <div className="bg-primary/10 p-2 rounded-full mr-3">
              <CalendarIcon className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-medium text-lg">{event.title}</h3>
              <p className="text-sm text-neutral-500">{formattedDate}</p>
            </div>
          </div>
          <Badge variant={event.isVirtual ? "secondary" : "outline"}>
            {event.isVirtual ? "Virtual" : "Presencial"}
          </Badge>
        </div>
        
        <p className="text-neutral-600 mb-4">
          {event.description}
        </p>
        
        <div className="flex flex-col gap-2 mb-4">
          <div className="flex items-center text-sm text-neutral-600">
            <MapPinIcon className="h-4 w-4 mr-2 text-neutral-500" />
            {event.location}
          </div>
          
          {event.duration && (
            <div className="flex items-center text-sm text-neutral-600">
              <ClockIcon className="h-4 w-4 mr-2 text-neutral-500" />
              {`${Math.floor(event.duration / 60)}h ${event.duration % 60}min`}
            </div>
          )}
          
          {event.capacity && (
            <div className="flex items-center text-sm text-neutral-600">
              <UsersIcon className="h-4 w-4 mr-2 text-neutral-500" />
              {`Capacidad: ${event.capacity} personas`}
            </div>
          )}
        </div>
        
        <Button className="w-full">
          Inscribirse
          <ExternalLinkIcon className="h-4 w-4 ml-2" />
        </Button>
      </CardContent>
    </Card>
  );
};

// Componente principal de Eventos
export default function Events() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Consulta para obtener eventos
  const { data: events, isLoading } = useQuery<Event[]>({
    queryKey: ["/api/events"],
  });
  
  const upcomingEvents = events?.filter(e => new Date(e.eventDate) > new Date()) || [];
  const pastEvents = events?.filter(e => new Date(e.eventDate) <= new Date()) || [];
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col overflow-y-auto bg-background">
        <Header onToggleSidebar={toggleSidebar} />
        
        <div className="p-4 md:p-6 space-y-6 flex-1">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-heading font-semibold">Eventos</h1>
            <Button>
              <PlusIcon className="h-4 w-4 mr-2" />
              Crear Evento
            </Button>
          </div>
          
          {/* Calendario de eventos */}
          <Card className="card-shadow mb-6">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-heading">Calendario de Eventos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-neutral-100 h-80 rounded-md flex items-center justify-center">
                <div className="text-center">
                  <Calendar className="h-12 w-12 text-neutral-400 mb-2 mx-auto" />
                  <p className="text-neutral-600">Calendario de eventos</p>
                  <p className="text-sm text-neutral-500 mt-1">Esta funcionalidad estará disponible próximamente</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Lista de eventos */}
          <div>
            <Tabs defaultValue="upcoming" className="w-full">
              <TabsList className="mb-6">
                <TabsTrigger value="upcoming">Próximos Eventos</TabsTrigger>
                <TabsTrigger value="past">Eventos Pasados</TabsTrigger>
              </TabsList>
              
              <TabsContent value="upcoming">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {isLoading ? (
                    // Mostrar skeletons durante la carga
                    [...Array(3)].map((_, index) => (
                      <EventCard key={index} event={{} as Event} isLoading={true} />
                    ))
                  ) : upcomingEvents.length > 0 ? (
                    // Mostrar eventos próximos
                    upcomingEvents.map(event => (
                      <EventCard key={event.id} event={event} />
                    ))
                  ) : (
                    // Mensaje cuando no hay eventos próximos
                    <div className="col-span-full text-center py-12">
                      <CalendarIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-neutral-800 mb-1">No hay eventos próximos</h3>
                      <p className="text-neutral-500">Crea un nuevo evento usando el botón "Crear Evento"</p>
                    </div>
                  )}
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
