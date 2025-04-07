import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from "recharts";
import { AlertCircleIcon, DownloadIcon, RefreshCwIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function UserEvaluation() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  
  // Interfaz para un Centro CIT
  interface CITCenter {
    id: number;
    name: string;
    mission?: string | null;
    vision?: string | null;
    objectives?: string | null;
    location: string;
    contactEmail: string;
    contactPhone?: string | null;
    latitude?: string | null;
    longitude?: string | null;
    demographicData?: any | null;
    economicData?: any | null;
    infrastructureData?: any | null;
    associativeData?: any | null;
    workLines?: string | null;
    allianceCount?: number | null;
    teamSize?: number | null;
    status?: string | null;
    createdAt: string;
  }

  // Interfaz para acciones CIT
  interface CitAction {
    id: number;
    citCenterId: number | null;
    title: string;
    description: string;
    status: string;
    startDate: string;
    endDate?: string | null;
    location: string;
    actionType: string;
    participants: string;
    evaluationScore?: number | null;
    evaluationComments?: string | null;
    createdAt: string;
    updatedAt: string;
  }

  // Consulta para obtener métricas del centro CIT específico del usuario
  const { data: citCenter, isLoading: isLoadingCenter } = useQuery<CITCenter>({
    queryKey: ["/api/cit-centers", user?.citCenterId],
    enabled: !!user?.citCenterId,
  });
  
  // Consulta para obtener acciones del centro CIT
  const { data: citActions, isLoading: isLoadingActions } = useQuery<CitAction[]>({
    queryKey: ["/api/cit-centers", user?.citCenterId, "actions"],
    queryFn: async () => {
      const response = await fetch(`/api/cit-actions?citCenterId=${user?.citCenterId}`);
      if (!response.ok) throw new Error("Error al cargar las acciones");
      return response.json();
    },
    enabled: !!user?.citCenterId,
  });
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Datos de ejemplo para las gráficas (en un caso real estos vendrían del backend filtrados por el citCenterId)
  const getActionData = () => {
    // Si no hay datos reales, devolvemos un array vacío
    if (!citActions || citActions.length === 0) return [];
    
    // Simplificar los datos para mostrar en la gráfica
    const typeCount: Record<string, number> = {};
    
    citActions.forEach((action: any) => {
      const type = action.actionType;
      typeCount[type] = (typeCount[type] || 0) + 1;
    });
    
    return Object.entries(typeCount).map(([name, value]) => ({
      name,
      value
    }));
  };
  
  // Colores para la gráfica de tipos de acciones
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];
  
  // Estado de la evaluación basado en las acciones del CIT
  const getEvaluationStatus = () => {
    if (!citActions || citActions.length === 0) return "pending";
    
    const completedActions = citActions.filter((action: any) => action.status === "completed").length;
    const totalActions = citActions.length;
    
    const completionRate = totalActions > 0 ? completedActions / totalActions : 0;
    
    if (completionRate >= 0.8) return "excellent";
    if (completionRate >= 0.6) return "good";
    if (completionRate >= 0.4) return "average";
    return "needs_improvement";
  };
  
  // Mapeo de estados de evaluación a etiquetas y colores
  const evaluationStatusMap: Record<string, { label: string, color: string, badge: string }> = {
    excellent: { 
      label: "Excelente", 
      color: "text-green-600", 
      badge: "bg-green-100 text-green-800"
    },
    good: { 
      label: "Bueno", 
      color: "text-blue-600", 
      badge: "bg-blue-100 text-blue-800"
    },
    average: { 
      label: "Regular", 
      color: "text-yellow-600", 
      badge: "bg-yellow-100 text-yellow-800"
    },
    needs_improvement: { 
      label: "Necesita mejora", 
      color: "text-orange-600", 
      badge: "bg-orange-100 text-orange-800"
    },
    pending: { 
      label: "Pendiente de evaluación", 
      color: "text-gray-600", 
      badge: "bg-gray-100 text-gray-800"
    }
  };
  
  // Obtener el estado de evaluación
  const evaluationStatus = getEvaluationStatus();
  const statusInfo = evaluationStatusMap[evaluationStatus];

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col overflow-y-auto bg-background">
        <Header onToggleSidebar={toggleSidebar} />
        
        <div className="p-4 md:p-6 space-y-6 flex-1">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold">Evaluación de Mi Centro CIT</h1>
              <p className="text-muted-foreground">Métricas y desempeño de tu Centro de Innovación Territorial</p>
            </div>
            
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <RefreshCwIcon className="h-4 w-4 mr-1" />
                Actualizar
              </Button>
              <Button variant="outline" size="sm">
                <DownloadIcon className="h-4 w-4 mr-1" />
                Exportar
              </Button>
            </div>
          </div>
          
          {isLoadingCenter ? (
            <Card>
              <CardContent className="pt-6">
                <Skeleton className="h-8 w-2/3 mb-4" />
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-3/4" />
              </CardContent>
            </Card>
          ) : !citCenter ? (
            <Card>
              <CardContent className="py-6">
                <div className="flex items-center justify-center flex-col text-center p-6">
                  <AlertCircleIcon className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No tienes un Centro CIT asignado</h3>
                  <p className="text-sm text-muted-foreground">
                    Para ver la evaluación de un Centro CIT, tu cuenta debe estar vinculada a uno.
                    Contacta con el administrador si crees que esto es un error.
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Tarjeta de estado de evaluación */}
              <Card className="card-shadow border-l-4 border-primary">
                <CardContent className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-start">
                      <AlertCircleIcon className="h-5 w-5 mr-3 text-primary mt-0.5" />
                      <div>
                        <h3 className="font-medium text-lg mb-1">Estado de Evaluación</h3>
                        <div className="flex items-center gap-2">
                          <Badge className={statusInfo.badge}>
                            {statusInfo.label}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="font-medium text-lg mb-1">Centro CIT</h3>
                      <p className="text-sm font-medium">{citCenter.name}</p>
                      <p className="text-xs text-muted-foreground">{citCenter.location}</p>
                    </div>
                    
                    <div>
                      <h3 className="font-medium text-lg mb-1">Acciones Registradas</h3>
                      <p className="text-sm font-medium">
                        {isLoadingActions ? (
                          <Skeleton className="h-4 w-12 inline-block" />
                        ) : (
                          citActions ? citActions.length : 0
                        )} acciones
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {isLoadingActions ? (
                          <Skeleton className="h-3 w-24 inline-block" />
                        ) : (
                          citActions ? 
                            `${citActions.filter((a: any) => a.status === "completed").length} completadas` : 
                            "0 completadas"
                        )}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Gráficos y análisis */}
              <Tabs defaultValue="actions" className="w-full mt-6">
                <TabsList className="mb-6 justify-start">
                  <TabsTrigger value="actions">Acciones CIT</TabsTrigger>
                  <TabsTrigger value="surveys">Encuestas</TabsTrigger>
                  <TabsTrigger value="metrics">Métricas</TabsTrigger>
                </TabsList>
                
                {/* Pestaña de Acciones CIT */}
                <TabsContent value="actions">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2">
                      <Card className="card-shadow">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-lg font-heading">Listado de Acciones</CardTitle>
                          <CardDescription>Acciones realizadas o planificadas por tu Centro CIT</CardDescription>
                        </CardHeader>
                        <CardContent>
                          {isLoadingActions ? (
                            <div className="space-y-3">
                              {[1, 2, 3].map(i => (
                                <div key={i} className="flex flex-col gap-2">
                                  <Skeleton className="h-5 w-2/3" />
                                  <Skeleton className="h-4 w-full" />
                                  <Skeleton className="h-4 w-1/2" />
                                </div>
                              ))}
                            </div>
                          ) : !citActions || citActions.length === 0 ? (
                            <div className="text-center py-10">
                              <p className="text-muted-foreground">No hay acciones registradas para este Centro CIT</p>
                            </div>
                          ) : (
                            <div className="space-y-4">
                              {citActions.map((action: any) => (
                                <div key={action.id} className="border-b pb-4 last:border-0">
                                  <div className="flex items-center justify-between mb-2">
                                    <h3 className="font-medium">{action.title}</h3>
                                    <Badge className={
                                      action.status === "completed" ? "bg-green-100 text-green-800" :
                                      action.status === "in_progress" ? "bg-blue-100 text-blue-800" :
                                      "bg-yellow-100 text-yellow-800"
                                    }>
                                      {action.status === "completed" ? "Completada" :
                                      action.status === "in_progress" ? "En progreso" :
                                      "Planificada"}
                                    </Badge>
                                  </div>
                                  <p className="text-sm text-muted-foreground mb-2">{action.description}</p>
                                  <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs">
                                    <span className="text-muted-foreground">
                                      Tipo: <span className="font-medium">{action.actionType}</span>
                                    </span>
                                    <span className="text-muted-foreground">
                                      Fecha: <span className="font-medium">
                                        {new Date(action.startDate).toLocaleDateString()}
                                      </span>
                                    </span>
                                    <span className="text-muted-foreground">
                                      Participantes: <span className="font-medium">{action.participants}</span>
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                    
                    <div>
                      <Card className="card-shadow">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-lg font-heading">Tipos de Acciones</CardTitle>
                        </CardHeader>
                        <CardContent>
                          {isLoadingActions ? (
                            <div className="h-60 flex items-center justify-center">
                              <Skeleton className="h-40 w-40 rounded-full" />
                            </div>
                          ) : !citActions || citActions.length === 0 ? (
                            <div className="text-center py-10">
                              <p className="text-muted-foreground">No hay datos disponibles</p>
                            </div>
                          ) : (
                            <div className="h-60">
                              <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                  <Pie
                                    data={getActionData()}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    outerRadius={60}
                                    fill="#8884d8"
                                    dataKey="value"
                                    nameKey="name"
                                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                  >
                                    {getActionData().map((entry: any, index: number) => (
                                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                  </Pie>
                                  <Tooltip formatter={(value) => [`${value} acciones`, undefined]} />
                                </PieChart>
                              </ResponsiveContainer>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </TabsContent>
                
                {/* Pestaña de Encuestas */}
                <TabsContent value="surveys">
                  <Card className="card-shadow">
                    <CardHeader className="pb-2 flex justify-between items-center">
                      <div>
                        <CardTitle className="text-lg font-heading">Encuestas de Evaluación</CardTitle>
                        <CardDescription>
                          Encuestas disponibles para evaluar el desempeño de tu Centro CIT
                        </CardDescription>
                      </div>
                      <Button onClick={() => window.location.href = "/encuestas"}>
                        Ver todas las encuestas
                      </Button>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">
                          Participa en las encuestas para ayudar a evaluar y mejorar el desempeño
                          de tu Centro de Innovación Territorial. Tu feedback es importante para
                          el desarrollo continuo de la red CIT.
                        </p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
                          <Card>
                            <CardContent className="p-4">
                              <h3 className="font-medium mb-2">Encuestas Disponibles</h3>
                              <div className="text-3xl font-semibold">3</div>
                              <div className="text-xs text-muted-foreground mt-1">Pendientes de respuesta</div>
                            </CardContent>
                          </Card>
                          
                          <Card>
                            <CardContent className="p-4">
                              <h3 className="font-medium mb-2">Encuestas Completadas</h3>
                              <div className="text-3xl font-semibold">5</div>
                              <div className="text-xs text-green-500 mt-1">Gracias por tu participación</div>
                            </CardContent>
                          </Card>
                          
                          <Card>
                            <CardContent className="p-4">
                              <h3 className="font-medium mb-2">Satisfacción CIT</h3>
                              <div className="text-3xl font-semibold">4.2/5</div>
                              <div className="text-xs text-green-500 mt-1">↑ 0.3 vs evaluación anterior</div>
                            </CardContent>
                          </Card>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
                
                {/* Pestaña de Métricas */}
                <TabsContent value="metrics">
                  <Card className="card-shadow">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg font-heading">Métricas de Desempeño</CardTitle>
                      <CardDescription>
                        Indicadores clave para evaluar el desempeño de tu Centro CIT
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <Card>
                          <CardContent className="p-4">
                            <h3 className="text-sm font-medium text-muted-foreground mb-1">Acciones Completadas</h3>
                            <div className="text-2xl font-semibold">
                              {isLoadingActions ? (
                                <Skeleton className="h-7 w-12 inline-block" />
                              ) : (
                                citActions ? 
                                  citActions.filter((a: any) => a.status === "completed").length : 0
                              )}
                            </div>
                          </CardContent>
                        </Card>
                        
                        <Card>
                          <CardContent className="p-4">
                            <h3 className="text-sm font-medium text-muted-foreground mb-1">Acciones en Progreso</h3>
                            <div className="text-2xl font-semibold">
                              {isLoadingActions ? (
                                <Skeleton className="h-7 w-12 inline-block" />
                              ) : (
                                citActions ? 
                                  citActions.filter((a: any) => a.status === "in_progress").length : 0
                              )}
                            </div>
                          </CardContent>
                        </Card>
                        
                        <Card>
                          <CardContent className="p-4">
                            <h3 className="text-sm font-medium text-muted-foreground mb-1">Stakeholders</h3>
                            <div className="text-2xl font-semibold">
                              {isLoadingCenter ? (
                                <Skeleton className="h-7 w-12 inline-block" />
                              ) : (
                                citCenter.allianceCount || "N/A"
                              )}
                            </div>
                          </CardContent>
                        </Card>
                        
                        <Card>
                          <CardContent className="p-4">
                            <h3 className="text-sm font-medium text-muted-foreground mb-1">Evaluación</h3>
                            <div className="text-2xl font-semibold">
                              <span className={statusInfo.color}>{statusInfo.label}</span>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                      
                      <div className="border rounded-lg p-4">
                        <h3 className="font-medium mb-4">Notas de Evaluación</h3>
                        <p className="text-sm text-muted-foreground">
                          {evaluationStatus === "excellent" && "Tu Centro CIT está demostrando un excelente desempeño. Continúa con las buenas prácticas y considera compartir tu experiencia con otros centros."}
                          {evaluationStatus === "good" && "Tu Centro CIT muestra un buen desempeño. Existen oportunidades para mejorar en algunos aspectos, pero en general está en buen camino."}
                          {evaluationStatus === "average" && "Tu Centro CIT muestra un desempeño adecuado, pero se recomienda incrementar el número de acciones completadas y trabajar en las áreas de mejora identificadas."}
                          {evaluationStatus === "needs_improvement" && "Tu Centro CIT necesita mejorar su desempeño. Recomendamos revisar la planificación de acciones y trabajar en completar las actividades pendientes."}
                          {evaluationStatus === "pending" && "No hay suficientes datos para realizar una evaluación completa de tu Centro CIT. Se recomienda registrar acciones y participar en las encuestas de evaluación."}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </>
          )}
        </div>
        
        <Footer />
      </main>
    </div>
  );
}