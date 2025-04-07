import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { usePermissions } from "@/hooks/use-permissions";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

// Componentes UI
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

// Íconos
import {
  CalendarIcon,
  PlusIcon,
  TrashIcon,
  PencilIcon,
  CheckIcon,
  XIcon,
  AlertCircleIcon,
  MapPinIcon,
  UsersIcon,
  ClipboardListIcon,
  SearchIcon,
} from "lucide-react";

// Utilidades
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

// Componentes Layout
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Footer } from "@/components/layout/footer";

// Interfaces
interface CitCenter {
  id: number;
  name: string;
  municipalityId: number;
  location: string;
  description: string;
}

interface CitAction {
  id: number;
  citCenterId: number | null;
  title: string;
  startDate: string;
  endDate?: string;
  objective: string;
  participants: string;
  description: string;
  results: string | null;
  createdAt: string;
  updatedAt: string;
}

// Esquema de validación para formulario
const actionFormSchema = z.object({
  title: z.string().min(3, "El título debe tener al menos 3 caracteres"),
  citCenterId: z.string().optional(),
  startDate: z.date(),
  endDate: z.date().optional(),
  objective: z.string().min(5, "El objetivo debe tener al menos 5 caracteres"),
  participants: z.string().min(3, "Los participantes deben tener al menos 3 caracteres"),
  description: z.string().min(10, "La descripción debe tener al menos 10 caracteres"),
  results: z.string().optional()
});

type ActionFormValues = z.infer<typeof actionFormSchema>;

export default function CitActionsPage() {
  const { hasRole } = usePermissions();
  const { toast } = useToast();

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState<CitAction | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Consulta para obtener acciones CIT
  const { data: actions, isLoading, refetch } = useQuery<CitAction[]>({
    queryKey: ['/api/cit-actions'],
    enabled: hasRole(['admin', 'manager', 'coordinator', 'collaborator'])
  });

  // Consulta para obtener centros CIT
  const { data: centers } = useQuery<CitCenter[]>({
    queryKey: ['/api/cit-centers'],
    enabled: hasRole(['admin', 'manager', 'coordinator', 'collaborator'])
  });

  // Mutación para crear una nueva acción CIT
  const createActionMutation = useMutation({
    mutationFn: async (data: ActionFormValues) => {
      // Convertir formData a la estructura esperada por la API
      const actionData = {
        ...data,
        citCenterId: data.citCenterId && data.citCenterId !== "0" ? Number(data.citCenterId) : null,
        startDate: data.startDate.toISOString().split('T')[0], // Formato YYYY-MM-DD
        endDate: data.endDate ? data.endDate.toISOString().split('T')[0] : null,
        results: data.results || null
      };
      
      return apiRequest('/api/cit-actions', 'POST', actionData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cit-actions'] });
      setIsCreateDialogOpen(false);
      toast({
        title: "Acción creada",
        description: "La acción CIT se ha creado correctamente",
        variant: "default",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "No se pudo crear la acción CIT. Por favor, inténtalo de nuevo.",
        variant: "destructive",
      });
      console.error("Error al crear la acción:", error);
    },
  });

  // Mutación para actualizar una acción CIT
  const updateActionMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number, data: ActionFormValues }) => {
      // Convertir formData a la estructura esperada por la API
      const actionData = {
        ...data,
        citCenterId: data.citCenterId && data.citCenterId !== "0" ? Number(data.citCenterId) : null,
        startDate: data.startDate.toISOString().split('T')[0], // Formato YYYY-MM-DD
        endDate: data.endDate ? data.endDate.toISOString().split('T')[0] : null,
        results: data.results || null
      };
      
      return apiRequest(`/api/cit-actions/${id}`, 'PUT', actionData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cit-actions'] });
      setIsEditDialogOpen(false);
      toast({
        title: "Acción actualizada",
        description: "La acción CIT se ha actualizado correctamente",
        variant: "default",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "No se pudo actualizar la acción CIT. Por favor, inténtalo de nuevo.",
        variant: "destructive",
      });
      console.error("Error al actualizar la acción:", error);
    },
  });

  // Mutación para eliminar una acción CIT
  const deleteActionMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest(`/api/cit-actions/${id}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cit-actions'] });
      setIsDeleteDialogOpen(false);
      toast({
        title: "Acción eliminada",
        description: "La acción CIT se ha eliminado correctamente",
        variant: "default",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "No se pudo eliminar la acción CIT. Por favor, inténtalo de nuevo.",
        variant: "destructive",
      });
      console.error("Error al eliminar la acción:", error);
    },
  });

  // Formulario para crear acciones
  const createForm = useForm<ActionFormValues>({
    resolver: zodResolver(actionFormSchema),
    defaultValues: {
      title: "",
      citCenterId: undefined,
      startDate: new Date(),
      endDate: undefined,
      objective: "",
      participants: "",
      description: "",
      results: ""
    }
  });

  // Formulario para editar acciones
  const editForm = useForm<ActionFormValues>({
    resolver: zodResolver(actionFormSchema),
    defaultValues: {
      title: "",
      citCenterId: undefined,
      startDate: new Date(),
      endDate: undefined,
      objective: "",
      participants: "",
      description: "",
      results: ""
    }
  });

  // Función para manejar la creación de una acción
  const handleCreateAction = (values: ActionFormValues) => {
    createActionMutation.mutate(values);
  };

  // Función para manejar la actualización de una acción
  const handleUpdateAction = (values: ActionFormValues) => {
    if (selectedAction) {
      updateActionMutation.mutate({
        id: selectedAction.id,
        data: values
      });
    }
  };

  // Función para manejar la eliminación de una acción
  const handleDeleteAction = () => {
    if (selectedAction) {
      deleteActionMutation.mutate(selectedAction.id);
    }
  };

  // Función para abrir el diálogo de edición con los datos de la acción seleccionada
  const openEditDialog = (action: CitAction) => {
    setSelectedAction(action);
    
    editForm.reset({
      title: action.title,
      citCenterId: action.citCenterId?.toString(),
      startDate: new Date(action.startDate),
      endDate: action.endDate ? new Date(action.endDate) : undefined,
      objective: action.objective,
      participants: action.participants,
      description: action.description,
      results: action.results || ""
    });
    
    setIsEditDialogOpen(true);
  };

  // Función para abrir el diálogo de eliminación
  const openDeleteDialog = (action: CitAction) => {
    setSelectedAction(action);
    setIsDeleteDialogOpen(true);
  };

  // Función para obtener el nombre del centro CIT según su ID
  const getCenterName = (centerId: number | null): string => {
    if (!centerId) return "Red CIT (General)";
    const center = centers?.find(c => c.id === centerId);
    return center ? center.name : "Centro desconocido";
  };

  // Filtrar acciones por término de búsqueda
  const filteredActions = actions?.filter(action => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    return (
      action.title.toLowerCase().includes(searchLower) ||
      (action.objective && action.objective.toLowerCase().includes(searchLower)) ||
      (action.description && action.description.toLowerCase().includes(searchLower)) ||
      (action.participants && action.participants.toLowerCase().includes(searchLower)) ||
      (action.results && action.results.toLowerCase().includes(searchLower)) ||
      getCenterName(action.citCenterId).toLowerCase().includes(searchLower)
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
            <h1 className="text-2xl font-bold">Acciones Territoriales (CIT)</h1>
            
            <div className="flex gap-2">
              {hasRole(['admin', 'manager']) && (
                <Button onClick={() => {
                  createForm.reset({
                    title: "",
                    citCenterId: undefined,
                    startDate: new Date(),
                    endDate: undefined,
                    objective: "",
                    participants: "",
                    description: "",
                    results: ""
                  });
                  setIsCreateDialogOpen(true);
                }}>
                  <PlusIcon className="h-4 w-4 mr-1" />
                  Nueva Acción
                </Button>
              )}
              
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                <CalendarIcon className="h-4 w-4 mr-1" />
                Actualizar
              </Button>
            </div>
          </div>
          
          {/* Búsqueda */}
          <div className="relative max-w-lg w-full mb-6">
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 h-4 w-4" />
            <Input 
              placeholder="Buscar acciones..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          {/* Lista de acciones */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {isLoading ? (
              // Skeleton para carga
              Array.from({ length: 6 }).map((_, index) => (
                <Card key={index} className="flex flex-col">
                  <CardHeader className="pb-2">
                    <Skeleton className="h-4 w-3/4 mb-2" />
                    <Skeleton className="h-3 w-1/2" />
                  </CardHeader>
                  <CardContent className="flex-1">
                    <div className="space-y-2">
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-3 w-2/3" />
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Skeleton className="h-8 w-full" />
                  </CardFooter>
                </Card>
              ))
            ) : filteredActions && filteredActions.length > 0 ? (
              filteredActions.map(action => (
                <Card key={action.id} className="flex flex-col">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{action.title || "Sin título"}</CardTitle>
                        <CardDescription>
                          {action.startDate 
                            ? format(new Date(action.startDate), "dd MMMM yyyy", { locale: es })
                            : "Fecha no especificada"}
                        </CardDescription>
                      </div>
                      <Badge variant="outline" className="ml-2">
                        {getCenterName(action.citCenterId)}
                      </Badge>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="flex-1">
                    <div className="space-y-2">
                      <div>
                        <h4 className="text-sm font-medium">Objetivo:</h4>
                        <p className="text-sm text-muted-foreground">
                          {action.objective && action.objective.length > 100 
                            ? `${action.objective.substring(0, 100)}...` 
                            : action.objective || "No especificado"}
                        </p>
                      </div>
                      
                      <div>
                        <h4 className="text-sm font-medium">Participantes:</h4>
                        <p className="text-sm text-muted-foreground">
                          {action.participants && action.participants.length > 80 
                            ? `${action.participants.substring(0, 80)}...` 
                            : action.participants || "No especificado"}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                  
                  <CardFooter className="flex justify-end space-x-2 pt-2 border-t">
                    {hasRole(['admin', 'manager']) && (
                      <>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => openEditDialog(action)}
                        >
                          <PencilIcon className="h-4 w-4 mr-1" />
                          Editar
                        </Button>
                        
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => openDeleteDialog(action)}
                        >
                          <TrashIcon className="h-4 w-4 mr-1" />
                          Eliminar
                        </Button>
                      </>
                    )}
                    
                    {!hasRole(['admin', 'manager']) && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => openEditDialog(action)}
                      >
                        Ver detalles
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              ))
            ) : (
              <div className="col-span-full flex justify-center items-center p-8">
                <Alert>
                  <AlertCircleIcon className="h-4 w-4 mr-2" />
                  <AlertTitle>No se encontraron acciones</AlertTitle>
                  <AlertDescription>
                    No hay acciones que coincidan con tu búsqueda o aún no se han registrado acciones en el sistema.
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </div>
        </div>
        
        <Footer />
      </main>
      
      {/* Diálogo para Crear Acción */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Crear Nueva Acción CIT</DialogTitle>
            <DialogDescription>
              Registra los detalles de una nueva acción o actividad realizada.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...createForm}>
            <form onSubmit={createForm.handleSubmit(handleCreateAction)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={createForm.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Título</FormLabel>
                      <FormControl>
                        <Input placeholder="Título de la acción" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={createForm.control}
                  name="citCenterId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Centro CIT</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar centro" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="0">Red CIT (General)</SelectItem>
                          {centers?.map(center => (
                            <SelectItem key={center.id} value={center.id.toString()}>
                              {center.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Deja en blanco para una acción a nivel de toda la red.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={createForm.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Fecha de inicio</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className="pl-3 text-left font-normal"
                            >
                              {field.value ? (
                                format(field.value, "PPP", { locale: es })
                              ) : (
                                <span>Seleccionar fecha</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) =>
                              date > new Date() || date < new Date("2021-01-01")
                            }
                            locale={es}
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={createForm.control}
                  name="endDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Fecha de finalización (opcional)</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className="pl-3 text-left font-normal"
                            >
                              {field.value ? (
                                format(field.value, "PPP", { locale: es })
                              ) : (
                                <span>Seleccionar fecha</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) =>
                              date < (createForm.getValues().startDate || new Date()) || 
                              date < new Date("2021-01-01")
                            }
                            locale={es}
                          />
                        </PopoverContent>
                      </Popover>
                      <FormDescription>
                        Déjala en blanco si la acción ya está completada.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={createForm.control}
                name="objective"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Objetivo</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Describe el objetivo principal de esta acción"
                        {...field}
                        rows={2}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={createForm.control}
                name="participants"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Participantes</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Personas o instituciones que participaron"
                        {...field}
                        rows={2}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={createForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descripción</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Describe detalladamente la acción realizada"
                        {...field}
                        rows={3}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={createForm.control}
                name="results"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Resultados</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Describe los resultados obtenidos (opcional)"
                        {...field}
                        rows={2}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsCreateDialogOpen(false)}
                >
                  Cancelar
                </Button>
                <Button 
                  type="submit" 
                  disabled={createActionMutation.isPending}
                >
                  {createActionMutation.isPending ? "Guardando..." : "Guardar Acción"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Diálogo para Editar Acción */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {hasRole(['admin', 'manager']) 
                ? "Editar Acción CIT" 
                : "Detalles de Acción CIT"}
            </DialogTitle>
            <DialogDescription>
              {hasRole(['admin', 'manager'])
                ? "Actualiza la información de esta acción."
                : "Información detallada sobre esta acción."}
            </DialogDescription>
          </DialogHeader>
          
          {selectedAction && (
            <Form {...editForm}>
              <form onSubmit={editForm.handleSubmit(handleUpdateAction)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={editForm.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Título</FormLabel>
                        <FormControl>
                          <Input placeholder="Título de la acción" {...field} readOnly={!hasRole(['admin', 'manager'])} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={editForm.control}
                    name="citCenterId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Centro CIT</FormLabel>
                        <Select 
                          onValueChange={field.onChange} 
                          value={field.value}
                          disabled={!hasRole(['admin', 'manager'])}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccionar centro" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="0">Red CIT (General)</SelectItem>
                            {centers?.map(center => (
                              <SelectItem key={center.id} value={center.id.toString()}>
                                {center.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Deja en blanco para una acción a nivel de toda la red.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={editForm.control}
                    name="startDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Fecha de inicio</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={"outline"}
                                className="pl-3 text-left font-normal"
                                disabled={!hasRole(['admin', 'manager'])}
                              >
                                {field.value ? (
                                  format(field.value, "PPP", { locale: es })
                                ) : (
                                  <span>Seleccionar fecha</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) =>
                                date > new Date() || date < new Date("2021-01-01") || !hasRole(['admin', 'manager'])
                              }
                              locale={es}
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={editForm.control}
                    name="endDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Fecha de finalización (opcional)</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={"outline"}
                                className="pl-3 text-left font-normal"
                                disabled={!hasRole(['admin', 'manager'])}
                              >
                                {field.value ? (
                                  format(field.value, "PPP", { locale: es })
                                ) : (
                                  <span>Seleccionar fecha</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) =>
                                date < (editForm.getValues().startDate || new Date()) || 
                                date < new Date("2021-01-01") ||
                                !hasRole(['admin', 'manager'])
                              }
                              locale={es}
                            />
                          </PopoverContent>
                        </Popover>
                        <FormDescription>
                          Déjala en blanco si la acción ya está completada.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={editForm.control}
                  name="objective"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Objetivo</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe el objetivo principal de esta acción"
                          {...field}
                          rows={2}
                          readOnly={!hasRole(['admin', 'manager'])}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={editForm.control}
                  name="participants"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Participantes</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Personas o instituciones que participaron"
                          {...field}
                          rows={2}
                          readOnly={!hasRole(['admin', 'manager'])}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={editForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descripción</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe detalladamente la acción realizada"
                          {...field}
                          rows={3}
                          readOnly={!hasRole(['admin', 'manager'])}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={editForm.control}
                  name="results"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Resultados</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe los resultados obtenidos (opcional)"
                          {...field}
                          rows={2}
                          readOnly={!hasRole(['admin', 'manager'])}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <DialogFooter>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsEditDialogOpen(false)}
                  >
                    {hasRole(['admin', 'manager']) ? "Cancelar" : "Cerrar"}
                  </Button>
                  
                  {hasRole(['admin', 'manager']) && (
                    <Button 
                      type="submit" 
                      disabled={updateActionMutation.isPending}
                    >
                      {updateActionMutation.isPending ? "Guardando..." : "Guardar Cambios"}
                    </Button>
                  )}
                </DialogFooter>
              </form>
            </Form>
          )}
        </DialogContent>
      </Dialog>
      
      {/* Diálogo para Confirmar Eliminación */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar Eliminación</DialogTitle>
            <DialogDescription>
              ¿Estás seguro de que deseas eliminar la acción "{selectedAction?.title}"? Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          
          <DialogFooter className="gap-2 sm:gap-0">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              Cancelar
            </Button>
            
            <Button 
              type="button" 
              variant="destructive"
              onClick={handleDeleteAction}
              disabled={deleteActionMutation.isPending}
            >
              {deleteActionMutation.isPending ? "Eliminando..." : "Eliminar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}