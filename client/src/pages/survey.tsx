import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ProtectedRoute } from "@/lib/protected-route";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";

// Componentes UI
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  RadioGroup, 
  RadioGroupItem 
} from "@/components/ui/radio-group";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Íconos
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HelpCircleIcon,
  SaveIcon,
  SendIcon,
} from "lucide-react";

// Utilidades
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

// Esquema de validación para respuestas
const answerSchema = z.object({
  answerValueNumeric: z.number().optional().nullable(),
  answerValueText: z.string().optional().nullable(),
});

type AnswerValues = z.infer<typeof answerSchema>;

export default function SurveyPage() {
  // Usamos el hook de permisos en lugar de ProtectedRoute
  // Dejamos que todos los usuarios autenticados puedan responder encuestas
  const { toast } = useToast();
  const [, navigate] = useLocation();
  
  // Obtener el ID de la encuesta de la URL
  const [, params] = useRoute<{ id: string }>("/encuesta/:id");
  const surveyId = params ? parseInt(params.id) : 0;
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, AnswerValues>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Consulta para obtener la encuesta
  const { data: survey, isLoading: isLoadingSurvey, error: surveyError } = useQuery<Survey>({
    queryKey: ['/api/surveys', surveyId],
    enabled: surveyId > 0
  });

  // Consulta para obtener las preguntas de la encuesta
  const { data: questions, isLoading: isLoadingQuestions, error: questionsError } = useQuery<SurveyQuestion[]>({
    queryKey: [`/api/surveys/${surveyId}/questions`],
    enabled: surveyId > 0
  });

  // Preguntas ordenadas
  const sortedQuestions = questions?.sort((a, b) => a.order - b.order);
  
  // Pregunta actual basada en el paso actual
  const currentQuestion = sortedQuestions?.[currentStep];

  // Formulario para respuestas
  const answerForm = useForm<AnswerValues>({
    resolver: zodResolver(answerSchema),
    defaultValues: {
      answerValueNumeric: null,
      answerValueText: "",
    }
  });

  // Efecto para cargar respuestas previas cuando cambia la pregunta
  useEffect(() => {
    if (currentQuestion && answers[currentQuestion.id]) {
      answerForm.reset(answers[currentQuestion.id]);
    } else {
      answerForm.reset({
        answerValueNumeric: null,
        answerValueText: "",
      });
    }
  }, [currentQuestion, answers]);

  // Mutación para enviar las respuestas
  const submitSurveyMutation = useMutation({
    mutationFn: async (data: { surveyId: number, answers: Record<number, AnswerValues> }) => {
      // Transformar las respuestas al formato esperado por la API
      const formattedAnswers = Object.entries(data.answers).map(([questionId, answer]) => {
        const question = questions?.find(q => q.id === parseInt(questionId));
        return {
          questionId: parseInt(questionId),
          answerValueNumeric: question?.questionType === 'free_text' || question?.questionType === 'multiple_choice' 
            ? null 
            : answer.answerValueNumeric,
          answerValueText: question?.questionType === 'free_text' || question?.questionType === 'multiple_choice' 
            ? answer.answerValueText 
            : null
        };
      });
      
      return apiRequest('/api/survey-responses', 'POST', {
        surveyId: data.surveyId,
        answers: formattedAnswers
      });
    },
    onSuccess: () => {
      setIsSubmitted(true);
      toast({
        title: "Encuesta enviada",
        description: "Gracias por completar la encuesta",
        variant: "default",
      });
    },
    onError: (error) => {
      setIsSubmitting(false);
      toast({
        title: "Error",
        description: "No se pudo enviar la encuesta. Por favor, inténtalo de nuevo.",
        variant: "destructive",
      });
      console.error("Error al enviar la encuesta:", error);
    },
  });

  // Manejar el guardado de una respuesta
  const handleSaveAnswer = (values: AnswerValues) => {
    if (!currentQuestion) return;
    
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: values
    }));
    
    // Avanzar automáticamente si no es la última pregunta
    if (sortedQuestions && currentStep < sortedQuestions.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  // Manejar el envío final de la encuesta
  const handleSubmitSurvey = () => {
    if (!survey || !questions || Object.keys(answers).length === 0) return;
    
    // Verificar que todas las preguntas tienen respuesta
    const answeredQuestions = Object.keys(answers).length;
    
    if (answeredQuestions < questions.length) {
      toast({
        title: "Encuesta incompleta",
        description: `Has respondido ${answeredQuestions} de ${questions.length} preguntas. Por favor, completa todas las preguntas antes de enviar.`,
        variant: "destructive",
      });
      return;
    }
    
    setIsSubmitting(true);
    submitSurveyMutation.mutate({
      surveyId: survey.id,
      answers
    });
  };

  // Navegar al paso anterior
  const goToPreviousStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Navegar al paso siguiente
  const goToNextStep = () => {
    if (sortedQuestions && currentStep < sortedQuestions.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  // Obtener etiquetas para escalas
  const getScaleLabels = (type: string) => {
    if (type === 'scale_0_10') {
      return {
        min: 0,
        max: 10,
        minLabel: 'Muy insatisfecho',
        maxLabel: 'Muy satisfecho'
      };
    } else if (type === 'scale_1_5') {
      return {
        min: 1,
        max: 5,
        minLabel: 'Muy en desacuerdo',
        maxLabel: 'Muy de acuerdo'
      };
    }
    return { min: 0, max: 0, minLabel: '', maxLabel: '' };
  };

  // Renderizar opciones de escala
  const renderScaleOptions = (questionType: string) => {
    const { min, max, minLabel, maxLabel } = getScaleLabels(questionType);
    const options = [];
    
    for (let i = min; i <= max; i++) {
      options.push(
        <div key={i} className="flex flex-col items-center">
          <FormItem className="flex items-center space-x-2 space-y-0">
            <FormControl>
              <RadioGroupItem value={i.toString()} />
            </FormControl>
            <FormLabel className="font-normal">{i}</FormLabel>
          </FormItem>
        </div>
      );
    }
    
    return (
      <div className="space-y-4">
        <RadioGroup 
          onValueChange={(value) => {
            answerForm.setValue('answerValueNumeric', parseInt(value));
            handleSaveAnswer({
              answerValueNumeric: parseInt(value),
              answerValueText: null
            });
          }}
          value={answerForm.watch('answerValueNumeric')?.toString() || ''}
          className="flex justify-between gap-2 pt-2"
        >
          {options}
        </RadioGroup>
        
        <div className="flex justify-between text-sm text-muted-foreground pt-1">
          <span>{minLabel}</span>
          <span>{maxLabel}</span>
        </div>
      </div>
    );
  };

  // Renderizar opciones múltiples
  const renderMultipleChoiceOptions = (options: string[] | null) => {
    if (!options || options.length === 0) return null;
    
    return (
      <RadioGroup 
        onValueChange={(value) => {
          answerForm.setValue('answerValueText', value);
          handleSaveAnswer({
            answerValueNumeric: null,
            answerValueText: value
          });
        }}
        value={answerForm.watch('answerValueText') || ''}
        className="space-y-3 pt-2"
      >
        {options.map((option, index) => (
          <FormItem key={index} className="flex items-center space-x-3 space-y-0">
            <FormControl>
              <RadioGroupItem value={option} />
            </FormControl>
            <FormLabel className="font-normal">{option}</FormLabel>
          </FormItem>
        ))}
      </RadioGroup>
    );
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Si ocurre un error al cargar
  if (surveyError || questionsError) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <main className="flex-1 flex flex-col overflow-y-auto bg-background">
          <Header onToggleSidebar={toggleSidebar} />
          
          <div className="p-4 md:p-6 space-y-6 flex-1 flex items-center justify-center">
            <Alert variant="destructive" className="max-w-lg">
              <AlertCircleIcon className="h-4 w-4 mr-2" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>
                {surveyError ? "Error al cargar la encuesta." : "Error al cargar las preguntas."}
                Por favor, inténtalo de nuevo más tarde o contacta con el administrador.
              </AlertDescription>
            </Alert>
          </div>
          
          <Footer />
        </main>
      </div>
    );
  }

  // Si la encuesta se ha completado
  if (isSubmitted) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <main className="flex-1 flex flex-col overflow-y-auto bg-background">
          <Header onToggleSidebar={toggleSidebar} />
          
          <div className="p-4 md:p-6 space-y-6 flex-1 flex items-center justify-center">
            <Card className="max-w-lg w-full">
              <CardHeader>
                <div className="flex justify-center mb-4">
                  <div className="p-3 rounded-full bg-green-100 text-green-600">
                    <CheckIcon className="h-8 w-8" />
                  </div>
                </div>
                <CardTitle className="text-center text-xl">¡Gracias por completar la encuesta!</CardTitle>
                <CardDescription className="text-center">
                  Tus respuestas han sido registradas correctamente.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <p>Valoramos mucho tu opinión y tus comentarios nos ayudarán a mejorar.</p>
              </CardContent>
              <CardFooter className="flex justify-center">
                <Button onClick={() => navigate('/encuestas')}>
                  <ArrowLeftIcon className="h-4 w-4 mr-2" />
                  Volver a encuestas
                </Button>
              </CardFooter>
            </Card>
          </div>
          
          <Footer />
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col overflow-y-auto bg-background">
        <Header onToggleSidebar={toggleSidebar} />
        
        <div className="p-4 md:p-6 space-y-6 flex-1">
          {/* Botón de volver */}
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate('/encuestas')}
            className="mb-4"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-1" />
            Volver a encuestas
          </Button>
          
          {isLoadingSurvey || isLoadingQuestions ? (
            <div className="space-y-4">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
              <div className="mt-8">
                <Skeleton className="h-8 w-full mb-4" />
                <Skeleton className="h-32 w-full" />
              </div>
            </div>
          ) : survey && sortedQuestions && sortedQuestions.length > 0 ? (
            <div>
              <div className="mb-8">
                <h1 className="text-2xl font-bold">{survey.title}</h1>
                {survey.description && (
                  <p className="text-muted-foreground mt-2">{survey.description}</p>
                )}
              </div>
              
              {/* Indicador de progreso */}
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-2">
                  <span>Pregunta {currentStep + 1} de {sortedQuestions.length}</span>
                  <span>{Math.round(((currentStep + 1) / sortedQuestions.length) * 100)}% completado</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all" 
                    style={{ width: `${((currentStep + 1) / sortedQuestions.length) * 100}%` }}
                  />
                </div>
              </div>
              
              {/* Pregunta actual */}
              {currentQuestion && (
                <Card className="mb-6">
                  <CardHeader>
                    <CardTitle className="text-lg">
                      {currentQuestion.questionText}
                    </CardTitle>
                    
                    {(currentQuestion.questionType === 'scale_0_10' || currentQuestion.questionType === 'scale_1_5') && (
                      <CardDescription>
                        Selecciona un valor en la escala.
                      </CardDescription>
                    )}
                    
                    {currentQuestion.questionType === 'multiple_choice' && (
                      <CardDescription>
                        Selecciona una de las opciones.
                      </CardDescription>
                    )}
                    
                    {currentQuestion.questionType === 'free_text' && (
                      <CardDescription>
                        Escribe tu respuesta en el campo de texto.
                      </CardDescription>
                    )}
                  </CardHeader>
                  
                  <CardContent>
                    <Form {...answerForm}>
                      <form className="space-y-4">
                        {/* Renderizar el tipo de pregunta correspondiente */}
                        {(currentQuestion.questionType === 'scale_0_10' || currentQuestion.questionType === 'scale_1_5') && (
                          renderScaleOptions(currentQuestion.questionType)
                        )}
                        
                        {currentQuestion.questionType === 'multiple_choice' && (
                          renderMultipleChoiceOptions(currentQuestion.options)
                        )}
                        
                        {currentQuestion.questionType === 'free_text' && (
                          <FormField
                            control={answerForm.control}
                            name="answerValueText"
                            render={({ field }) => (
                              <FormItem>
                                <FormControl>
                                  <Textarea 
                                    placeholder="Escribe tu respuesta aquí..."
                                    {...field}
                                    value={field.value || ""}
                                    rows={4}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        )}
                      </form>
                    </Form>
                  </CardContent>
                  
                  <CardFooter className="flex justify-between">
                    <Button 
                      variant="outline" 
                      onClick={goToPreviousStep}
                      disabled={currentStep === 0}
                    >
                      <ChevronLeftIcon className="h-4 w-4 mr-1" />
                      Anterior
                    </Button>
                    
                    {currentQuestion.questionType === 'free_text' ? (
                      <Button 
                        onClick={() => {
                          const textValue = answerForm.getValues('answerValueText');
                          if (!textValue || textValue.trim() === "") {
                            toast({
                              title: "Respuesta requerida",
                              description: "Por favor, escribe una respuesta antes de continuar.",
                              variant: "destructive",
                            });
                            return;
                          }
                          
                          handleSaveAnswer({
                            answerValueNumeric: null,
                            answerValueText: textValue
                          });
                        }}
                        disabled={answerForm.watch('answerValueText') === ''}
                      >
                        {currentStep < (sortedQuestions.length - 1) ? (
                          <>
                            Siguiente
                            <ChevronRightIcon className="h-4 w-4 ml-1" />
                          </>
                        ) : (
                          <>
                            Guardar
                            <SaveIcon className="h-4 w-4 ml-1" />
                          </>
                        )}
                      </Button>
                    ) : (
                      <Button 
                        onClick={goToNextStep}
                        disabled={
                          currentStep === sortedQuestions.length - 1 || 
                          !answers[currentQuestion.id]
                        }
                      >
                        Siguiente
                        <ChevronRightIcon className="h-4 w-4 ml-1" />
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              )}
              
              {/* Botón de enviar cuando se llega a la última pregunta */}
              {currentStep === sortedQuestions.length - 1 && sortedQuestions.length > 0 && (
                <div className="flex justify-center">
                  <Button 
                    onClick={handleSubmitSurvey} 
                    disabled={isSubmitting || Object.keys(answers).length < sortedQuestions.length}
                    className="w-full md:w-auto"
                  >
                    {isSubmitting ? "Enviando..." : "Enviar Encuesta"}
                    <SendIcon className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <Alert>
              <AlertCircleIcon className="h-4 w-4 mr-2" />
              <AlertTitle>No se encontró la encuesta</AlertTitle>
              <AlertDescription>
                La encuesta solicitada no existe o no tiene preguntas configuradas.
              </AlertDescription>
            </Alert>
          )}
        </div>
        
        <Footer />
      </main>
    </div>
  );
}