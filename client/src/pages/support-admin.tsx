import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { SupportTicket } from "@shared/schema";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { usePermissions } from "@/hooks/use-permissions";
import { 
  SearchIcon, 
  MoreVerticalIcon, 
  FilterIcon, 
  RefreshCcwIcon,
  ClipboardListIcon,
  AlertCircleIcon,
  UserIcon,
  CalendarIcon,
  TagIcon,
  ThumbsUpIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  PhoneIcon,
  MailIcon,
  MessageSquareIcon,
  HelpCircleIcon
} from "lucide-react";

// Función de utilidad para obtener el color del badge según el estado
const getStatusBadgeVariant = (status: string) => {
  switch(status) {
    case 'nuevo': return 'default';
    case 'asignado': return 'secondary';
    case 'en_progreso': return 'info';
    case 'en_espera_usuario': return 'warning';
    case 'resuelto': return 'success';
    case 'cerrado': return 'outline';
    default: return 'default';
  }
};

// Función de utilidad para obtener el nombre legible del estado
const getStatusName = (status: string) => {
  switch(status) {
    case 'nuevo': return 'Nuevo';
    case 'asignado': return 'Asignado';
    case 'en_progreso': return 'En progreso';
    case 'en_espera_usuario': return 'Esperando usuario';
    case 'resuelto': return 'Resuelto';
    case 'cerrado': return 'Cerrado';
    default: return status;
  }
};

// Función de utilidad para obtener el icono del canal
const getChannelIcon = (channel: string) => {
  switch(channel) {
    case 'app_form': return <ClipboardListIcon className="h-4 w-4" />;
    case 'email': return <MailIcon className="h-4 w-4" />;
    case 'chat': return <MessageSquareIcon className="h-4 w-4" />;
    case 'phone_call': return <PhoneIcon className="h-4 w-4" />;
    default: return <HelpCircleIcon className="h-4 w-4" />;
  }
};

// Función de utilidad para obtener el nombre legible del canal
const getChannelName = (channel: string) => {
  switch(channel) {
    case 'app_form': return 'Formulario web';
    case 'email': return 'Correo electrónico';
    case 'chat': return 'Chat';
    case 'phone_call': return 'Llamada telefónica';
    case 'other': return 'Otro';
    default: return channel;
  }
};

// Interfaz para formulario de edición
interface TicketFormData {
  status: string;
  assignedTo: number | null;
  resolutionNotes: string | null;
  firstContactResolution: boolean;
}

export default function SupportAdmin() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [channelFilter, setChannelFilter] = useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [formData, setFormData] = useState<TicketFormData>({
    status: '',
    assignedTo: null,
    resolutionNotes: '',
    firstContactResolution: false
  });
  
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { can } = usePermissions();
  
  // Consulta para obtener tickets con filtros
  const { data: tickets, isLoading, refetch } = useQuery<SupportTicket[]>({
    queryKey: ['/api/support/tickets', statusFilter, channelFilter],
    queryFn: async () => {
      let url = '/api/support/tickets';
      const params = new URLSearchParams();
      
      if (statusFilter) {
        params.append('status', statusFilter);
      }
      
      if (channelFilter) {
        params.append('channel', channelFilter);
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Error al cargar tickets');
      }
      return response.json();
    }
  });

  // Mutación para actualizar un ticket
  const updateTicketMutation = useMutation({
    mutationFn: async ({id, ticketData}: {id: number, ticketData: Partial<SupportTicket>}) => {
      const response = await fetch(`/api/support/tickets/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(ticketData),
      });
      
      if (!response.ok) {
        throw new Error('Error al actualizar el ticket');
      }
      
      return response.json();
    },
    onSuccess: () => {
      // Invalidar consulta para obtener datos actualizados
      queryClient.invalidateQueries({queryKey: ['/api/support/tickets']});
      setIsEditDialogOpen(false);
      setSelectedTicket(null);
      
      toast({
        title: "Ticket actualizado",
        description: "El ticket se ha actualizado correctamente.",
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: `No se pudo actualizar el ticket: ${error.message}`,
      });
    }
  });

  // Consulta para obtener métricas de tiempo de respuesta
  const { data: responseTimeMetrics, isLoading: loadingResponseTime } = useQuery({
    queryKey: ['/api/monitoring/support/response-time'],
    queryFn: async () => {
      const response = await fetch('/api/monitoring/support/response-time');
      if (!response.ok) {
        throw new Error('Error al cargar métricas de tiempo de respuesta');
      }
      return response.json();
    }
  });

  // Consulta para obtener métricas de FCR
  const { data: fcrMetrics, isLoading: loadingFCR } = useQuery({
    queryKey: ['/api/monitoring/support/first-contact-resolution'],
    queryFn: async () => {
      const response = await fetch('/api/monitoring/support/first-contact-resolution');
      if (!response.ok) {
        throw new Error('Error al cargar métricas de FCR');
      }
      return response.json();
    }
  });

  // Consulta para obtener métricas de tickets por canal
  const { data: channelMetrics, isLoading: loadingChannelMetrics } = useQuery<Record<string, number>>({
    queryKey: ['/api/monitoring/support/tickets-by-channel'],
    queryFn: async () => {
      const response = await fetch('/api/monitoring/support/tickets-by-channel');
      if (!response.ok) {
        throw new Error('Error al cargar métricas de tickets por canal');
      }
      return response.json();
    }
  });

  // Efecto para inicializar el formulario cuando se selecciona un ticket
  useEffect(() => {
    if (selectedTicket) {
      setFormData({
        status: selectedTicket.status,
        assignedTo: selectedTicket.assignedTo,
        resolutionNotes: selectedTicket.resolutionNotes,
        firstContactResolution: selectedTicket.firstContactResolution || false
      });
    }
  }, [selectedTicket]);

  // Manejar cambios en el formulario
  const handleFormChange = (field: keyof TicketFormData, value: any) => {
    setFormData({
      ...formData,
      [field]: value
    });
  };

  // Manejar envío del formulario
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;

    const ticketData: Partial<SupportTicket> = { ...formData };
    
    // Si se marca como resuelto y es primera vez, establecer resolvedAt
    if (
      (formData.status === 'resuelto' || formData.status === 'cerrado') && 
      selectedTicket.status !== 'resuelto' && 
      selectedTicket.status !== 'cerrado' && 
      !selectedTicket.resolvedAt
    ) {
      ticketData.resolvedAt = new Date();
    }
    
    // Si se asigna a un agente por primera vez, establecer firstResponseAt
    if (
      formData.assignedTo && 
      !selectedTicket.assignedTo && 
      !selectedTicket.firstResponseAt
    ) {
      ticketData.firstResponseAt = new Date();
    }
    
    updateTicketMutation.mutate({
      id: selectedTicket.id,
      ticketData
    });
  };

  // Filtrar tickets por término de búsqueda
  const filteredTickets = tickets?.filter(ticket => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    return (
      ticket.ticketId.toLowerCase().includes(searchLower) ||
      ticket.contactInfo.toLowerCase().includes(searchLower) ||
      ticket.query.toLowerCase().includes(searchLower) ||
      (ticket.resolutionNotes && ticket.resolutionNotes.toLowerCase().includes(searchLower))
    );
  });

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col overflow-y-auto bg-background">
        <Header onToggleSidebar={toggleSidebar} />
        
        <div className="p-4 md:p-6 space-y-6 flex-1">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <h1 className="text-2xl font-bold">Administración de Tickets de Soporte</h1>
            
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                <RefreshCcwIcon className="h-4 w-4 mr-1" />
                Actualizar
              </Button>
            </div>
          </div>
          
          {/* Métricas de soporte */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Tiempo de Respuesta</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingResponseTime ? (
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-full" />
                  </div>
                ) : (
                  <>
                    <div className="text-2xl font-bold">
                      {responseTimeMetrics?.averageResponseTimeHours.toFixed(1)}h
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {responseTimeMetrics?.percentWithin24h}% respondidos en menos de 24h
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Resolución al Primer Contacto</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingFCR ? (
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-full" />
                  </div>
                ) : (
                  <>
                    <div className="text-2xl font-bold">
                      {fcrMetrics?.fcrRate}%
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {fcrMetrics?.totalResolvedTickets} tickets resueltos en total
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Tickets por Canal</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingChannelMetrics ? (
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-full" />
                  </div>
                ) : (
                  <div className="text-sm space-y-1">
                    {channelMetrics && Object.entries(channelMetrics).map(([channel, count]) => (
                      <div key={channel} className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          {getChannelIcon(channel)}
                          <span>{getChannelName(channel)}</span>
                        </div>
                        <span className="font-semibold">{count as number}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          
          {/* Filtros y búsqueda */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 h-4 w-4" />
              <Input 
                placeholder="Buscar por ID, contacto o consulta..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="flex gap-2">
              <Select
                value={statusFilter || ""}
                onValueChange={(value) => setStatusFilter(value || null)}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filtrar por estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todos los estados</SelectItem>
                  <SelectItem value="nuevo">Nuevos</SelectItem>
                  <SelectItem value="asignado">Asignados</SelectItem>
                  <SelectItem value="en_progreso">En progreso</SelectItem>
                  <SelectItem value="en_espera_usuario">Esperando usuario</SelectItem>
                  <SelectItem value="resuelto">Resueltos</SelectItem>
                  <SelectItem value="cerrado">Cerrados</SelectItem>
                </SelectContent>
              </Select>
              
              <Select
                value={channelFilter || ""}
                onValueChange={(value) => setChannelFilter(value || null)}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filtrar por canal" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todos los canales</SelectItem>
                  <SelectItem value="app_form">Formulario web</SelectItem>
                  <SelectItem value="email">Correo electrónico</SelectItem>
                  <SelectItem value="chat">Chat</SelectItem>
                  <SelectItem value="phone_call">Llamada telefónica</SelectItem>
                  <SelectItem value="other">Otro</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {/* Tabla de tickets */}
          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-6 space-y-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex flex-col gap-2">
                      <Skeleton className="h-6 w-32" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  ))}
                </div>
              ) : filteredTickets && filteredTickets.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-4 font-medium text-sm">ID</th>
                        <th className="text-left p-4 font-medium text-sm">Contacto</th>
                        <th className="text-left p-4 font-medium text-sm">Canal</th>
                        <th className="text-left p-4 font-medium text-sm">Estado</th>
                        <th className="text-left p-4 font-medium text-sm">Creado</th>
                        <th className="text-left p-4 font-medium text-sm">FCR</th>
                        <th className="text-left p-4 font-medium text-sm">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTickets.map((ticket) => (
                        <tr key={ticket.id} className="border-b hover:bg-secondary/5">
                          <td className="p-4 text-sm font-medium">{ticket.ticketId}</td>
                          <td className="p-4 text-sm">{ticket.contactInfo}</td>
                          <td className="p-4 text-sm">
                            <div className="flex items-center gap-1">
                              {getChannelIcon(ticket.channel)}
                              <span>{getChannelName(ticket.channel)}</span>
                            </div>
                          </td>
                          <td className="p-4 text-sm">
                            <Badge variant={getStatusBadgeVariant(ticket.status) as any}>
                              {getStatusName(ticket.status)}
                            </Badge>
                          </td>
                          <td className="p-4 text-sm">
                            {new Date(ticket.createdAt).toLocaleDateString()}
                          </td>
                          <td className="p-4 text-sm">
                            {ticket.firstContactResolution ? (
                              <ThumbsUpIcon className="h-4 w-4 text-green-500" />
                            ) : (
                              <span className="text-neutral-400">-</span>
                            )}
                          </td>
                          <td className="p-4 text-sm">
                            <div className="flex items-center gap-2">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => {
                                  setSelectedTicket(ticket);
                                  setIsEditDialogOpen(true);
                                }}
                              >
                                Gestionar
                              </Button>
                              
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon">
                                    <MoreVerticalIcon className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                                  <DropdownMenuItem onClick={() => {
                                    setSelectedTicket(ticket);
                                    setIsEditDialogOpen(true);
                                  }}>
                                    Ver detalles
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => {
                                    updateTicketMutation.mutate({
                                      id: ticket.id,
                                      ticketData: {
                                        status: 'cerrado',
                                        resolvedAt: new Date()
                                      }
                                    });
                                  }}>
                                    Marcar como cerrado
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center">
                  <p className="text-neutral-500">No se encontraron tickets que coincidan con los filtros aplicados</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        
        <Footer />
      </main>
      
      {/* Diálogo para editar/gestionar ticket */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Gestionar Ticket #{selectedTicket?.ticketId}</DialogTitle>
            <DialogDescription>
              Actualice el estado y la información del ticket de soporte.
            </DialogDescription>
          </DialogHeader>
          
          {selectedTicket && (
            <form onSubmit={handleSubmit}>
              <div className="grid gap-6 py-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-medium mb-2">Información del ticket</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-neutral-500">ID:</span>
                        <span className="font-medium">{selectedTicket.ticketId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-500">Contacto:</span>
                        <span>{selectedTicket.contactInfo}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-500">Canal:</span>
                        <div className="flex items-center gap-1">
                          {getChannelIcon(selectedTicket.channel)}
                          <span>{getChannelName(selectedTicket.channel)}</span>
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-500">Creado:</span>
                        <span>{new Date(selectedTicket.createdAt).toLocaleString()}</span>
                      </div>
                      {selectedTicket.firstResponseAt && (
                        <div className="flex justify-between">
                          <span className="text-neutral-500">Primera respuesta:</span>
                          <span>{new Date(selectedTicket.firstResponseAt).toLocaleString()}</span>
                        </div>
                      )}
                      {selectedTicket.resolvedAt && (
                        <div className="flex justify-between">
                          <span className="text-neutral-500">Resuelto:</span>
                          <span>{new Date(selectedTicket.resolvedAt).toLocaleString()}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-medium mb-2">Consulta</h3>
                    <div className="p-3 bg-neutral-50 rounded-md text-sm border">
                      {selectedTicket.query}
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium block mb-1">Estado del ticket</label>
                    <Select
                      value={formData.status}
                      onValueChange={(value) => handleFormChange('status', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar estado" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="nuevo">Nuevo</SelectItem>
                        <SelectItem value="asignado">Asignado</SelectItem>
                        <SelectItem value="en_progreso">En progreso</SelectItem>
                        <SelectItem value="en_espera_usuario">Esperando usuario</SelectItem>
                        <SelectItem value="resuelto">Resuelto</SelectItem>
                        <SelectItem value="cerrado">Cerrado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium block mb-1">Asignado a</label>
                    <Select
                      value={formData.assignedTo?.toString() || ''}
                      onValueChange={(value) => handleFormChange('assignedTo', value ? Number(value) : null)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar agente" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">Sin asignar</SelectItem>
                        <SelectItem value="1">Admin</SelectItem>
                        <SelectItem value="2">Soporte 1</SelectItem>
                        <SelectItem value="3">Soporte 2</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="fcr"
                      checked={formData.firstContactResolution}
                      onChange={(e) => handleFormChange('firstContactResolution', e.target.checked)}
                      className="rounded border-gray-300"
                    />
                    <label htmlFor="fcr" className="text-sm font-medium">
                      Resuelto en primer contacto (FCR)
                    </label>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium block mb-1">Notas de resolución</label>
                    <Textarea
                      placeholder="Describe las acciones realizadas o la solución proporcionada..."
                      value={formData.resolutionNotes || ''}
                      onChange={(e) => handleFormChange('resolutionNotes', e.target.value)}
                      rows={4}
                    />
                  </div>
                </div>
              </div>
              
              <DialogFooter>
                <Button 
                  variant="outline" 
                  type="button" 
                  onClick={() => setIsEditDialogOpen(false)}
                >
                  Cancelar
                </Button>
                <Button 
                  type="submit" 
                  disabled={updateTicketMutation.isPending}
                >
                  {updateTicketMutation.isPending ? 'Guardando...' : 'Guardar cambios'}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}