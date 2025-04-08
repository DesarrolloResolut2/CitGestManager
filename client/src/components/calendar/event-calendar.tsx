import { useState, useMemo, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Calendar as BigCalendar, momentLocalizer, Views } from "react-big-calendar";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Event, CITCenter } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle 
} from "@/components/ui/alert-dialog";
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
  Trash2,
  BarChart4,
  Trophy,
  BookOpenText,
  PanelsTopLeft,
  Users2,
  Network,
  Lightbulb,
  Presentation,
  School,
  MessageSquare
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

// Función para ajustar el color (aclarar u oscurecer)
function adjustColor(color: string, amount: number): string {
  try {
    // Convertir el color hexadecimal a RGB
    let hex = color.replace('#', '');
    if (hex.length === 3) {
      hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    
    // Ajustar la luminosidad
    const adjustedR = Math.min(Math.max(0, r + amount), 255);
    const adjustedG = Math.min(Math.max(0, g + amount), 255);
    const adjustedB = Math.min(Math.max(0, b + amount), 255);
    
    // Convertir de nuevo a hexadecimal
    const adjustedHex = 
      '#' + 
      ((1 << 24) + (adjustedR << 16) + (adjustedG << 8) + adjustedB)
        .toString(16)
        .slice(1);
    
    return adjustedHex;
  } catch (e) {
    console.error('Error al ajustar el color:', e);
    return color; // Devolver el color original si hay un error
  }
}

// Función para obtener un icono según el tipo de evento
export function getEventTypeIcon(eventType: string | undefined) {
  switch (eventType?.toLowerCase()) {
    case 'taller':
      return <PanelsTopLeft className="h-5 w-5" />;
    case 'seminario':
      return <BookOpenText className="h-5 w-5" />;
    case 'webinar':
      return <VideoIcon className="h-5 w-5" />;
    case 'conferencia':
      return <Presentation className="h-5 w-5" />;
    case 'networking':
      return <Network className="h-5 w-5" />;
    case 'presentación':
      return <Presentation className="h-5 w-5" />;
    case 'reunión':
      return <Users2 className="h-5 w-5" />;
    case 'curso':
      return <School className="h-5 w-5" />;
    case 'debate':
    case 'mesa redonda':
      return <MessageSquare className="h-5 w-5" />;
    case 'jornada':
      return <CalendarIcon className="h-5 w-5" />;
    case 'hackathon':
      return <Trophy className="h-5 w-5" />;
    default:
      return <Lightbulb className="h-5 w-5" />;
  }
}

import moment from "moment";
import "moment/locale/es";
import "react-big-calendar/lib/css/react-big-calendar.css";

// Configuración de momentjs para español
moment.locale("es");

// Nombres de meses en español para moment
const monthNamesEs = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

// Nombres de días en español para moment
const dayNamesEs = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const dayNamesShortEs = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

// Configurar moment con nombres personalizados
moment.updateLocale("es", {
  months: monthNamesEs,
  monthsShort: monthNamesEs.map(m => m.substring(0, 3)),
  weekdays: dayNamesEs,
  weekdaysShort: dayNamesShortEs,
  weekdaysMin: dayNamesShortEs.map(d => d.substring(0, 1))
});

// Crear localizador para Big Calendar
const localizer = momentLocalizer(moment);

// Componente para mostrar detalles de un evento
function EventDetailsDialog({ 
  isOpen, 
  onClose, 
  event,
  onEdit,
  onDelete
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  event: Event | null; 
  onEdit?: (event: Event) => void;
  onDelete?: (event: Event) => void;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  if (!event) return null;
  
  const eventDate = new Date(event.eventDate);
  const formattedDate = format(eventDate, "d MMMM, yyyy • HH:mm", { locale: es });
  
  // Verificar si el usuario actual puede editar/eliminar el evento
  const canManage = user && (user.id === event.organizerId || user.role === 'admin');
  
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
  
  // Manejar click en eliminar (mostrar confirmación)
  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
  };
  
  // Confirmar eliminación
  const confirmDelete = () => {
    if (onDelete) {
      onDelete(event);
      setShowDeleteConfirm(false);
    } else {
      toast({
        title: "Función no disponible",
        description: "La eliminación de eventos no está disponible en este momento.",
        variant: "destructive",
      });
    }
  };
  
  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="max-w-xl p-0 overflow-hidden">
          {/* Encabezado con diseño moderno similar a la página de inicio */}
          <div 
            className="bg-gradient-to-r p-6"
            style={{ 
              backgroundColor: event.color || "#4f46e5",
              backgroundImage: event.color ? `linear-gradient(to right, ${event.color}, ${adjustColor(event.color, 20)})` : "linear-gradient(to right, #4f46e5, #6366f1)" 
            }}
          >
            <div className="flex justify-between items-start">
              <div>
                <DialogTitle className="text-xl font-bold text-white mb-2">{event.title}</DialogTitle>
                <DialogDescription className="flex items-center text-sm mb-0 text-white/90">
                  <CalendarIcon className="h-4 w-4 mr-1 opacity-80" />
                  <span>{formattedDate}</span>
                </DialogDescription>
              </div>
              
              <div className="p-2 rounded-full bg-white/20 text-white">
                {getEventTypeIcon(event.eventType || undefined)}
              </div>
            </div>
          </div>
          
          {/* Cuerpo con información en tarjetas */}
          <div className="p-6">
            <div className="mb-4">
              <p className="text-sm text-gray-700">{event.description}</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 flex items-start">
                <div className="p-2 rounded-lg bg-gray-100 text-gray-600 mr-3">
                  <MapPinIcon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-xs font-medium text-gray-500 mb-1">Ubicación</h3>
                  <p className="text-sm font-medium text-gray-800">
                    {event.isVirtual ? (
                      <Badge variant="outline" className="font-normal">Virtual</Badge>
                    ) : (
                      event.location
                    )}
                  </p>
                </div>
              </div>
              
              {event.duration && (
                <div className="bg-blue-50 rounded-xl p-3 border border-blue-100 flex items-start">
                  <div className="p-2 rounded-lg bg-blue-100 text-blue-600 mr-3">
                    <ClockIcon className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-medium text-blue-500 mb-1">Duración</h3>
                    <p className="text-sm font-medium text-blue-800">
                      {Math.floor(event.duration / 60)}h {event.duration % 60}min
                    </p>
                  </div>
                </div>
              )}
              
              {event.capacity && (
                <div className="bg-amber-50 rounded-xl p-3 border border-amber-100 flex items-start">
                  <div className="p-2 rounded-lg bg-amber-100 text-amber-600 mr-3">
                    <UsersIcon className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-medium text-amber-500 mb-1">Capacidad</h3>
                    <p className="text-sm font-medium text-amber-800">
                      {event.capacity} participantes
                    </p>
                  </div>
                </div>
              )}
              
              {event.isVirtual && event.virtualLink && (
                <div className="bg-purple-50 rounded-xl p-3 border border-purple-100 flex items-start">
                  <div className="p-2 rounded-lg bg-purple-100 text-purple-600 mr-3">
                    <VideoIcon className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-medium text-purple-500 mb-1">Acceso</h3>
                    <a 
                      href={event.virtualLink} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-sm font-medium text-purple-800 hover:underline"
                    >
                      Enlace de conexión
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Footer con opciones de acción */}
          <div className="border-t border-gray-100 bg-gray-50 p-4">
            <div className="flex flex-col sm:flex-row gap-2 justify-between">
              {canManage && (
                <div className="flex gap-2 w-full sm:w-auto">
                  <Button 
                    variant="outline" 
                    className="flex items-center gap-1 flex-1 sm:flex-initial"
                    onClick={handleEditClick}
                  >
                    <Edit className="h-4 w-4" />
                    Editar
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="flex items-center gap-1 flex-1 sm:flex-initial"
                    onClick={handleDeleteClick}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                    <span className="text-red-500">Eliminar</span>
                  </Button>
                </div>
              )}
              <Button 
                variant="default" 
                className="flex items-center w-full sm:w-auto gap-1"
              >
                <CalendarIcon className="h-4 w-4" />
                Inscribirse
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Diálogo de confirmación de eliminación */}
      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar evento?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. El evento "{event.title}" será eliminado permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              className="bg-red-500 hover:bg-red-600"
              onClick={confirmDelete}
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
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
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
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
  
  // Mutación para eliminar eventos
  const deleteEventMutation = useMutation({
    mutationFn: async (eventId: number) => {
      console.log("✅ Iniciando eliminación del evento con ID:", eventId);
      
      // Verificar si hay un usuario autenticado
      if (!user) {
        console.error("❌ No hay usuario autenticado");
        throw new Error("No se encontró información del usuario. Por favor inicie sesión.");
      }
      
      try {
        // Usar fetch directamente para mayor control
        const response = await fetch(`/api/events/${eventId}`, {
          method: "DELETE",
          headers: { 
            "Content-Type": "application/json",
            "Cache-Control": "no-cache"
          },
          credentials: "include" 
        });
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error("❌ Error en la respuesta:", response.status, errorText);
          throw new Error(`Error al eliminar evento: ${response.status} ${errorText}`);
        }
        
        return eventId;
        
      } catch (error) {
        console.error("❌ Error detallado:", error);
        console.error("❌ Mensaje de error:", error instanceof Error ? error.message : String(error));
        throw error;
      }
    },
    onSuccess: (eventId) => {
      toast({
        title: "Evento eliminado",
        description: "El evento ha sido eliminado exitosamente.",
      });
      // Invalidar caché para recargar eventos
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      setIsDetailsOpen(false);
      setSelectedEvent(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error al eliminar evento",
        description: error.message || "Ocurrió un error al eliminar el evento. Intente nuevamente.",
        variant: "destructive",
      });
    },
  });
  
  // Formatear eventos para el calendario - Siempre mostrar todos los eventos
  const calendarEvents = useMemo(() => {
    if (!events) return [];
    
    // Con la modificación, siempre mostramos todos los eventos
    return events.map(event => ({
      ...event,
      start: new Date(event.eventDate),
      end: new Date(new Date(event.eventDate).getTime() + (event.duration ? event.duration * 60000 : 3600000)),
      title: event.title,
    }));
  }, [events]);
  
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
  
  const handleDeleteEvent = useCallback((event: Event) => {
    deleteEventMutation.mutate(event.id);
  }, [deleteEventMutation]);
  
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
          
          {/* Se eliminó el filtro por Centro CIT según lo solicitado */}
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
              culture="es"
              formats={{
                // Formatos para fechas
                dateFormat: 'D',
                dayFormat: 'ddd DD/MM',
                dayRangeHeaderFormat: ({ start, end }) => 
                  `${moment(start).format('D MMM')} - ${moment(end).format('D MMM YYYY')}`,
                dayHeaderFormat: 'dddd D [de] MMMM',
                monthHeaderFormat: 'MMMM YYYY',
                timeGutterFormat: 'HH:mm',
                eventTimeRangeFormat: ({ start, end }) => 
                  `${moment(start).format('HH:mm')} - ${moment(end).format('HH:mm')}`,
                agendaHeaderFormat: ({ start, end }) => 
                  `${moment(start).format('D [de] MMMM')} - ${moment(end).format('D [de] MMMM YYYY')}`
              }}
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
                showMore: (total: number) => `+ Ver ${total} más`,
                allDay: "Todo el día"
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
        onDelete={handleDeleteEvent}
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