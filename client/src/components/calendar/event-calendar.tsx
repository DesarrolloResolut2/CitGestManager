import { useState, useMemo, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar as BigCalendar, momentLocalizer, Views } from "react-big-calendar";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Event, CITCenter } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Calendar as CalendarIcon,
  MapPinIcon,
  UsersIcon,
  ClockIcon,
  ExternalLinkIcon,
  InfoIcon,
  VideoIcon,
  Edit,
  Trash2
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

import moment from "moment";
import "moment/locale/es";
import "react-big-calendar/lib/css/react-big-calendar.css";

moment.locale("es");
const localizer = momentLocalizer(moment);

// Componente para mostrar detalles de un evento
function EventDetailsDialog({ 
  isOpen, 
  onClose, 
  event,
  onEdit
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  event: Event | null; 
  onEdit?: (event: Event) => void;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  
  if (!event) return null;
  
  const eventDate = new Date(event.eventDate);
  const formattedDate = format(eventDate, "d MMMM, yyyy • HH:mm", { locale: es });
  
  // Verificar si el usuario actual puede editar el evento
  const canEdit = user && (user.id === event.organizerId || user.role === 'admin');
  
  // Manejar click en editar
  const handleEditClick = () => {
    if (onEdit) {
      onEdit(event);
    } else {
      toast({
        title: "Función no disponible",
        description: "La edición de eventos no está disponible en este momento.",
        variant: "destructive",
      });
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="mb-2">{event.title}</DialogTitle>
          <DialogDescription className="flex items-center text-sm mb-2">
            <CalendarIcon className="h-4 w-4 mr-1 text-neutral-500" />
            <span>{formattedDate}</span>
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <p className="text-sm">{event.description}</p>
          
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-start">
              <MapPinIcon className="h-4 w-4 text-neutral-500 mr-1 mt-0.5" />
              <span>
                {event.isVirtual ? (
                  <Badge variant="outline" className="font-normal">Virtual</Badge>
                ) : (
                  event.location
                )}
              </span>
            </div>
            
            {event.duration && (
              <div className="flex items-start">
                <ClockIcon className="h-4 w-4 text-neutral-500 mr-1 mt-0.5" />
                <span>{Math.floor(event.duration / 60)}h {event.duration % 60}min</span>
              </div>
            )}
            
            {event.capacity && (
              <div className="flex items-start">
                <UsersIcon className="h-4 w-4 text-neutral-500 mr-1 mt-0.5" />
                <span>Capacidad: {event.capacity} personas</span>
              </div>
            )}
            
            {event.isVirtual && event.virtualLink && (
              <div className="flex items-start col-span-2">
                <VideoIcon className="h-4 w-4 text-neutral-500 mr-1 mt-0.5" />
                <a 
                  href={event.virtualLink} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-primary hover:underline"
                >
                  Enlace de acceso
                </a>
              </div>
            )}
          </div>
        </div>
        
        <DialogFooter className="flex justify-between mt-4">
          {canEdit && (
            <Button 
              variant="outline" 
              className="flex items-center gap-1"
              onClick={handleEditClick}
            >
              <Edit className="h-4 w-4" />
              Editar
            </Button>
          )}
          <Button 
            variant="default" 
            className="flex items-center"
          >
            Inscribirse
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Estilización personalizada para los eventos en el calendario
const eventStyleGetter = (event: any) => {
  const style = {
    backgroundColor: event.color || "#4f46e5", // Usar color definido o por defecto
    borderRadius: "4px",
    color: "#fff",
    border: "none",
    display: "block",
  };
  return {
    style,
  };
};

// Importar componente de edición
import { EditEventForm } from "./edit-event-form";

// Componente principal del calendario de eventos
export function EventCalendar() {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [eventToEdit, setEventToEdit] = useState<Event | null>(null);
  const [view, setView] = useState(Views.MONTH);
  const [date, setDate] = useState(new Date());
  const [filter, setFilter] = useState<string>("all"); // all, node, cit-1, cit-2, etc.
  const { toast } = useToast();
  
  // Consulta para obtener eventos
  const { data: events, isLoading: isLoadingEvents } = useQuery<Event[]>({
    queryKey: ["/api/events"],
  });
  
  // Consulta para obtener centros CIT (para filtrado)
  const { data: citCenters, isLoading: isLoadingCenters } = useQuery<CITCenter[]>({
    queryKey: ["/api/cit-centers"],
  });
  
  // Consulta para obtener eventos del nodo
  const { data: nodeEvents } = useQuery<Event[]>({
    queryKey: ["/api/events", { node: true }],
    enabled: filter === "node",
  });
  
  // Consultas dinámicas para cada CIT center
  const centerId = filter.startsWith("cit-") ? parseInt(filter.split("-")[1]) : null;
  const { data: centerEvents } = useQuery<Event[]>({
    queryKey: ["/api/events", { citCenterId: centerId }],
    enabled: !!centerId,
  });
  
  // Formatear eventos para el calendario
  const calendarEvents = useMemo(() => {
    let filteredEvents: Event[] = [];
    
    if (filter === "all" && events) {
      filteredEvents = events;
    } else if (filter === "node" && nodeEvents) {
      filteredEvents = nodeEvents;
    } else if (filter.startsWith("cit-") && centerEvents) {
      filteredEvents = centerEvents;
    }
    
    return filteredEvents.map(event => ({
      ...event,
      start: new Date(event.eventDate),
      end: new Date(new Date(event.eventDate).getTime() + (event.duration ? event.duration * 60000 : 3600000)),
      title: event.title,
    }));
  }, [events, nodeEvents, centerEvents, filter]);
  
  // Manejadores de eventos del calendario
  const handleSelectEvent = useCallback((event: any) => {
    setSelectedEvent(event);
    setIsDetailsOpen(true);
  }, []);
  
  const handleEditEvent = useCallback((event: Event) => {
    setEventToEdit(event);
    setIsDetailsOpen(false); // Cerrar detalles
    setIsEditOpen(true);     // Abrir formulario de edición
  }, []);
  
  const handleCloseEdit = useCallback(() => {
    setIsEditOpen(false);
    setEventToEdit(null);
  }, []);
  
  const handleViewChange = useCallback((view: any) => {
    setView(view);
  }, []);
  
  const handleNavigate = useCallback((date: Date) => {
    setDate(date);
  }, []);
  
  // Renderizar
  return (
    <Card className="card-shadow mb-6">
      <CardHeader className="pb-2">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <CardTitle className="text-lg font-heading">Calendario de Eventos</CardTitle>
          
          {/* Filtros para eventos */}
          <Tabs 
            value={filter} 
            onValueChange={setFilter}
            className="w-full md:w-auto"
          >
            <TabsList className="grid grid-cols-2 md:flex md:grid-cols-none w-full">
              <TabsTrigger value="all">Todos</TabsTrigger>
              <TabsTrigger value="node" className="flex items-center">
                <span className="h-2 w-2 rounded-full mr-1 bg-amber-500"></span>
                NODO
              </TabsTrigger>
              {!isLoadingCenters && citCenters?.map(center => (
                <TabsTrigger 
                  key={center.id} 
                  value={`cit-${center.id}`}
                  className="flex items-center"
                >
                  <span 
                    className={`h-2 w-2 rounded-full mr-1 ${center.id === 1 ? 'bg-indigo-500' : 'bg-emerald-500'}`}
                  ></span>
                  {center.name.replace("CIT ", "")}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      <CardContent>
        {isLoadingEvents ? (
          <div className="h-[600px] flex items-center justify-center">
            <div className="space-y-4 w-3/4">
              <Skeleton className="h-8 w-full" />
              <div className="grid grid-cols-7 gap-1">
                {[...Array(7)].map((_, i) => (
                  <Skeleton key={i} className="h-6 w-full" />
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {[...Array(35)].map((_, i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="h-[600px]">
            <BigCalendar
              localizer={localizer}
              events={calendarEvents}
              startAccessor="start"
              endAccessor="end"
              style={{ height: "100%" }}
              onSelectEvent={handleSelectEvent}
              view={view}
              onView={handleViewChange}
              date={date}
              onNavigate={handleNavigate}
              eventPropGetter={eventStyleGetter}
              messages={{
                next: "Siguiente",
                previous: "Anterior",
                today: "Hoy",
                month: "Mes",
                week: "Semana",
                day: "Día",
                agenda: "Agenda",
                date: "Fecha",
                time: "Hora",
                event: "Evento",
                noEventsInRange: "No hay eventos en este periodo",
                showMore: (total: number) => `+ Ver ${total} más`
              }}
              popup
              views={['month', 'week', 'day', 'agenda']}
            />
          </div>
        )}
      </CardContent>
      
      {/* Modal de detalles del evento */}
      <EventDetailsDialog
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        event={selectedEvent}
        onEdit={handleEditEvent}
      />
      
      {/* Modal de edición de evento */}
      {eventToEdit && (
        <EditEventForm
          isOpen={isEditOpen}
          onClose={handleCloseEdit}
          event={eventToEdit}
        />
      )}
    </Card>
  );
}