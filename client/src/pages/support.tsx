import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  HelpCircleIcon, 
  FileQuestionIcon, 
  MessageCircleIcon, 
  MailIcon,
  PhoneIcon,
  SendIcon,
  SearchIcon,
  TicketIcon,
  ClipboardCheckIcon,
  AlertCircleIcon,
  CheckCircleIcon,
  TimerIcon,
  ClockIcon
} from "lucide-react";

// Esquema Zod para el formulario de ticket de soporte
const supportTicketSchema = z.object({
  contactInfo: z.string().email("Debe proporcionar un correo electrónico válido"),
  channel: z.enum(["app_form", "email", "chat", "phone_call", "other"], {
    required_error: "Por favor seleccione un canal de contacto",
  }),
  query: z.string().min(10, "La consulta debe tener al menos 10 caracteres"),
  status: z.enum(["nuevo", "asignado", "en_progreso", "en_espera_usuario", "resuelto", "cerrado"])
    .default("nuevo").optional(),
});

// Tipos para los datos del ticket y respuesta de la API
type SupportTicket = {
  id: number;
  ticketId: string;
  contactInfo: string;
  channel: string;
  query: string;
  status: string;
  createdAt: string;
  firstResponseAt: string | null;
  resolvedAt: string | null;
  firstContactResolution: boolean;
  assignedTo: number | null;
  resolutionNotes: string | null;
  tags: string[];
};

// Función para obtener el color del badge según el estado del ticket
const getStatusColor = (status: string) => {
  switch (status) {
    case 'nuevo':
      return 'bg-blue-100 text-blue-800';
    case 'asignado':
      return 'bg-purple-100 text-purple-800';
    case 'en_progreso':
      return 'bg-yellow-100 text-yellow-800';
    case 'en_espera_usuario':
      return 'bg-orange-100 text-orange-800';
    case 'resuelto':
      return 'bg-green-100 text-green-800';
    case 'cerrado':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

// Función para obtener el nombre legible del estado del ticket
const getStatusName = (status: string) => {
  switch (status) {
    case 'nuevo':
      return 'Nuevo';
    case 'asignado':
      return 'Asignado';
    case 'en_progreso':
      return 'En progreso';
    case 'en_espera_usuario':
      return 'Esperando tu respuesta';
    case 'resuelto':
      return 'Resuelto';
    case 'cerrado':
      return 'Cerrado';
    default:
      return status;
  }
};

// Lista de preguntas frecuentes
const faqs = [
  {
    question: "¿Cómo puedo crear un nuevo proyecto?",
    answer: "Para crear un nuevo proyecto, debes ir a la sección 'Proyectos' y hacer clic en el botón 'Crear Proyecto'. Completa el formulario con la información requerida como nombre, descripción, responsable, fechas y estado. Una vez completado, haz clic en 'Guardar' para registrar el proyecto en el sistema."
  },
  {
    question: "¿Cómo registro un nuevo stakeholder?",
    answer: "Para registrar un nuevo stakeholder, ve a la sección 'Gobernanza' y selecciona la pestaña 'Stakeholders'. Haz clic en 'Añadir Stakeholder' y completa el formulario con la información necesaria como nombre, tipo, persona de contacto y datos de contacto. Una vez completado, haz clic en 'Registrar' para añadir el stakeholder al sistema."
  },
  {
    question: "¿Cómo puedo visualizar todos los municipios en el mapa?",
    answer: "En la sección 'Territorio', encontrarás el mapa interactivo. Por defecto, se muestran los Centros CIT. Para visualizar todos los municipios, utiliza los botones de filtro ubicados en la parte superior del mapa y activa la opción 'Municipios'. Puedes combinar diferentes capas para visualizar múltiples elementos simultáneamente."
  },
  {
    question: "¿Cómo creo un evento y gestiono las inscripciones?",
    answer: "Para crear un evento, ve a la sección 'Eventos' y haz clic en 'Crear Evento'. Completa la información requerida como título, descripción, fecha, ubicación, etc. Una vez creado, el evento aparecerá en el calendario y estará disponible para inscripciones. Puedes gestionar las inscripciones desde la página de detalles del evento, donde verás una lista de participantes inscritos."
  },
  {
    question: "¿Cómo puedo descargar informes de evaluación?",
    answer: "En la sección 'Evaluación y Monitoreo', encontrarás diversas visualizaciones de datos. Para descargar informes, busca el botón 'Exportar Reportes' en la parte superior de la página. Selecciona el tipo de informe que deseas (trimestral, anual, por proyecto, etc.) y el formato de descarga (PDF, Excel). El sistema generará el informe y comenzará la descarga automáticamente."
  },
  {
    question: "¿Cómo subo documentos al sistema?",
    answer: "Para subir documentos, ve a la sección 'Documentos' y haz clic en 'Subir Documento'. Se abrirá un formulario donde debes completar el título, descripción y tipo de documento. Luego, selecciona el archivo desde tu dispositivo y haz clic en 'Guardar'. El documento estará disponible para todos los usuarios según sus permisos de acceso."
  },
  {
    question: "¿Quién puede acceder a la información de mi Centro CIT?",
    answer: "El acceso a la información se gestiona mediante un sistema de roles y permisos. Por defecto, solo los usuarios registrados pueden acceder a la plataforma, y el nivel de acceso varía según el rol asignado (administrador, gestor, usuario). Los administradores pueden configurar permisos específicos para usuarios individuales o grupos desde la sección de administración."
  },
  {
    question: "He olvidado mi contraseña, ¿cómo puedo recuperarla?",
    answer: "Si has olvidado tu contraseña, haz clic en el enlace 'Olvidé mi contraseña' en la página de inicio de sesión. Se te pedirá que introduzcas tu dirección de correo electrónico. Recibirás un correo con instrucciones para restablecer tu contraseña mediante un enlace temporal que estará activo durante 24 horas."
  }
];

export default function Support() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [ticketCreated, setTicketCreated] = useState<SupportTicket | null>(null);
  const [viewTicket, setViewTicket] = useState<string>("");
  const { user } = useAuth();
  const { toast } = useToast();
  
  // Formulario de ticket con zod validation
  const form = useForm<z.infer<typeof supportTicketSchema>>({
    resolver: zodResolver(supportTicketSchema),
    defaultValues: {
      contactInfo: user?.email || "",
      channel: "app_form",
      query: "",
      status: "nuevo"
    },
  });
  
  // Actualizar el email si el usuario inicia sesión
  useEffect(() => {
    if (user?.email) {
      form.setValue("contactInfo", user.email);
    }
  }, [user, form]);

  // Crear un ticket
  const createTicketMutation = useMutation<
    SupportTicket, 
    Error, 
    z.infer<typeof supportTicketSchema>
  >({
    mutationFn: async (data) => {
      const response = await fetch('/api/support/tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error('Error al crear el ticket');
      }
      
      const result = await response.json();
      return result as SupportTicket;
    },
    onSuccess: (data) => {
      toast({
        title: "Ticket creado correctamente",
        description: `Tu número de ticket es: ${data.ticketId}`,
      });
      setTicketCreated(data);
      form.reset();
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Error al crear el ticket",
        description: "Ha ocurrido un error. Por favor intenta nuevamente.",
      });
    }
  });

  // Consultar un ticket
  const { data: ticketData, isLoading: isLoadingTicket } = useQuery<SupportTicket>({
    queryKey: ['/api/support/tickets/code', viewTicket],
    queryFn: async () => {
      if (!viewTicket.trim()) {
        return null;
      }
      const response = await fetch(`/api/support/tickets/code/${viewTicket}`);
      if (!response.ok) {
        throw new Error('Error al consultar el ticket');
      }
      return response.json();
    },
    enabled: viewTicket.length > 0,
  });
  
  // Función para enviar formulario
  const onSubmit = async (data: z.infer<typeof supportTicketSchema>) => {
    createTicketMutation.mutate(data);
  };

  // Manejar búsqueda de ticket
  const handleTicketSearch = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Solo intentar buscar si hay un código de ticket ingresado
    if (viewTicket.trim().length > 0) {
      // El query se activará automáticamente
    } else {
      toast({
        variant: "destructive",
        title: "Código de ticket requerido",
        description: "Por favor, ingrese un código de ticket válido",
      });
    }
  };
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Filtrar preguntas frecuentes según la búsqueda
  const filteredFaqs = faqs.filter(faq => 
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col overflow-y-auto bg-background">
        <Header onToggleSidebar={toggleSidebar} />
        
        <div className="p-4 md:p-6 space-y-6 flex-1">
          <Tabs defaultValue="faq" className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="faq">Preguntas Frecuentes</TabsTrigger>
              <TabsTrigger value="contact">Contacto</TabsTrigger>
              <TabsTrigger value="resources">Recursos</TabsTrigger>
            </TabsList>
            
            {/* Pestaña de Preguntas Frecuentes */}
            <TabsContent value="faq">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle>Preguntas Frecuentes</CardTitle>
                  <CardDescription>Encuentra respuestas rápidas a las dudas más comunes</CardDescription>
                  
                  <div className="relative mt-4">
                    <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 h-4 w-4" />
                    <Input 
                      placeholder="Buscar en las preguntas frecuentes..." 
                      className="pl-10"
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  {filteredFaqs.length > 0 ? (
                    <Accordion type="single" collapsible className="w-full">
                      {filteredFaqs.map((faq, index) => (
                        <AccordionItem key={index} value={`item-${index}`}>
                          <AccordionTrigger className="text-left">
                            {faq.question}
                          </AccordionTrigger>
                          <AccordionContent className="text-neutral-600">
                            {faq.answer}
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  ) : (
                    <div className="text-center py-12">
                      <FileQuestionIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-neutral-800 mb-1">No se encontraron resultados</h3>
                      <p className="text-neutral-500">No hay preguntas frecuentes que coincidan con "{searchQuery}"</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Pestaña de Contacto */}
            <TabsContent value="contact">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2">
                  <Tabs defaultValue="createTicket">
                    <TabsList className="mb-4">
                      <TabsTrigger value="createTicket">Crear ticket de soporte</TabsTrigger>
                      <TabsTrigger value="checkTicket">Consultar estado</TabsTrigger>
                    </TabsList>
                    
                    {/* Crear nuevo ticket */}
                    <TabsContent value="createTicket">
                      {!ticketCreated ? (
                        <Card>
                          <CardHeader>
                            <CardTitle>Contacta con Soporte</CardTitle>
                            <CardDescription>
                              Rellena el formulario y te responderemos lo antes posible. Recibirás un código de seguimiento para consultar el estado.
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <Form {...form}>
                              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                <FormField
                                  control={form.control}
                                  name="contactInfo"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>Correo electrónico</FormLabel>
                                      <FormControl>
                                        <Input
                                          placeholder="correo@ejemplo.com"
                                          type="email"
                                          {...field}
                                        />
                                      </FormControl>
                                      <FormDescription>
                                        Te enviaremos actualizaciones sobre tu solicitud a este correo.
                                      </FormDescription>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                
                                <FormField
                                  control={form.control}
                                  name="channel"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>Canal de contacto preferido</FormLabel>
                                      <Select
                                        onValueChange={field.onChange}
                                        defaultValue={field.value}
                                      >
                                        <FormControl>
                                          <SelectTrigger>
                                            <SelectValue placeholder="Selecciona un canal" />
                                          </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                          <SelectItem value="app_form">Formulario web</SelectItem>
                                          <SelectItem value="email">Correo electrónico</SelectItem>
                                          <SelectItem value="chat">Chat en línea</SelectItem>
                                          <SelectItem value="phone_call">Llamada telefónica</SelectItem>
                                          <SelectItem value="other">Otro</SelectItem>
                                        </SelectContent>
                                      </Select>
                                      <FormDescription>
                                        Indícanos cómo prefieres que te contactemos.
                                      </FormDescription>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                
                                <FormField
                                  control={form.control}
                                  name="query"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>Consulta</FormLabel>
                                      <FormControl>
                                        <Textarea
                                          placeholder="Describe detalladamente tu consulta o problema..."
                                          rows={5}
                                          {...field}
                                        />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                
                                <Button 
                                  type="submit" 
                                  className="w-full md:w-auto"
                                  disabled={createTicketMutation.isPending}
                                >
                                  {createTicketMutation.isPending ? (
                                    <>Enviando...</>
                                  ) : (
                                    <>
                                      <TicketIcon className="h-4 w-4 mr-2" />
                                      Enviar solicitud
                                    </>
                                  )}
                                </Button>
                              </form>
                            </Form>
                          </CardContent>
                        </Card>
                      ) : (
                        <Card>
                          <CardHeader>
                            <div className="mb-2 flex justify-center">
                              <div className="rounded-full bg-green-100 p-3">
                                <CheckCircleIcon className="h-8 w-8 text-green-600" />
                              </div>
                            </div>
                            <CardTitle className="text-center">Solicitud Enviada Correctamente</CardTitle>
                            <CardDescription className="text-center">
                              Gracias por contactar con nosotros. Hemos recibido tu solicitud y te responderemos lo antes posible.
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <div className="border rounded-lg p-4 mb-4 bg-muted/30">
                              <div className="space-y-2">
                                <div className="grid grid-cols-3">
                                  <span className="text-sm font-medium">Código de ticket:</span>
                                  <span className="text-sm col-span-2 font-bold">{ticketCreated.ticketId}</span>
                                </div>
                                <div className="grid grid-cols-3">
                                  <span className="text-sm font-medium">Estado:</span>
                                  <span className="col-span-2">
                                    <Badge className={getStatusColor(ticketCreated.status)}>
                                      {getStatusName(ticketCreated.status)}
                                    </Badge>
                                  </span>
                                </div>
                                <div className="grid grid-cols-3">
                                  <span className="text-sm font-medium">Fecha de creación:</span>
                                  <span className="text-sm col-span-2">
                                    {new Date(ticketCreated.createdAt).toLocaleDateString('es-ES', {
                                      day: '2-digit', 
                                      month: '2-digit', 
                                      year: 'numeric', 
                                      hour: '2-digit', 
                                      minute: '2-digit'
                                    })}
                                  </span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="text-center space-y-4">
                              <p className="text-sm text-muted-foreground">
                                Guarda este código para hacer seguimiento a tu solicitud. También hemos enviado esta información a tu correo electrónico.
                              </p>
                              
                              <Button variant="outline" onClick={() => setTicketCreated(null)}>
                                Crear nueva solicitud
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      )}
                    </TabsContent>
                    
                    {/* Consultar ticket */}
                    <TabsContent value="checkTicket">
                      <Card>
                        <CardHeader>
                          <CardTitle>Consulta el estado de tu solicitud</CardTitle>
                          <CardDescription>
                            Introduce el código de ticket que recibiste al crear tu solicitud.
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <form onSubmit={handleTicketSearch} className="space-y-4">
                            <div className="flex space-x-2">
                              <Input
                                placeholder="Ej: CITGS-1234"
                                value={viewTicket}
                                onChange={(e) => setViewTicket(e.target.value)}
                                className="flex-1"
                              />
                              <Button type="submit">
                                <SearchIcon className="h-4 w-4 mr-2" />
                                Buscar
                              </Button>
                            </div>
                          </form>
                          
                          {viewTicket && isLoadingTicket && (
                            <div className="text-center py-8">
                              <p>Cargando información del ticket...</p>
                            </div>
                          )}
                          
                          {viewTicket && !isLoadingTicket && !ticketData && (
                            <div className="text-center py-8">
                              <AlertCircleIcon className="h-12 w-12 text-orange-400 mx-auto mb-4" />
                              <h3 className="text-lg font-medium mb-1">Ticket no encontrado</h3>
                              <p className="text-muted-foreground">
                                No encontramos ningún ticket con el código {viewTicket}. Por favor, verifica el código e inténtalo de nuevo.
                              </p>
                            </div>
                          )}
                          
                          {viewTicket && !isLoadingTicket && ticketData && (
                            <div className="mt-6 space-y-6">
                              <div className="border rounded-lg overflow-hidden">
                                <div className="bg-muted/30 px-4 py-3 border-b">
                                  <div className="flex items-center justify-between">
                                    <h3 className="font-medium">Detalles del ticket</h3>
                                    <Badge className={getStatusColor(ticketData.status)}>
                                      {getStatusName(ticketData.status)}
                                    </Badge>
                                  </div>
                                </div>
                                <div className="p-4 space-y-3">
                                  <div className="grid grid-cols-3 gap-1">
                                    <span className="text-sm font-medium">Código:</span>
                                    <span className="text-sm col-span-2">{ticketData.ticketId}</span>
                                  </div>
                                  <div className="grid grid-cols-3 gap-1">
                                    <span className="text-sm font-medium">Creado:</span>
                                    <span className="text-sm col-span-2">
                                      {new Date(ticketData.createdAt).toLocaleDateString('es-ES', {
                                        day: '2-digit', 
                                        month: '2-digit', 
                                        year: 'numeric', 
                                        hour: '2-digit', 
                                        minute: '2-digit'
                                      })}
                                    </span>
                                  </div>
                                  {ticketData.firstResponseAt && (
                                    <div className="grid grid-cols-3 gap-1">
                                      <span className="text-sm font-medium">Primera respuesta:</span>
                                      <span className="text-sm col-span-2">
                                        {new Date(ticketData.firstResponseAt).toLocaleDateString('es-ES', {
                                          day: '2-digit', 
                                          month: '2-digit', 
                                          year: 'numeric', 
                                          hour: '2-digit', 
                                          minute: '2-digit'
                                        })}
                                      </span>
                                    </div>
                                  )}
                                  {ticketData.resolvedAt && (
                                    <div className="grid grid-cols-3 gap-1">
                                      <span className="text-sm font-medium">Resuelto:</span>
                                      <span className="text-sm col-span-2">
                                        {new Date(ticketData.resolvedAt).toLocaleDateString('es-ES', {
                                          day: '2-digit', 
                                          month: '2-digit', 
                                          year: 'numeric', 
                                          hour: '2-digit', 
                                          minute: '2-digit'
                                        })}
                                      </span>
                                    </div>
                                  )}
                                  <Separator />
                                  <div className="space-y-2">
                                    <span className="text-sm font-medium">Consulta:</span>
                                    <p className="text-sm whitespace-pre-wrap bg-muted/30 p-3 rounded">
                                      {ticketData.query}
                                    </p>
                                  </div>
                                  {ticketData.resolutionNotes && (
                                    <div className="space-y-2">
                                      <span className="text-sm font-medium">Notas de resolución:</span>
                                      <p className="text-sm whitespace-pre-wrap bg-green-50 p-3 rounded border border-green-100">
                                        {ticketData.resolutionNotes}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </div>
                              
                              {ticketData.status === "resuelto" && (
                                <div className="flex justify-center">
                                  <Button variant="ghost" onClick={() => setViewTicket("")}>
                                    Cerrar detalles
                                  </Button>
                                </div>
                              )}
                              
                              {ticketData.status === "en_espera_usuario" && (
                                <Card className="border-orange-200 bg-orange-50">
                                  <CardContent className="p-4">
                                    <div className="flex items-start">
                                      <AlertCircleIcon className="h-5 w-5 text-orange-500 mr-2 flex-shrink-0 mt-0.5" />
                                      <div>
                                        <h4 className="font-medium text-orange-800">Se requiere tu atención</h4>
                                        <p className="text-sm text-orange-700">
                                          Nuestro equipo de soporte está esperando información adicional de tu parte.
                                          Por favor, responde al correo electrónico que te hemos enviado.
                                        </p>
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                              )}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </TabsContent>
                  </Tabs>
                </div>
                
                <div>
                  <Card>
                    <CardHeader>
                      <CardTitle>Información de Contacto</CardTitle>
                      <CardDescription>Otras vías para comunicarte con nosotros</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h3 className="font-medium flex items-center">
                          <MailIcon className="h-4 w-4 text-primary mr-2" />
                          Correo electrónico
                        </h3>
                        <p className="text-sm text-neutral-600 mt-1">soporte@citgest.org</p>
                      </div>
                      
                      <div>
                        <h3 className="font-medium flex items-center">
                          <PhoneIcon className="h-4 w-4 text-primary mr-2" />
                          Teléfono
                        </h3>
                        <p className="text-sm text-neutral-600 mt-1">+34 900 123 456</p>
                        <p className="text-xs text-neutral-500">Lunes a Viernes: 9:00 - 18:00</p>
                      </div>
                      
                      <Separator />
                      
                      <div>
                        <h3 className="font-medium flex items-center">
                          <ClockIcon className="h-4 w-4 text-primary mr-2" />
                          Tiempo de respuesta
                        </h3>
                        <p className="text-sm text-neutral-600 mt-1">Respondemos en menos de 24 horas en días laborables.</p>
                      </div>
                      
                      <div>
                        <h3 className="font-medium flex items-center">
                          <MessageCircleIcon className="h-4 w-4 text-primary mr-2" />
                          Chat en vivo
                        </h3>
                        <p className="text-sm text-neutral-600 mt-1">Disponible para asistencia inmediata</p>
                        <Button variant="outline" size="sm" className="mt-2 w-full">
                          Iniciar chat
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>
            
            {/* Pestaña de Recursos */}
            <TabsContent value="resources">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Guías y manuales</CardTitle>
                    <CardDescription>Documentación detallada sobre el uso de la plataforma</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-start">
                      <div className="bg-primary/10 p-2 rounded mr-3">
                        <FileQuestionIcon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium">Manual de usuario</h3>
                        <p className="text-sm text-neutral-600 mb-1">Guía completa sobre todas las funcionalidades de CITGEST</p>
                        <Button variant="link" className="h-auto p-0 text-primary">Descargar PDF</Button>
                      </div>
                    </div>
                    
                    <div className="flex items-start">
                      <div className="bg-primary/10 p-2 rounded mr-3">
                        <FileQuestionIcon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium">Guía rápida de inicio</h3>
                        <p className="text-sm text-neutral-600 mb-1">Primeros pasos para comenzar a utilizar la plataforma</p>
                        <Button variant="link" className="h-auto p-0 text-primary">Descargar PDF</Button>
                      </div>
                    </div>
                    
                    <div className="flex items-start">
                      <div className="bg-primary/10 p-2 rounded mr-3">
                        <FileQuestionIcon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium">Administración de proyectos</h3>
                        <p className="text-sm text-neutral-600 mb-1">Cómo gestionar proyectos de manera efectiva</p>
                        <Button variant="link" className="h-auto p-0 text-primary">Descargar PDF</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Tutoriales en video</CardTitle>
                    <CardDescription>Aprende visualmente cómo usar las funcionalidades de CITGEST</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-start">
                      <div className="bg-secondary/10 p-2 rounded mr-3">
                        <HelpCircleIcon className="h-5 w-5 text-secondary" />
                      </div>
                      <div>
                        <h3 className="font-medium">Introducción a CITGEST</h3>
                        <p className="text-sm text-neutral-600 mb-1">Visión general de la plataforma y sus módulos</p>
                        <Button variant="link" className="h-auto p-0 text-secondary">Ver video (5:32)</Button>
                      </div>
                    </div>
                    
                    <div className="flex items-start">
                      <div className="bg-secondary/10 p-2 rounded mr-3">
                        <HelpCircleIcon className="h-5 w-5 text-secondary" />
                      </div>
                      <div>
                        <h3 className="font-medium">Gestión de stakeholders</h3>
                        <p className="text-sm text-neutral-600 mb-1">Cómo registrar y administrar stakeholders</p>
                        <Button variant="link" className="h-auto p-0 text-secondary">Ver video (3:47)</Button>
                      </div>
                    </div>
                    
                    <div className="flex items-start">
                      <div className="bg-secondary/10 p-2 rounded mr-3">
                        <HelpCircleIcon className="h-5 w-5 text-secondary" />
                      </div>
                      <div>
                        <h3 className="font-medium">Análisis territorial</h3>
                        <p className="text-sm text-neutral-600 mb-1">Uso del mapa interactivo y visualización de datos</p>
                        <Button variant="link" className="h-auto p-0 text-secondary">Ver video (4:21)</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
        
        <Footer />
      </main>
    </div>
  );
}
