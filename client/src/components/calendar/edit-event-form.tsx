import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { CalendarIcon, TimerIcon, Save } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Event, insertEventSchema, CITCenter } from "@shared/schema";
import { format, parse } from "date-fns";
import { es } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

// Extender el esquema de eventos con validaciones adicionales (similar al de creación)
const editEventFormSchema = insertEventSchema.extend({
  eventDate: z.coerce.date({
    required_error: "La fecha del evento es requerida",
    invalid_type_error: "Formato de fecha inválido",
  }),
  startTime: z.string().optional(),
  location: z.string().min(3, "La ubicación debe tener al menos 3 caracteres"),
  duration: z.coerce.number().min(15, "La duración mínima es de 15 minutos").optional(),
  capacity: z.coerce.number().min(1, "La capacidad mínima es de 1 persona").optional(),
  isVirtual: z.boolean().default(false),
  virtualLink: z.string().url("El enlace virtual debe ser una URL válida").optional().or(z.literal("")),
  color: z.string().optional(),
}).omit({ 
  organizerId: true,  // Quitamos organizerId del esquema de validación ya que será manejado automáticamente
});

// Tipo para los valores del formulario
type EditEventFormValues = z.infer<typeof editEventFormSchema>;

// Colores para eventos (igual que en create-event-form)
const eventColors = [
  { name: "Principal", value: "#4338ca" }, // Indigo
  { name: "Naranja", value: "#f97316" },   // Orange
  { name: "Verde", value: "#10b981" },     // Emerald
  { name: "Rojo", value: "#ef4444" },      // Red
  { name: "Azul", value: "#0ea5e9" },      // Sky
  { name: "Púrpura", value: "#8b5cf6" },   // Violet
  { name: "Amber", value: "#f59e0b" },     // Amber
];

// Tipos de eventos (igual que en create-event-form)
const eventTypes = [
  { name: "Taller", value: "workshop" },
  { name: "Seminario", value: "seminar" },
  { name: "Conferencia", value: "conference" },
  { name: "Presentación", value: "presentation" },
  { name: "Reunión", value: "meeting" },
  { name: "General", value: "general" },
];

// Componente para editar eventos
export function EditEventForm({
  isOpen,
  onClose,
  event,
}: {
  isOpen: boolean;
  onClose: () => void;
  event: Event;
}) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  // Extraer hora y fecha del evento para el formulario
  const eventDate = new Date(event.eventDate);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(eventDate);
  
  // Consultar centros CIT para el selector
  const { data: citCenters } = useQuery<CITCenter[]>({
    queryKey: ["/api/cit-centers"],
  });
  
  // Configurar formulario con valores del evento a editar
  const form = useForm<EditEventFormValues>({
    resolver: zodResolver(editEventFormSchema),
    defaultValues: {
      title: event.title,
      description: event.description,
      location: event.location,
      eventDate: eventDate,
      startTime: format(eventDate, "HH:mm"),
      duration: event.duration || 60,
      capacity: event.capacity || 20,
      isVirtual: event.isVirtual || false,
      virtualLink: event.virtualLink || "",
      eventType: event.eventType || "general",
      color: event.color || "#4338ca",
      citCenterId: event.citCenterId || undefined,
    },
  });
  
  // Mutación para actualizar evento
  const updateEventMutation = useMutation({
    mutationFn: async (values: EditEventFormValues) => {
      console.log("✅ Iniciando actualización de evento con valores:", values);
      
      // Verificar si hay un usuario autenticado
      if (!user) {
        console.error("❌ No hay usuario autenticado");
        throw new Error("No se encontró información del usuario. Por favor inicie sesión.");
      }
      
      // Combinar fecha y hora
      const date = new Date(values.eventDate);
      if (values.startTime) {
        const [hours, minutes] = values.startTime.split(":").map(Number);
        date.setHours(hours, minutes);
      }
      
      // Creamos un objeto con todos los campos necesarios
      const eventData: Record<string, any> = {
        title: values.title,
        description: values.description,
        location: values.location || "Ubicación no especificada",
        eventDate: date, // Enviamos el objeto Date directamente
        eventType: values.eventType || "general",
        isVirtual: values.isVirtual || false
      };
      
      // Añadimos campos opcionales solo si tienen valor
      if (values.duration) eventData.duration = Number(values.duration);
      if (values.capacity) eventData.capacity = Number(values.capacity);
      if (values.citCenterId !== undefined) eventData.citCenterId = values.citCenterId;
      if (values.color) eventData.color = values.color;
      if (values.isVirtual && values.virtualLink) eventData.virtualLink = values.virtualLink;
      
      // Primero convertimos la fecha a string ISO para que se serialice correctamente
      if (eventData.eventDate instanceof Date) {
        eventData.eventDate = eventData.eventDate.toISOString();
      }
      
      // Convertir a JSON para depurar
      const jsonData = JSON.stringify(eventData, null, 2);
      console.log("✅ Datos del evento a enviar:", jsonData);
      
      try {
        // Usar fetch directamente para mayor control
        const response = await fetch(`/api/events/${event.id}`, {
          method: "PATCH",
          headers: { 
            "Content-Type": "application/json",
            "Cache-Control": "no-cache"
          },
          body: jsonData,
          credentials: "include" 
        });
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error("❌ Error en la respuesta:", response.status, errorText);
          throw new Error(`Error al actualizar evento: ${response.status} ${errorText}`);
        }
        
        const data = await response.json();
        console.log("✅ Evento actualizado exitosamente:", data);
        return data;
        
      } catch (error) {
        console.error("❌ Error detallado:", error);
        console.error("❌ Mensaje de error:", error instanceof Error ? error.message : String(error));
        throw error;
      }
    },
    onSuccess: () => {
      toast({
        title: "Evento actualizado",
        description: "El evento ha sido actualizado exitosamente.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error al actualizar evento",
        description: error.message || "Ocurrió un error al actualizar el evento. Intente nuevamente.",
        variant: "destructive",
      });
    },
  });
  
  // Manejar envío del formulario
  const onSubmit = (data: EditEventFormValues) => {
    try {
      // Verificar la autenticación antes de intentar actualizar un evento
      if (!user) {
        toast({
          title: "Error de autenticación",
          description: "Debe iniciar sesión para actualizar eventos",
          variant: "destructive",
        });
        return;
      }
      
      // Proceder con la actualización del evento
      updateEventMutation.mutate(data);
    } catch (error) {
      console.error("Error en onSubmit:", error);
      toast({
        title: "Error al procesar el formulario",
        description: error instanceof Error ? error.message : "Error desconocido",
        variant: "destructive",
      });
    }
  };
  
  // Actualizar fecha del formulario cuando cambie la fecha seleccionada
  const handleDateChange = (date: Date | undefined) => {
    setSelectedDate(date);
    if (date) {
      form.setValue("eventDate", date);
    }
  };
  
  // Manejar cambio de modo virtual/presencial
  const isVirtual = form.watch("isVirtual");
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md md:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Editar Evento</DialogTitle>
          <DialogDescription>
            Actualice la información del evento "{event.title}".
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              form.trigger().then(isValid => {
                if (isValid) {
                  onSubmit(form.getValues());
                } else {
                  toast({
                    title: "Error de validación",
                    description: "Por favor complete todos los campos requeridos correctamente",
                    variant: "destructive",
                  });
                }
              });
            }} 
            className="space-y-5"
          >
            {/* Título y Descripción */}
            <div className="grid md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Título del Evento *</FormLabel>
                    <FormControl>
                      <Input placeholder="Título del evento" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="eventType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Evento</FormLabel>
                    <Select 
                      onValueChange={field.onChange} 
                      value={field.value || "general"}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccione un tipo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {eventTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción *</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describa el evento" 
                      className="resize-none" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {/* Fecha y Hora */}
            <div className="grid md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="eventDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Fecha *</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className="pl-3 text-left font-normal"
                          >
                            {selectedDate ? (
                              format(selectedDate, "PPP", { locale: es })
                            ) : (
                              <span>Seleccione una fecha</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={selectedDate}
                          onSelect={handleDateChange}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="startTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hora de inicio *</FormLabel>
                    <FormControl>
                      <Input 
                        type="time" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            {/* Duración y Capacidad */}
            <div className="grid md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Duración (minutos)</FormLabel>
                    <FormControl>
                      <div className="flex items-center">
                        <Input 
                          type="number" 
                          min="15"
                          step="15"
                          {...field} 
                          value={field.value || ""}
                        />
                        <TimerIcon className="ml-2 h-4 w-4 text-neutral-500" />
                      </div>
                    </FormControl>
                    <FormDescription>
                      Duración del evento en minutos
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="capacity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Capacidad</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        min="1"
                        {...field} 
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormDescription>
                      Número máximo de asistentes
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            {/* Ubicación y Modo Virtual */}
            <div className="grid md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ubicación *</FormLabel>
                    <FormControl>
                      <Input placeholder="Lugar del evento" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="isVirtual"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-end space-x-3 space-y-0 rounded-md border p-3">
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Evento Virtual</FormLabel>
                      <FormDescription>
                        Activar si el evento es en línea
                      </FormDescription>
                    </div>
                  </FormItem>
                )}
              />
            </div>
            
            {/* Enlace Virtual (condicionalmente mostrado) */}
            {isVirtual && (
              <FormField
                control={form.control}
                name="virtualLink"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Enlace Virtual</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="https://meet.example.com/event" 
                        {...field} 
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormDescription>
                      URL para acceder al evento virtual
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            
            {/* Color y Centro CIT */}
            <div className="grid md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="color"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Color</FormLabel>
                    <Select 
                      onValueChange={field.onChange} 
                      value={field.value || "#4338ca"}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <div className="flex items-center">
                            <div 
                              className="w-4 h-4 rounded-full mr-2" 
                              style={{ backgroundColor: field.value }}
                            ></div>
                            <SelectValue placeholder="Seleccione un color" />
                          </div>
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {eventColors.map((color) => (
                          <SelectItem key={color.value} value={color.value}>
                            <div className="flex items-center">
                              <div 
                                className="w-4 h-4 rounded-full mr-2" 
                                style={{ backgroundColor: color.value }}
                              ></div>
                              {color.name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="citCenterId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Centro CIT</FormLabel>
                    <Select 
                      onValueChange={(value) => field.onChange(value ? parseInt(value) : null)} 
                      value={field.value?.toString() || ""}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccione un centro CIT" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="0">Nodo Central</SelectItem>
                        {citCenters?.map((center) => (
                          <SelectItem key={center.id} value={center.id.toString()}>
                            {center.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Centro CIT organizador (opcional)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <DialogFooter className="flex justify-between mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
              >
                Cancelar
              </Button>
              <Button 
                type="submit"
                className="flex items-center gap-1"
                disabled={updateEventMutation.isPending}
              >
                <Save className="h-4 w-4" />
                {updateEventMutation.isPending ? "Guardando..." : "Guardar Cambios"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}