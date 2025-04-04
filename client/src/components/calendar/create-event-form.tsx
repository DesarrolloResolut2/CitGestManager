import { useState } from "react";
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
import { CalendarIcon, TimerIcon, Check, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { insertEventSchema, CITCenter } from "@shared/schema";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth, checkAuthStatus } from "@/hooks/use-auth";

// Extender el esquema de eventos con validaciones adicionales
const createEventFormSchema = insertEventSchema.extend({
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
type CreateEventFormValues = z.infer<typeof createEventFormSchema>;

// Colores para eventos
const eventColors = [
  { name: "Principal", value: "#4338ca" }, // Indigo
  { name: "Naranja", value: "#f97316" },   // Orange
  { name: "Verde", value: "#10b981" },     // Emerald
  { name: "Rojo", value: "#ef4444" },      // Red
  { name: "Azul", value: "#0ea5e9" },      // Sky
  { name: "Púrpura", value: "#8b5cf6" },   // Violet
  { name: "Amber", value: "#f59e0b" },     // Amber
];

// Tipos de eventos
const eventTypes = [
  { name: "Taller", value: "workshop" },
  { name: "Seminario", value: "seminar" },
  { name: "Conferencia", value: "conference" },
  { name: "Presentación", value: "presentation" },
  { name: "Reunión", value: "meeting" },
  { name: "General", value: "general" },
];

export function CreateEventForm({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth(); // Obtener el usuario autenticado
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  
  // Consultar centros CIT para el selector
  const { data: citCenters } = useQuery<CITCenter[]>({
    queryKey: ["/api/cit-centers"],
  });
  
  // Configurar formulario con valores por defecto
  const form = useForm<CreateEventFormValues>({
    resolver: zodResolver(createEventFormSchema),
    defaultValues: {
      title: "",
      description: "",
      location: "",
      eventDate: new Date(),
      startTime: format(new Date(), "HH:mm"),
      duration: 60,
      capacity: 20,
      isVirtual: false,
      virtualLink: "",
      eventType: "general",
      color: "#4338ca", // Color por defecto
    },
  });
  
  // Mutación para crear evento
  const eventMutation = useMutation({
    mutationFn: async (values: CreateEventFormValues) => {
      console.log("✅ Iniciando creación de evento con valores:", values);
      
      // Verificar si hay un usuario autenticado
      if (!user) {
        console.error("❌ No hay usuario autenticado");
        throw new Error("No se encontró información del usuario. Por favor inicie sesión.");
      }
      console.log("✅ Usuario autenticado:", user);
      
      // Combinar fecha y hora
      console.log("Procesando fecha:", values.eventDate);
      console.log("Hora seleccionada:", values.startTime);
      const date = new Date(values.eventDate);
      if (values.startTime) {
        const [hours, minutes] = values.startTime.split(":").map(Number);
        date.setHours(hours, minutes);
        console.log("Fecha completa después de setHours:", date);
      }
      
      // Creamos un objeto con todos los campos necesarios
      const eventData: Record<string, any> = {
        title: values.title,
        description: values.description,
        location: values.location || "Ubicación no especificada",
        eventDate: date, // Enviamos el objeto Date directamente
        eventType: values.eventType || "general",
        organizerId: user.id,
        isVirtual: values.isVirtual || false
      };
      
      // Añadimos campos opcionales solo si tienen valor y aseguramos tipos correctos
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
        console.log("✅ Enviando petición a /api/events");
        const response = await fetch("/api/events", {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "Cache-Control": "no-cache"
          },
          body: jsonData,
          credentials: "include" 
        });
        
        console.log("Respuesta recibida:", response.status, response.statusText);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error("❌ Error en la respuesta:", response.status, errorText);
          throw new Error(`Error al crear evento: ${response.status} ${errorText}`);
        }
        
        const data = await response.json();
        console.log("✅ Evento creado exitosamente:", data);
        return data;
        
      } catch (error) {
        console.error("❌ Error detallado:", error);
        console.error("❌ Mensaje de error:", error instanceof Error ? error.message : String(error));
        console.error("❌ Stack:", error instanceof Error ? error.stack : "No stack disponible");
        throw error;
      }
    },
    onSuccess: () => {
      toast({
        title: "Evento creado",
        description: "El evento ha sido creado exitosamente.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
      onClose();
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error al crear evento",
        description: error.message || "Ocurrió un error al crear el evento. Intente nuevamente.",
        variant: "destructive",
      });
    },
  });
  
  // Manejar envío del formulario
  const onSubmit = (data: CreateEventFormValues) => {
    console.log("onSubmit llamado con datos:", data);
    console.log("Form state:", form.formState);
    console.log("Form errors:", form.formState.errors);
    
    try {
      // Verificar la autenticación antes de intentar crear un evento
      console.log("Verificando autenticación antes de crear evento");
      
      if (!user) {
        toast({
          title: "Error de autenticación",
          description: "Debe iniciar sesión para crear eventos",
          variant: "destructive",
        });
        return;
      }
      
      console.log("Usuario autenticado:", user);
      
      // Proceder con la creación del evento
      console.log("Llamando a eventMutation.mutate con:", data);
      eventMutation.mutate(data);
      console.log("Llamada a mutate completada");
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
          <DialogTitle>Crear Nuevo Evento</DialogTitle>
          <DialogDescription>
            Complete el formulario para crear un nuevo evento en el calendario.
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form 
            onSubmit={(e) => {
              e.preventDefault(); // Prevenir el comportamiento por defecto
              console.log("Submit del formulario detectado");
              // Validar manualmente el formulario
              form.trigger().then(isValid => {
                console.log("Validación del formulario:", isValid ? "válido" : "inválido");
                if (isValid) {
                  console.log("Formulario válido, ejecutando onSubmit con:", form.getValues());
                  onSubmit(form.getValues());
                } else {
                  console.log("Errores de validación:", form.formState.errors);
                  toast({
                    title: "Error de validación",
                    description: "Por favor complete todos los campos requeridos",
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
                      value={field.value || "workshop"}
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
                      />
                    </FormControl>
                    <FormDescription>
                      Número máximo de participantes
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            {/* Modo Virtual/Presencial */}
            <div className="grid md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="isVirtual"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Evento Virtual</FormLabel>
                      <FormDescription>
                        {field.value ? "Este evento se realizará de forma virtual" : "Este evento se realizará de forma presencial"}
                      </FormDescription>
                    </div>
                  </FormItem>
                )}
              />
              
              {isVirtual ? (
                <FormField
                  control={form.control}
                  name="virtualLink"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Enlace Virtual</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="https://..."
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>
                        Enlace para acceder al evento virtual
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : (
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ubicación *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Dirección del evento"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>
            
            {/* CIT Center y Color */}
            <div className="grid md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="citCenterId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Centro CIT Organizador</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        // Si el valor es "0", significa NODO (null en la base de datos)
                        const parsedValue = value === "0" ? null : parseInt(value);
                        field.onChange(parsedValue);
                      }}
                      value={field.value?.toString() || "0"}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="NODO (Principal)" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="0">NODO (Principal)</SelectItem>
                        {citCenters?.map((center) => (
                          <SelectItem key={center.id} value={center.id.toString()}>
                            {center.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Seleccione NODO para eventos del nodo principal
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="color"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Color del Evento</FormLabel>
                    <Select 
                      onValueChange={field.onChange} 
                      value={field.value || "#4338ca"}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccione un color">
                            <div className="flex items-center">
                              <span 
                                className="w-4 h-4 rounded-full mr-2"
                                style={{ backgroundColor: field.value || "#4338ca" }}
                              />
                              {eventColors.find(c => c.value === field.value)?.name || "Principal"}
                            </div>
                          </SelectValue>
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {eventColors.map((color) => (
                          <SelectItem key={color.value} value={color.value}>
                            <div className="flex items-center">
                              <span 
                                className="w-4 h-4 rounded-full mr-2"
                                style={{ backgroundColor: color.value }}
                              />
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
            </div>
            
            <DialogFooter className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={eventMutation.isPending}
              >
                <X className="h-4 w-4 mr-2" />
                Cancelar
              </Button>
              
              <Button 
                type="submit" 
                disabled={eventMutation.isPending}
              >
                {eventMutation.isPending ? (
                  <>Creando evento...</>
                ) : (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Crear Evento
                  </>
                )}
              </Button>
              
              {/* Botón alternativo para envío directo */}
              <Button 
                type="button" 
                disabled={eventMutation.isPending}
                onClick={() => {
                  console.log("Botón alternativo presionado");
                  form.trigger().then(isValid => {
                    if (isValid) {
                      const formData = form.getValues();
                      console.log("Enviando datos directamente:", formData);
                      onSubmit(formData);
                    } else {
                      console.error("Formulario inválido:", form.formState.errors);
                      toast({
                        title: "Error de validación",
                        description: "Por favor complete todos los campos requeridos",
                        variant: "destructive",
                      });
                    }
                  });
                }}
                variant="secondary"
              >
                Crear Evento (Alternativo)
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}