import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { usePermissions } from "@/hooks/use-permissions";
import { ProtectedRoute } from "@/lib/protected-route";
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from "docx";
import { saveAs } from "file-saver";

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
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Gráficos
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// Íconos
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  BarChartIcon,
  CalendarIcon,
  DownloadIcon,
  FileTextIcon,
  ListIcon,
  PieChartIcon,
} from "lucide-react";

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

interface SurveyResponse {
  id: number;
  surveyId: number;
  userId: number | null;
  submittedAt: string;
}

interface SurveyAnswer {
  id: number;
  responseId: number;
  questionId: number;
  answerValueNumeric: number | null;
  answerValueText: string | null;
}

interface SurveyResultsData {
  totalResponses: number;
  completionRate: number;
  averageTimeToComplete: number;
  questionResults: {
    [questionId: number]: {
      questionText: string;
      questionType: string;
      options?: string[];
      numericResults?: {
        average: number;
        median: number;
        distribution: {
          [value: string]: number;
        };
      };
      textResults?: string[];
      multipleChoiceResults?: {
        [option: string]: number;
      };
    };
  };
}

const COLORS = [
  '#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', 
  '#82CA9D', '#FAA79F', '#9DD179', '#A88CD5', '#6B8CC3'
];

export default function SurveyResultsPage() {
  const { hasRole } = usePermissions();
  const [, navigate] = useLocation();
  
  // Obtener el ID de la encuesta de la URL
  const [, params] = useRoute<{ id: string }>("/survey-results/:id");
  const surveyId = params ? parseInt(params.id) : 0;
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [period, setPeriod] = useState("all");
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedQuestionId, setSelectedQuestionId] = useState<number | null>(null);

  // Consulta para obtener la encuesta
  const { data: survey, isLoading: isLoadingSurvey, error: surveyError } = useQuery<Survey>({
    queryKey: ['/api/surveys', surveyId],
    enabled: surveyId > 0 && hasRole(['admin', 'manager'])
  });

  // Consulta para obtener las preguntas de la encuesta
  const { data: questions, isLoading: isLoadingQuestions, error: questionsError } = useQuery<SurveyQuestion[]>({
    queryKey: [`/api/surveys/${surveyId}/questions`],
    enabled: surveyId > 0 && hasRole(['admin', 'manager'])
  });

  // Consulta para obtener los resultados de la encuesta
  const { data: results, isLoading: isLoadingResults, error: resultsError } = useQuery<SurveyResultsData>({
    queryKey: ['/api/monitoring/surveys', surveyId, 'results', period],
    enabled: surveyId > 0 && hasRole(['admin', 'manager'])
  });

  // Ordenar preguntas por su campo 'order'
  const sortedQuestions = questions?.sort((a, b) => a.order - b.order);

  // Establecer la primera pregunta como seleccionada por defecto
  useState(() => {
    if (sortedQuestions && sortedQuestions.length > 0 && !selectedQuestionId) {
      setSelectedQuestionId(sortedQuestions[0].id);
    }
  });

  // Obtener resultados para la pregunta seleccionada
  const selectedQuestionResults = selectedQuestionId && results?.questionResults[selectedQuestionId];
  const selectedQuestion = selectedQuestionId && questions?.find(q => q.id === selectedQuestionId);

  // Preparar datos para gráficos
  const prepareChartData = () => {
    if (!selectedQuestionResults || !selectedQuestion) return [];
    
    if (selectedQuestion.questionType === 'scale_0_10' || selectedQuestion.questionType === 'scale_1_5') {
      const distribution = selectedQuestionResults.numericResults?.distribution || {};
      return Object.entries(distribution).map(([value, count]) => ({
        name: value,
        count
      }));
    } else if (selectedQuestion.questionType === 'multiple_choice') {
      const results = selectedQuestionResults.multipleChoiceResults || {};
      return Object.entries(results).map(([option, count]) => ({
        name: option,
        count
      }));
    }
    
    return [];
  };

  const chartData = prepareChartData();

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

  // Función para exportar resultados como CSV
  const exportToCSV = () => {
    if (!results || !questions) return;

    let csv = 'Resultados de Encuesta: ' + (survey?.title || 'Sin título') + '\n\n';
    csv += 'Total de respuestas: ' + results.totalResponses + '\n';
    csv += 'Tasa de finalización: ' + results.completionRate + '%\n';
    csv += 'Tiempo promedio para completar: ' + results.averageTimeToComplete + ' minutos\n\n';
    
    // Exportar resultados por pregunta
    csv += 'RESULTADOS POR PREGUNTA\n\n';
    
    sortedQuestions?.forEach(question => {
      const questionResults = results.questionResults[question.id];
      if (!questionResults) return;
      
      csv += 'Pregunta: ' + questionResults.questionText + '\n';
      csv += 'Tipo: ' + questionResults.questionType + '\n';
      
      if (question.questionType === 'scale_0_10' || question.questionType === 'scale_1_5') {
        if (questionResults.numericResults) {
          csv += 'Promedio: ' + questionResults.numericResults.average + '\n';
          csv += 'Mediana: ' + questionResults.numericResults.median + '\n';
          csv += 'Distribución:\n';
          Object.entries(questionResults.numericResults.distribution).forEach(([value, count]) => {
            csv += value + ': ' + count + '\n';
          });
        }
      } else if (question.questionType === 'multiple_choice') {
        if (questionResults.multipleChoiceResults) {
          csv += 'Distribución:\n';
          Object.entries(questionResults.multipleChoiceResults).forEach(([option, count]) => {
            csv += option + ': ' + count + '\n';
          });
        }
      } else if (question.questionType === 'free_text') {
        if (questionResults.textResults) {
          csv += 'Respuestas:\n';
          questionResults.textResults.forEach((text, index) => {
            csv += (index + 1) + '. ' + text + '\n';
          });
        }
      }
      
      csv += '\n';
    });
    
    // Crear archivo y descargarlo
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'resultados_encuesta_' + surveyId + '.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  // Función para exportar resultados como Word (DOCX)
  const exportToWord = () => {
    if (!results || !questions || !survey) return;
    
    try {
      // Crear un documento más sencillo
      const doc = new Document({
        sections: [{
          properties: {},
          children: [
            new Paragraph({
              text: `Resultados de Encuesta: ${survey.title || 'Sin título'}`,
              heading: HeadingLevel.HEADING_1
            }),
            new Paragraph({ text: "" }),
            new Paragraph({
              text: `Total de respuestas: ${results.totalResponses}`,
            }),
            new Paragraph({
              text: `Tasa de finalización: ${results.completionRate}%`
            }),
            new Paragraph({
              text: `Tiempo promedio para completar: ${results.averageTimeToComplete} minutos`
            }),
            new Paragraph({ text: "" }),
            new Paragraph({
              text: "Resultados detallados por pregunta:",
              heading: HeadingLevel.HEADING_2
            }),
          ]
        }]
      });
      
      // Generar y descargar el archivo simplificado
      Packer.toBlob(doc).then(blob => {
        saveAs(blob, `resultados_encuesta_${surveyId}.docx`);
        alert("Descarga iniciada. Se generó un documento simple. Para detalles completos, use la exportación CSV.");
      }).catch(err => {
        console.error("Error al generar documento Word:", err);
        alert("Error al generar el documento Word. Intente con la exportación CSV.");
      });
    } catch (error) {
      console.error("Error al crear documento Word:", error);
      alert("Error al crear el documento Word. Intente con la exportación CSV.");
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Si ocurre un error al cargar
  if (surveyError || questionsError || resultsError) {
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
                Error al cargar los datos de resultados de la encuesta.
                Por favor, inténtalo de nuevo más tarde o contacta con el administrador.
              </AlertDescription>
            </Alert>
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
            onClick={() => navigate('/encuestas-admin')}
            className="mb-4"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-1" />
            Volver a administración
          </Button>
          
          {isLoadingSurvey || isLoadingQuestions || isLoadingResults ? (
            <div className="space-y-4">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
              <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
              </div>
              <Skeleton className="h-64 w-full mt-4" />
            </div>
          ) : survey && questions && results ? (
            <div>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                  <h1 className="text-2xl font-bold">Resultados: {survey.title}</h1>
                  {survey.description && (
                    <p className="text-muted-foreground mt-1">{survey.description}</p>
                  )}
                </div>
                
                <div className="flex items-center gap-2">
                  <Select
                    value={period}
                    onValueChange={setPeriod}
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Seleccionar período" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos los tiempos</SelectItem>
                      <SelectItem value="last30days">Últimos 30 días</SelectItem>
                      <SelectItem value="last90days">Últimos 90 días</SelectItem>
                      <SelectItem value="thisyear">Este año</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <div className="flex space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={exportToCSV}
                    >
                      <DownloadIcon className="h-4 w-4 mr-1" />
                      Exportar CSV
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={exportToWord}
                    >
                      <FileTextIcon className="h-4 w-4 mr-1" />
                      Exportar Word
                    </Button>
                  </div>
                </div>
              </div>
              
              <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
                <TabsList>
                  <TabsTrigger value="overview">
                    <BarChartIcon className="h-4 w-4 mr-1" />
                    Resumen
                  </TabsTrigger>
                  <TabsTrigger value="questions">
                    <ListIcon className="h-4 w-4 mr-1" />
                    Por Pregunta
                  </TabsTrigger>
                  <TabsTrigger value="responses">
                    <FileTextIcon className="h-4 w-4 mr-1" />
                    Respuestas
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="overview" className="mt-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Total de Respuestas</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{results.totalResponses}</div>
                        <p className="text-xs text-muted-foreground">
                          Período: {period === 'all' ? 'Todos los tiempos' : 
                                  period === 'last30days' ? 'Últimos 30 días' : 
                                  period === 'last90days' ? 'Últimos 90 días' : 'Este año'}
                        </p>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Tasa de Finalización</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{results.completionRate}%</div>
                        <p className="text-xs text-muted-foreground">
                          Porcentaje de encuestas completadas totalmente
                        </p>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Tiempo Promedio</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{results.averageTimeToComplete} min</div>
                        <p className="text-xs text-muted-foreground">
                          Tiempo promedio para completar la encuesta
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                  
                  {/* Gráfico general de respuestas por pregunta */}
                  <Card className="mb-6">
                    <CardHeader>
                      <CardTitle>Distribución de Respuestas por Pregunta</CardTitle>
                      <CardDescription>
                        Visualización de las respuestas recibidas para cada pregunta de la encuesta
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={sortedQuestions?.map(question => {
                              const questionResults = results.questionResults[question.id];
                              let totalResponses = 0;
                              
                              if (question.questionType === 'scale_0_10' || question.questionType === 'scale_1_5') {
                                totalResponses = Object.values(questionResults?.numericResults?.distribution || {}).reduce((a, b) => a + b, 0);
                              } else if (question.questionType === 'multiple_choice') {
                                totalResponses = Object.values(questionResults?.multipleChoiceResults || {}).reduce((a, b) => a + b, 0);
                              } else if (question.questionType === 'free_text') {
                                totalResponses = questionResults?.textResults?.length || 0;
                              }
                              
                              return {
                                name: `P${question.order}`,
                                fullName: question.questionText,
                                totalResponses,
                              };
                            })}
                            margin={{ top: 20, right: 30, left: 20, bottom: 90 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" angle={-45} textAnchor="end" height={70} />
                            <YAxis />
                            <Tooltip 
                              formatter={(value, name, props) => [`${value} respuestas`, props.payload.fullName]}
                            />
                            <Bar dataKey="totalResponses" fill="#8884d8" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
                
                <TabsContent value="questions" className="mt-6">
                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    <Card className="lg:col-span-1">
                      <CardHeader>
                        <CardTitle className="text-lg">Preguntas</CardTitle>
                      </CardHeader>
                      <CardContent className="p-0">
                        <div className="overflow-y-auto max-h-96">
                          <div className="px-4 py-2 bg-muted/20 flex items-center justify-between">
                            <span className="font-medium">Nº</span>
                            <span className="font-medium">Pregunta</span>
                          </div>
                          {sortedQuestions?.map(question => (
                            <div 
                              key={question.id}
                              className={`px-4 py-3 border-b cursor-pointer hover:bg-secondary/20 transition-colors ${selectedQuestionId === question.id ? 'bg-secondary/10' : ''}`}
                              onClick={() => setSelectedQuestionId(question.id)}
                            >
                              <div className="flex items-center gap-3">
                                <span className="text-sm font-medium">{question.order}</span>
                                <div className="flex-1">
                                  <p className="text-sm font-medium line-clamp-2">{question.questionText}</p>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {question.questionType === 'scale_0_10' ? 'Escala 0-10' : 
                                    question.questionType === 'scale_1_5' ? 'Escala 1-5' : 
                                    question.questionType === 'multiple_choice' ? 'Opción múltiple' : 
                                    'Texto libre'}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card className="lg:col-span-3">
                      {selectedQuestionResults && selectedQuestion ? (
                        <>
                          <CardHeader>
                            <CardTitle>
                              {selectedQuestionResults.questionText}
                            </CardTitle>
                            <CardDescription>
                              {selectedQuestion.questionType === 'scale_0_10' ? 'Escala 0-10' : 
                              selectedQuestion.questionType === 'scale_1_5' ? 'Escala 1-5' : 
                              selectedQuestion.questionType === 'multiple_choice' ? 'Opción múltiple' : 
                              'Texto libre'}
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            {(selectedQuestion.questionType === 'scale_0_10' || selectedQuestion.questionType === 'scale_1_5') && (
                              <div className="space-y-6">
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                  <div className="bg-muted/20 p-4 rounded-lg">
                                    <p className="text-sm text-muted-foreground">Promedio</p>
                                    <p className="text-2xl font-bold">
                                      {selectedQuestionResults.numericResults?.average.toFixed(1) || 'N/A'}
                                    </p>
                                  </div>
                                  <div className="bg-muted/20 p-4 rounded-lg">
                                    <p className="text-sm text-muted-foreground">Mediana</p>
                                    <p className="text-2xl font-bold">
                                      {selectedQuestionResults.numericResults?.median || 'N/A'}
                                    </p>
                                  </div>
                                  <div className="bg-muted/20 p-4 rounded-lg">
                                    <p className="text-sm text-muted-foreground">Total Respuestas</p>
                                    <p className="text-2xl font-bold">
                                      {Object.values(selectedQuestionResults.numericResults?.distribution || {}).reduce((a, b) => a + b, 0)}
                                    </p>
                                  </div>
                                </div>
                                
                                <div className="h-72">
                                  <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                      data={chartData}
                                      margin={{ top: 20, right: 30, left: 20, bottom: 40 }}
                                    >
                                      <CartesianGrid strokeDasharray="3 3" />
                                      <XAxis dataKey="name" />
                                      <YAxis />
                                      <Tooltip />
                                      <Legend />
                                      <Bar dataKey="count" name="Respuestas" fill="#8884d8" />
                                    </BarChart>
                                  </ResponsiveContainer>
                                </div>
                                
                                <div className="flex justify-between text-sm text-muted-foreground pt-1">
                                  <span>{getScaleLabels(selectedQuestion.questionType).minLabel}</span>
                                  <span>{getScaleLabels(selectedQuestion.questionType).maxLabel}</span>
                                </div>
                              </div>
                            )}
                            
                            {selectedQuestion.questionType === 'multiple_choice' && (
                              <div className="space-y-6">
                                <div className="bg-muted/20 p-4 rounded-lg">
                                  <p className="text-sm text-muted-foreground">Total Respuestas</p>
                                  <p className="text-2xl font-bold">
                                    {Object.values(selectedQuestionResults.multipleChoiceResults || {}).reduce((a, b) => a + b, 0)}
                                  </p>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div className="h-72">
                                    <ResponsiveContainer width="100%" height="100%">
                                      <PieChart>
                                        <Pie
                                          data={chartData}
                                          innerRadius={60}
                                          outerRadius={80}
                                          paddingAngle={5}
                                          dataKey="count"
                                          nameKey="name"
                                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                        >
                                          {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                          ))}
                                        </Pie>
                                        <Tooltip />
                                      </PieChart>
                                    </ResponsiveContainer>
                                  </div>
                                  
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>Opción</TableHead>
                                        <TableHead className="text-right">Respuestas</TableHead>
                                        <TableHead className="text-right">Porcentaje</TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {chartData.map((entry, index) => {
                                        const total = chartData.reduce((sum, item) => sum + item.count, 0);
                                        const percentage = total > 0 ? (entry.count / total * 100).toFixed(1) : '0.0';
                                        
                                        return (
                                          <TableRow key={index}>
                                            <TableCell>{entry.name}</TableCell>
                                            <TableCell className="text-right">{entry.count}</TableCell>
                                            <TableCell className="text-right">{percentage}%</TableCell>
                                          </TableRow>
                                        );
                                      })}
                                    </TableBody>
                                  </Table>
                                </div>
                              </div>
                            )}
                            
                            {selectedQuestion.questionType === 'free_text' && (
                              <div className="space-y-4">
                                <div className="bg-muted/20 p-4 rounded-lg">
                                  <p className="text-sm text-muted-foreground">Total Respuestas</p>
                                  <p className="text-2xl font-bold">
                                    {selectedQuestionResults.textResults?.length || 0}
                                  </p>
                                </div>
                                
                                {selectedQuestionResults.textResults && selectedQuestionResults.textResults.length > 0 ? (
                                  <div className="border rounded-md">
                                    <div className="p-3 border-b bg-muted/20">
                                      <h3 className="text-sm font-medium">Respuestas recibidas</h3>
                                    </div>
                                    <div className="p-0 max-h-96 overflow-y-auto">
                                      {selectedQuestionResults.textResults.map((text, index) => (
                                        <div 
                                          key={index} 
                                          className="p-3 border-b last:border-0"
                                        >
                                          <p className="text-sm whitespace-pre-wrap">{text}</p>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                ) : (
                                  <div className="text-center p-8 text-muted-foreground">
                                    No hay respuestas de texto disponibles
                                  </div>
                                )}
                              </div>
                            )}
                          </CardContent>
                        </>
                      ) : (
                        <div className="flex items-center justify-center p-8 h-full">
                          <div className="text-center text-muted-foreground">
                            <BarChartIcon className="h-12 w-12 mx-auto mb-4 opacity-30" />
                            <p>Selecciona una pregunta para ver sus resultados</p>
                          </div>
                        </div>
                      )}
                    </Card>
                  </div>
                </TabsContent>
                
                <TabsContent value="responses" className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Respuestas Individuales</CardTitle>
                      <CardDescription>
                        Visualización de todas las respuestas recibidas para esta encuesta
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {/* Esta sección mostraría una tabla con todas las respuestas individuales */}
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">
                          Funcionalidad de visualización de respuestas individuales en desarrollo.
                        </p>
                        <p className="text-muted-foreground mt-2">
                          Por favor, utiliza la exportación CSV para acceder a los datos detallados.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          ) : (
            <Alert>
              <AlertCircleIcon className="h-4 w-4 mr-2" />
              <AlertTitle>No se encontraron datos</AlertTitle>
              <AlertDescription>
                No se encontraron datos de la encuesta o aún no hay respuestas registradas.
              </AlertDescription>
            </Alert>
          )}
        </div>
        
        <Footer />
      </main>
    </div>
  );
}