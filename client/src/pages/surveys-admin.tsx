import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { usePermissions } from "@/hooks/use-permissions";
import { ProtectedRoute } from "@/lib/protected-route";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";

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
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Íconos
import {
  PlusIcon,
  TrashIcon,
  PencilIcon,
  ClipboardListIcon,
  AlertCircleIcon,
  BarChartIcon,
  SearchIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  MoreVerticalIcon,
  SaveIcon,
  PlayIcon,
  PauseIcon,
  EyeIcon,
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
interface Survey {
  id: number;
  title: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface SurveyQuestion {
  id: number;
  surveyId: number;
  questionText: string;
  questionType: "scale_0_10" | "scale_1_5" | "multiple_choice" | "free_text";
  options: string[] | null;
  order: number;
  createdAt: string;
}

// Esquemas de validación para formularios
const surveyFormSchema = z.object({
  title: z.string().min(3, "El título debe tener al menos 3 caracteres"),
  description: z.string().optional(),
  isActive: z.boolean().default(true)
});

const questionFormSchema = z.object({
  questionText: z.string().min(5, "La pregunta debe tener al menos 5 caracteres"),
  questionType: z.enum(["scale_0_10", "scale_1_5", "multiple_choice", "free_text"]),
  options: z.array(z.string()).min(2, "Debe proporcionar al menos 2 opciones").optional().nullable(),
  order: z.number().int().min(1, "El orden debe ser un número entero positivo")
});

type SurveyFormValues = z.infer<typeof surveyFormSchema>;
type QuestionFormValues = z.infer<typeof questionFormSchema>;

export default function SurveysAdminPage() {
  // Proteger la página solo para administradores y managers
  const { hasRole } = usePermissions();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const [activeTab, setActiveTab] = useState("surveys");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isQuestionsDialogOpen, setIsQuestionsDialogOpen] = useState(false);
  const [isAddQuestionDialogOpen, setIsAddQuestionDialogOpen] = useState(false);
  const [isEditQuestionDialogOpen, setIsEditQuestionDialogOpen] = useState(false);
  const [isDeleteQuestionDialogOpen, setIsDeleteQuestionDialogOpen] = useState(false);
  const [selectedSurvey, setSelectedSurvey] = useState<Survey | null>(null);
  const [selectedQuestion, setSelectedQuestion] = useState<SurveyQuestion | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [multipleChoiceOptions, setMultipleChoiceOptions] = useState<string[]>([""]);

  // Consulta para obtener todas las encuestas
  const { data: surveys, isLoading, refetch } = useQuery<Survey[]>({
    queryKey: ['/api/surveys'],
    enabled: hasRole(['admin', 'manager'])
  });

  // Consulta para obtener preguntas de una encuesta
  const { data: surveyQuestions, isLoading: isLoadingQuestions, refetch: refetchQuestions } = useQuery<SurveyQuestion[]>({
    queryKey: [`/api/surveys/${selectedSurvey?.id}/questions`],
    enabled: Boolean(selectedSurvey) && isQuestionsDialogOpen,
  });

  // Mutación para crear una nueva encuesta
  const createSurveyMutation = useMutation({
    mutationFn: async (data: SurveyFormValues) => {
      return apiRequest('/api/surveys', 'POST', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/surveys'] });
      setIsCreateDialogOpen(false);
      toast({
        title: "Encuesta creada",
        description: "La encuesta se ha creado correctamente",
        variant: "default",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "No se pudo crear la encuesta. Por favor, inténtalo de nuevo.",
        variant: "destructive",
      });
      console.error("Error al crear la encuesta:", error);
    },
  });

  // Mutación para actualizar una encuesta
  const updateSurveyMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number, data: SurveyFormValues }) => {
      return apiRequest(`/api/surveys/${id}`, 'PUT', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/surveys'] });
      setIsEditDialogOpen(false);
      toast({
        title: "Encuesta actualizada",
        description: "La encuesta se ha actualizado correctamente",
        variant: "default",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "No se pudo actualizar la encuesta. Por favor, inténtalo de nuevo.",
        variant: "destructive",
      });
      console.error("Error al actualizar la encuesta:", error);
    },
  });

  // Mutación para eliminar una encuesta
  const deleteSurveyMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest(`/api/surveys/${id}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/surveys'] });
      setIsDeleteDialogOpen(false);
      toast({
        title: "Encuesta eliminada",
        description: "La encuesta se ha eliminado correctamente",
        variant: "default",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "No se pudo eliminar la encuesta. Por favor, inténtalo de nuevo.",
        variant: "destructive",
      });
      console.error("Error al eliminar la encuesta:", error);
    },
  });

  // Mutación para cambiar el estado (activo/inactivo) de una encuesta
  const toggleSurveyStatusMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: number, isActive: boolean }) => {
      return apiRequest(`/api/surveys/${id}`, 'PATCH', { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/surveys'] });
      toast({
        title: "Estado actualizado",
        description: "El estado de la encuesta se ha actualizado correctamente",
        variant: "default",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "No se pudo actualizar el estado de la encuesta. Por favor, inténtalo de nuevo.",
        variant: "destructive",
      });
      console.error("Error al actualizar el estado:", error);
    },
  });

  // Mutación para crear una nueva pregunta
  const createQuestionMutation = useMutation({
    mutationFn: async ({ surveyId, data }: { surveyId: number, data: QuestionFormValues }) => {
      const questionData = {
        ...data,
        surveyId,
        options: data.questionType === 'multiple_choice' ? data.options : null
      };
      
      return apiRequest('/api/survey-questions', 'POST', questionData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/surveys/${selectedSurvey?.id}/questions`] });
      setIsAddQuestionDialogOpen(false);
      toast({
        title: "Pregunta creada",
        description: "La pregunta se ha creado correctamente",
        variant: "default",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "No se pudo crear la pregunta. Por favor, inténtalo de nuevo.",
        variant: "destructive",
      });
      console.error("Error al crear la pregunta:", error);
    },
  });

  // Mutación para actualizar una pregunta
  const updateQuestionMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number, data: QuestionFormValues }) => {
      const questionData = {
        ...data,
        options: data.questionType === 'multiple_choice' ? data.options : null
      };
      
      return apiRequest(`/api/survey-questions/${id}`, 'PUT', questionData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/surveys/${selectedSurvey?.id}/questions`] });
      setIsEditQuestionDialogOpen(false);
      toast({
        title: "Pregunta actualizada",
        description: "La pregunta se ha actualizado correctamente",
        variant: "default",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "No se pudo actualizar la pregunta. Por favor, inténtalo de nuevo.",
        variant: "destructive",
      });
      console.error("Error al actualizar la pregunta:", error);
    },
  });

  // Mutación para eliminar una pregunta
  const deleteQuestionMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest(`/api/survey-questions/${id}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/surveys/${selectedSurvey?.id}/questions`] });
      setIsDeleteQuestionDialogOpen(false);
      toast({
        title: "Pregunta eliminada",
        description: "La pregunta se ha eliminado correctamente",
        variant: "default",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "No se pudo eliminar la pregunta. Por favor, inténtalo de nuevo.",
        variant: "destructive",
      });
      console.error("Error al eliminar la pregunta:", error);
    },
  });

  // Formulario para crear encuestas
  const createForm = useForm<SurveyFormValues>({
    resolver: zodResolver(surveyFormSchema),
    defaultValues: {
      title: "",
      description: "",
      isActive: true
    }
  });

  // Formulario para editar encuestas
  const editForm = useForm<SurveyFormValues>({
    resolver: zodResolver(surveyFormSchema),
    defaultValues: {
      title: "",
      description: "",
      isActive: true
    }
  });

  // Formulario para crear preguntas
  const addQuestionForm = useForm<QuestionFormValues>({
    resolver: zodResolver(questionFormSchema),
    defaultValues: {
      questionText: "",
      questionType: "scale_1_5",
      options: null,
      order: 1
    }
  });

  // Formulario para editar preguntas
  const editQuestionForm = useForm<QuestionFormValues>({
    resolver: zodResolver(questionFormSchema),
    defaultValues: {
      questionText: "",
      questionType: "scale_1_5",
      options: null,
      order: 1
    }
  });

  // Función para manejar la creación de una encuesta
  const handleCreateSurvey = (values: SurveyFormValues) => {
    createSurveyMutation.mutate(values);
  };

  // Función para manejar la actualización de una encuesta
  const handleUpdateSurvey = (values: SurveyFormValues) => {
    if (selectedSurvey) {
      updateSurveyMutation.mutate({
        id: selectedSurvey.id,
        data: values
      });
    }
  };

  // Función para manejar la eliminación de una encuesta
  const handleDeleteSurvey = () => {
    if (selectedSurvey) {
      deleteSurveyMutation.mutate(selectedSurvey.id);
    }
  };

  // Función para manejar el cambio de estado de una encuesta
  const handleToggleSurveyStatus = (survey: Survey) => {
    toggleSurveyStatusMutation.mutate({
      id: survey.id,
      isActive: !survey.isActive
    });
  };

  // Función para manejar la adición de una pregunta
  const handleAddQuestion = (values: QuestionFormValues) => {
    if (selectedSurvey) {
      const questionData = {
        ...values,
        options: values.questionType === 'multiple_choice' ? multipleChoiceOptions.filter(opt => opt.trim() !== "") : null
      };
      
      createQuestionMutation.mutate({
        surveyId: selectedSurvey.id,
        data: questionData
      });
    }
  };

  // Función para manejar la actualización de una pregunta
  const handleUpdateQuestion = (values: QuestionFormValues) => {
    if (selectedQuestion) {
      const questionData = {
        ...values,
        options: values.questionType === 'multiple_choice' ? multipleChoiceOptions.filter(opt => opt.trim() !== "") : null
      };
      
      updateQuestionMutation.mutate({
        id: selectedQuestion.id,
        data: questionData
      });
    }
  };

  // Función para manejar la eliminación de una pregunta
  const handleDeleteQuestion = () => {
    if (selectedQuestion) {
      deleteQuestionMutation.mutate(selectedQuestion.id);
    }
  };

  // Función para abrir el diálogo de edición con los datos de la encuesta seleccionada
  const openEditDialog = (survey: Survey) => {
    setSelectedSurvey(survey);
    
    editForm.reset({
      title: survey.title,
      description: survey.description || undefined,
      isActive: survey.isActive
    });
    
    setIsEditDialogOpen(true);
  };

  // Función para abrir el diálogo de eliminación
  const openDeleteDialog = (survey: Survey) => {
    setSelectedSurvey(survey);
    setIsDeleteDialogOpen(true);
  };

  // Función para abrir el diálogo de preguntas
  const openQuestionsDialog = (survey: Survey) => {
    setSelectedSurvey(survey);
    setIsQuestionsDialogOpen(true);
  };

  // Función para abrir el diálogo de agregar pregunta
  const openAddQuestionDialog = () => {
    addQuestionForm.reset({
      questionText: "",
      questionType: "scale_1_5",
      options: null,
      order: surveyQuestions ? surveyQuestions.length + 1 : 1
    });
    
    setMultipleChoiceOptions([""]);
    setIsAddQuestionDialogOpen(true);
  };

  // Función para abrir el diálogo de editar pregunta
  const openEditQuestionDialog = (question: SurveyQuestion) => {
    setSelectedQuestion(question);
    
    editQuestionForm.reset({
      questionText: question.questionText,
      questionType: question.questionType,
      options: question.options,
      order: question.order
    });
    
    if (question.options) {
      setMultipleChoiceOptions(question.options);
    } else {
      setMultipleChoiceOptions([""]);
    }
    
    setIsEditQuestionDialogOpen(true);
  };

  // Función para abrir el diálogo de eliminar pregunta
  const openDeleteQuestionDialog = (question: SurveyQuestion) => {
    setSelectedQuestion(question);
    setIsDeleteQuestionDialogOpen(true);
  };

  // Función para agregar otra opción a las preguntas de opción múltiple
  const addOption = () => {
    setMultipleChoiceOptions([...multipleChoiceOptions, ""]);
  };

  // Función para eliminar una opción de las preguntas de opción múltiple
  const removeOption = (index: number) => {
    const newOptions = [...multipleChoiceOptions];
    newOptions.splice(index, 1);
    setMultipleChoiceOptions(newOptions);
  };

  // Función para actualizar una opción de las preguntas de opción múltiple
  const updateOption = (index: number, value: string) => {
    const newOptions = [...multipleChoiceOptions];
    newOptions[index] = value;
    setMultipleChoiceOptions(newOptions);
  };

  // Función para obtener el texto descriptivo del tipo de pregunta
  const getQuestionTypeText = (type: string): string => {
    switch (type) {
      case 'scale_0_10': return 'Escala 0-10';
      case 'scale_1_5': return 'Escala 1-5';
      case 'multiple_choice': return 'Opción múltiple';
      case 'free_text': return 'Texto libre';
      default: return type;
    }
  };

  // Filtrar encuestas por término de búsqueda
  const filteredSurveys = surveys?.filter(survey => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    return (
      survey.title.toLowerCase().includes(searchLower) ||
      (survey.description && survey.description.toLowerCase().includes(searchLower))
    );
  });

  // Ordenar preguntas por su campo 'order'
  const sortedQuestions = surveyQuestions?.sort((a, b) => a.order - b.order);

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
            <div>
              <h1 className="text-2xl font-bold">Administración de Encuestas</h1>
              <p className="text-muted-foreground">
                Gestiona las encuestas y evaluaciones del sistema
              </p>
            </div>
            
            <div className="flex gap-2">
              <Button onClick={() => {
                createForm.reset({
                  title: "",
                  description: "",
                  isActive: true
                });
                setIsCreateDialogOpen(true);
              }}>
                <PlusIcon className="h-4 w-4 mr-1" />
                Nueva Encuesta
              </Button>
              
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                <ClipboardListIcon className="h-4 w-4 mr-1" />
                Actualizar
              </Button>
            </div>
          </div>
          
          {/* Búsqueda */}
          <div className="relative max-w-lg w-full mb-6">
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 h-4 w-4" />
            <Input 
              placeholder="Buscar encuestas..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          {/* Tabla de encuestas */}
          <Card>
            <CardHeader>
              <CardTitle>Encuestas y Evaluaciones</CardTitle>
              <CardDescription>
                Listado de todas las encuestas disponibles en el sistema
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex flex-col gap-2">
                      <Skeleton className="h-6 w-full" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  ))}
                </div>
              ) : filteredSurveys && filteredSurveys.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Título</TableHead>
                        <TableHead>Descripción</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead>Última Actualización</TableHead>
                        <TableHead className="text-right">Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredSurveys.map((survey) => (
                        <TableRow key={survey.id}>
                          <TableCell className="font-medium">{survey.title}</TableCell>
                          <TableCell>
                            {survey.description 
                              ? survey.description.length > 50 
                                ? `${survey.description.substring(0, 50)}...` 
                                : survey.description 
                              : <span className="text-muted-foreground italic">Sin descripción</span>}
                          </TableCell>
                          <TableCell>
                            <Badge variant={survey.isActive ? "default" : "outline"}>
                              {survey.isActive ? "Activa" : "Inactiva"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {format(new Date(survey.updatedAt), "dd/MM/yyyy HH:mm")}
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreVerticalIcon className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                                <DropdownMenuItem onClick={() => openEditDialog(survey)}>
                                  <PencilIcon className="h-4 w-4 mr-2" />
                                  Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => openQuestionsDialog(survey)}>
                                  <ClipboardListIcon className="h-4 w-4 mr-2" />
                                  Gestionar Preguntas
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => navigate(`/resultados-encuesta/${survey.id}`)}>
                                  <BarChartIcon className="h-4 w-4 mr-2" />
                                  Ver Resultados
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => handleToggleSurveyStatus(survey)}>
                                  {survey.isActive ? (
                                    <>
                                      <PauseIcon className="h-4 w-4 mr-2" />
                                      Desactivar
                                    </>
                                  ) : (
                                    <>
                                      <PlayIcon className="h-4 w-4 mr-2" />
                                      Activar
                                    </>
                                  )}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  className="text-destructive"
                                  onClick={() => openDeleteDialog(survey)}
                                >
                                  <TrashIcon className="h-4 w-4 mr-2" />
                                  Eliminar
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="p-8 text-center">
                  <Alert>
                    <AlertCircleIcon className="h-4 w-4 mr-2" />
                    <AlertTitle>No se encontraron encuestas</AlertTitle>
                    <AlertDescription>
                      No hay encuestas que coincidan con tu búsqueda o aún no se han creado encuestas en el sistema.
                    </AlertDescription>
                  </Alert>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        
        <Footer />
      </main>
      
      {/* Diálogo para Crear Encuesta */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Crear Nueva Encuesta</DialogTitle>
            <DialogDescription>
              Ingresa los detalles básicos para la nueva encuesta o evaluación.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...createForm}>
            <form onSubmit={createForm.handleSubmit(handleCreateSurvey)} className="space-y-4">
              <FormField
                control={createForm.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Título</FormLabel>
                    <FormControl>
                      <Input placeholder="Título de la encuesta" {...field} />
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
                        placeholder="Descripción breve de la encuesta (opcional)"
                        {...field}
                        value={field.value || ""}
                        rows={3}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={createForm.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between space-x-2 space-y-0 rounded-md border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">
                        Encuesta Activa
                      </FormLabel>
                      <FormDescription>
                        Determina si la encuesta estará disponible para responder.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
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
                  disabled={createSurveyMutation.isPending}
                >
                  {createSurveyMutation.isPending ? "Guardando..." : "Crear Encuesta"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Diálogo para Editar Encuesta */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar Encuesta</DialogTitle>
            <DialogDescription>
              Modifica los detalles de la encuesta seleccionada.
            </DialogDescription>
          </DialogHeader>
          
          {selectedSurvey && (
            <Form {...editForm}>
              <form onSubmit={editForm.handleSubmit(handleUpdateSurvey)} className="space-y-4">
                <FormField
                  control={editForm.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Título</FormLabel>
                      <FormControl>
                        <Input placeholder="Título de la encuesta" {...field} />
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
                          placeholder="Descripción breve de la encuesta (opcional)"
                          {...field}
                          value={field.value || ""}
                          rows={3}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={editForm.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between space-x-2 space-y-0 rounded-md border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">
                          Encuesta Activa
                        </FormLabel>
                        <FormDescription>
                          Determina si la encuesta estará disponible para responder.
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <DialogFooter>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsEditDialogOpen(false)}
                  >
                    Cancelar
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={updateSurveyMutation.isPending}
                  >
                    {updateSurveyMutation.isPending ? "Guardando..." : "Guardar Cambios"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          )}
        </DialogContent>
      </Dialog>
      
      {/* Diálogo para Confirmar Eliminación de Encuesta */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar Eliminación</DialogTitle>
            <DialogDescription>
              ¿Estás seguro de que deseas eliminar la encuesta "{selectedSurvey?.title}"? Esta acción eliminará también todas las preguntas y respuestas asociadas a la encuesta.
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
              onClick={handleDeleteSurvey}
              disabled={deleteSurveyMutation.isPending}
            >
              {deleteSurveyMutation.isPending ? "Eliminando..." : "Eliminar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Diálogo para Gestionar Preguntas */}
      <Dialog open={isQuestionsDialogOpen} onOpenChange={setIsQuestionsDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Gestionar Preguntas de la Encuesta</DialogTitle>
            <DialogDescription>
              {selectedSurvey?.title} - Agrega, edita o elimina preguntas para esta encuesta.
            </DialogDescription>
          </DialogHeader>
          
          <div className="mt-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">Preguntas</h3>
              <Button onClick={openAddQuestionDialog}>
                <PlusIcon className="h-4 w-4 mr-1" />
                Agregar Pregunta
              </Button>
            </div>
            
            {isLoadingQuestions ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex flex-col gap-2">
                    <Skeleton className="h-6 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ))}
              </div>
            ) : sortedQuestions && sortedQuestions.length > 0 ? (
              <div className="space-y-4">
                {sortedQuestions.map((question, index) => (
                  <Card key={question.id}>
                    <CardHeader className="pb-2">
                      <div className="flex justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="h-6 w-6 rounded-full flex items-center justify-center p-0">
                            {question.order}
                          </Badge>
                          <CardTitle className="text-lg">{question.questionText}</CardTitle>
                        </div>
                        <Badge>
                          {getQuestionTypeText(question.questionType)}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {question.questionType === 'multiple_choice' && question.options && (
                        <div className="mt-2">
                          <h4 className="text-sm font-medium mb-2">Opciones:</h4>
                          <ul className="list-disc pl-5 space-y-1">
                            {question.options.map((option, i) => (
                              <li key={i} className="text-sm">{option}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="flex justify-end space-x-2 pt-2 border-t">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => openEditQuestionDialog(question)}
                      >
                        <PencilIcon className="h-4 w-4 mr-1" />
                        Editar
                      </Button>
                      
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => openDeleteQuestionDialog(question)}
                      >
                        <TrashIcon className="h-4 w-4 mr-1" />
                        Eliminar
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : (
              <Alert>
                <AlertCircleIcon className="h-4 w-4 mr-2" />
                <AlertTitle>No hay preguntas</AlertTitle>
                <AlertDescription>
                  Esta encuesta aún no tiene preguntas. Agrega preguntas para que los usuarios puedan completarla.
                </AlertDescription>
              </Alert>
            )}
          </div>
          
          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsQuestionsDialogOpen(false)}
            >
              Cerrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Diálogo para Agregar Pregunta */}
      <Dialog open={isAddQuestionDialogOpen} onOpenChange={setIsAddQuestionDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Agregar Nueva Pregunta</DialogTitle>
            <DialogDescription>
              Agrega una nueva pregunta a la encuesta "{selectedSurvey?.title}".
            </DialogDescription>
          </DialogHeader>
          
          <Form {...addQuestionForm}>
            <form onSubmit={addQuestionForm.handleSubmit(handleAddQuestion)} className="space-y-4">
              <FormField
                control={addQuestionForm.control}
                name="questionText"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Texto de la Pregunta</FormLabel>
                    <FormControl>
                      <Input placeholder="Escribe la pregunta aquí" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={addQuestionForm.control}
                name="questionType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Pregunta</FormLabel>
                    <FormControl>
                      <select
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                          // Reset options if type changes
                          if (e.target.value !== 'multiple_choice') {
                            setMultipleChoiceOptions([""]);
                          }
                        }}
                      >
                        <option value="scale_1_5">Escala 1-5</option>
                        <option value="scale_0_10">Escala 0-10</option>
                        <option value="multiple_choice">Opción Múltiple</option>
                        <option value="free_text">Texto Libre</option>
                      </select>
                    </FormControl>
                    <FormDescription>
                      El tipo de pregunta determina cómo los usuarios podrán responderla.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {addQuestionForm.watch("questionType") === "multiple_choice" && (
                <div className="space-y-2">
                  <FormLabel>Opciones</FormLabel>
                  <FormDescription>
                    Agrega las opciones para que los usuarios seleccionen.
                  </FormDescription>
                  
                  {multipleChoiceOptions.map((option, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        placeholder={`Opción ${index + 1}`}
                        value={option}
                        onChange={(e) => updateOption(index, e.target.value)}
                      />
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon"
                        onClick={() => removeOption(index)}
                        disabled={multipleChoiceOptions.length <= 1}
                      >
                        <TrashIcon className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm"
                    onClick={addOption}
                  >
                    <PlusIcon className="h-4 w-4 mr-1" />
                    Agregar Opción
                  </Button>
                </div>
              )}
              
              <FormField
                control={addQuestionForm.control}
                name="order"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Orden</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        min="1"
                        {...field}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormDescription>
                      El orden en que aparecerá la pregunta en la encuesta.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsAddQuestionDialogOpen(false)}
                >
                  Cancelar
                </Button>
                <Button 
                  type="submit" 
                  disabled={createQuestionMutation.isPending}
                >
                  {createQuestionMutation.isPending ? "Guardando..." : "Agregar Pregunta"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Diálogo para Editar Pregunta */}
      <Dialog open={isEditQuestionDialogOpen} onOpenChange={setIsEditQuestionDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar Pregunta</DialogTitle>
            <DialogDescription>
              Modifica los detalles de la pregunta seleccionada.
            </DialogDescription>
          </DialogHeader>
          
          {selectedQuestion && (
            <Form {...editQuestionForm}>
              <form onSubmit={editQuestionForm.handleSubmit(handleUpdateQuestion)} className="space-y-4">
                <FormField
                  control={editQuestionForm.control}
                  name="questionText"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Texto de la Pregunta</FormLabel>
                      <FormControl>
                        <Input placeholder="Escribe la pregunta aquí" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={editQuestionForm.control}
                  name="questionType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo de Pregunta</FormLabel>
                      <FormControl>
                        <select
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            // Reset options if type changes
                            if (e.target.value !== 'multiple_choice') {
                              setMultipleChoiceOptions([""]);
                            } else if (selectedQuestion.options) {
                              setMultipleChoiceOptions(selectedQuestion.options);
                            }
                          }}
                        >
                          <option value="scale_1_5">Escala 1-5</option>
                          <option value="scale_0_10">Escala 0-10</option>
                          <option value="multiple_choice">Opción Múltiple</option>
                          <option value="free_text">Texto Libre</option>
                        </select>
                      </FormControl>
                      <FormDescription>
                        El tipo de pregunta determina cómo los usuarios podrán responderla.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {editQuestionForm.watch("questionType") === "multiple_choice" && (
                  <div className="space-y-2">
                    <FormLabel>Opciones</FormLabel>
                    <FormDescription>
                      Edita las opciones para que los usuarios seleccionen.
                    </FormDescription>
                    
                    {multipleChoiceOptions.map((option, index) => (
                      <div key={index} className="flex gap-2">
                        <Input
                          placeholder={`Opción ${index + 1}`}
                          value={option}
                          onChange={(e) => updateOption(index, e.target.value)}
                        />
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="icon"
                          onClick={() => removeOption(index)}
                          disabled={multipleChoiceOptions.length <= 1}
                        >
                          <TrashIcon className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm"
                      onClick={addOption}
                    >
                      <PlusIcon className="h-4 w-4 mr-1" />
                      Agregar Opción
                    </Button>
                  </div>
                )}
                
                <FormField
                  control={editQuestionForm.control}
                  name="order"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Orden</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          min="1"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormDescription>
                        El orden en que aparecerá la pregunta en la encuesta.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <DialogFooter>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsEditQuestionDialogOpen(false)}
                  >
                    Cancelar
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={updateQuestionMutation.isPending}
                  >
                    {updateQuestionMutation.isPending ? "Guardando..." : "Guardar Cambios"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          )}
        </DialogContent>
      </Dialog>
      
      {/* Diálogo para Confirmar Eliminación de Pregunta */}
      <Dialog open={isDeleteQuestionDialogOpen} onOpenChange={setIsDeleteQuestionDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar Eliminación</DialogTitle>
            <DialogDescription>
              ¿Estás seguro de que deseas eliminar la pregunta "{selectedQuestion?.questionText}"? Esta acción no se puede deshacer y eliminará también todas las respuestas asociadas.
            </DialogDescription>
          </DialogHeader>
          
          <DialogFooter className="gap-2 sm:gap-0">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsDeleteQuestionDialogOpen(false)}
            >
              Cancelar
            </Button>
            
            <Button 
              type="button" 
              variant="destructive"
              onClick={handleDeleteQuestion}
              disabled={deleteQuestionMutation.isPending}
            >
              {deleteQuestionMutation.isPending ? "Eliminando..." : "Eliminar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}