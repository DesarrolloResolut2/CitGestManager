import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend, PieChart, Pie, Cell
} from "recharts";
import { 
  AlertCircleIcon, 
  DownloadIcon, 
  RefreshCwIcon,
  CheckCircleIcon,
  BarChart2Icon,
  FileTextIcon,
  UserIcon,
  ClipboardListIcon,
  CalendarIcon,
  StarIcon,
  ChevronRightIcon
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { usePermissions } from "@/hooks/use-permissions";

// Datos de ejemplo para las gráficas (esto sería reemplazado por datos reales de la API)
const projectData = [
  { name: 'Ene', activos: 18, completados: 4 },
  { name: 'Feb', activos: 20, completados: 5 },
  { name: 'Mar', activos: 22, completados: 6 },
  { name: 'Abr', activos: 24, completados: 8 },
  { name: 'May', activos: 25, completados: 9 },
  { name: 'Jun', activos: 26, completados: 11 },
  { name: 'Jul', activos: 24, completados: 15 },
  { name: 'Ago', activos: 22, completados: 18 },
  { name: 'Sep', activos: 20, completados: 20 },
  { name: 'Oct', activos: 24, completados: 21 },
  { name: 'Nov', activos: 25, completados: 22 },
  { name: 'Dic', activos: 26, completados: 24 },
];

const territoryData = [
  { name: 'Zona Norte', municipios: 12, proyectos: 18 },
  { name: 'Zona Este', municipios: 8, proyectos: 14 },
  { name: 'Zona Sur', municipios: 15, proyectos: 22 },
  { name: 'Zona Oeste', municipios: 12, proyectos: 16 },
];

const statusData = [
  { name: 'Activo', value: 24, color: 'hsl(var(--status-active))' },
  { name: 'Pendiente', value: 8, color: 'hsl(var(--status-pending))' },
  { name: 'Planificación', value: 12, color: 'hsl(var(--status-planning))' },
  { name: 'Retrasado', value: 6, color: 'hsl(var(--status-delayed))' },
  { name: 'Completado', value: 22, color: 'hsl(var(--status-completed))' },
];

const participationData = [
  { name: 'Ene', stakeholders: 42, eventos: 2 },
  { name: 'Feb', stakeholders: 48, eventos: 3 },
  { name: 'Mar', stakeholders: 56, eventos: 4 },
  { name: 'Abr', stakeholders: 64, eventos: 2 },
  { name: 'May', stakeholders: 78, eventos: 5 },
  { name: 'Jun', stakeholders: 86, eventos: 6 },
  { name: 'Jul', stakeholders: 92, eventos: 3 },
  { name: 'Ago', stakeholders: 88, eventos: 2 },
  { name: 'Sep', stakeholders: 106, eventos: 4 },
  { name: 'Oct', stakeholders: 122, eventos: 6 },
  { name: 'Nov', stakeholders: 126, eventos: 5 },
  { name: 'Dic', stakeholders: 132, eventos: 4 },
];

// Datos de ejemplo de acciones CIT 
const citActionsData = [
  {
    id: 1,
    title: "Taller de Innovación Agrícola",
    date: "2025-03-15",
    objective: "Introducir tecnologías innovadoras para la agricultura local",
    participants: "Agricultores locales, Universidad Tecnológica, Empresas de agrotecnología",
    description: "Taller teórico-práctico sobre implementación de sistemas de riego inteligente y monitoreo de cultivos",
    results: "25 agricultores capacitados, 3 proyectos piloto iniciados",
    citCenter: "CIT Lab Badajoz"
  },
  {
    id: 2,
    title: "Seminario de Transformación Digital",
    date: "2025-04-02",
    objective: "Fomentar la adopción de herramientas digitales en PYMES locales",
    participants: "PYMES regionales, Consultores tecnológicos, Cámara de Comercio",
    description: "Presentación de casos de éxito y asesoramiento personalizado sobre implementación de soluciones digitales",
    results: "12 empresas asesoradas, 8 planes de transformación digital iniciados",
    citCenter: "CIT Digital Cáceres"
  },
  {
    id: 3,
    title: "Networking Empresarial Red CIT",
    date: "2025-04-10",
    objective: "Crear sinergias entre empresas e instituciones del territorio",
    participants: "Empresarios locales, Instituciones públicas, Centros de investigación",
    description: "Jornada de presentaciones y encuentros bilaterales para identificar oportunidades de colaboración",
    results: "42 asistentes, 15 acuerdos de colaboración formalizados",
    citCenter: "CIT Lab Badajoz"
  }
];

// Datos de ejemplo de encuestas
const surveysData = [
  {
    id: 1,
    title: "Encuesta de Satisfacción CIT 2025",
    description: "Evaluación de la satisfacción con los servicios ofrecidos por el CIT",
    dateCreated: "2025-02-01",
    status: "active",
    responses: 34,
    averageRating: 4.5,
    citCenter: "CIT Lab Badajoz"
  },
  {
    id: 2,
    title: "Evaluación de Impacto de Proyectos",
    description: "Medición del impacto económico y social de los proyectos territoriales",
    dateCreated: "2025-03-15",
    status: "active",
    responses: 22,
    averageRating: 4.2,
    citCenter: "CIT Digital Cáceres"
  },
  {
    id: 3,
    title: "Opinión sobre Plataforma CITGEST",
    description: "Evaluación sobre la usabilidad y funcionalidades de la plataforma tecnológica",
    dateCreated: "2025-04-01",
    status: "active",
    responses: 18,
    averageRating: 3.8,
    citCenter: "Todos"
  }
];

export default function Evaluation() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  const { hasRole } = usePermissions();
  const isAdmin = user?.role === "admin";
  
  // Estado para filtrar datos según CIT
  const [selectedCITCenter, setSelectedCITCenter] = useState<string | null>(null);
  
  // Consulta para obtener métricas (en una implementación real se conectaría a la API)
  const { isLoading, refetch } = useQuery({
    queryKey: ["/api/dashboard-metrics"],
  });

  // Consulta para obtener información del CIT del usuario (simularemos estos datos)
  const { data: userCitCenter } = useQuery({
    queryKey: ["/api/user/citCenter"],
    enabled: !isAdmin, // Solo se ejecuta si no es admin
    // En una implementación real, aquí obtendríamos el CIT del usuario
    initialData: {
      id: 4,
      name: "CIT Lab Badajoz",
      location: "Badajoz",
      // ... otros datos del CIT
    }
  });
  
  // Filtrar las acciones CIT según el rol y el centro seleccionado
  const filteredCitActions = isAdmin 
    ? (selectedCITCenter 
        ? citActionsData.filter(action => action.citCenter === selectedCITCenter)
        : citActionsData)
    : citActionsData.filter(action => action.citCenter === userCitCenter?.name);
  
  // Filtrar las encuestas según el rol y el centro seleccionado
  const filteredSurveys = isAdmin
    ? (selectedCITCenter 
        ? surveysData.filter(survey => survey.citCenter === selectedCITCenter || survey.citCenter === "Todos")
        : surveysData)
    : surveysData.filter(survey => survey.citCenter === userCitCenter?.name || survey.citCenter === "Todos");
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Formatear número con separador de miles
  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('es-ES').format(value);
  };
  
  // Formatear fecha en formato español
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col overflow-y-auto bg-background">
        <Header onToggleSidebar={toggleSidebar} />
        
        <div className="p-4 md:p-6 space-y-6 flex-1">
          <div className="flex justify-end gap-4 mb-6">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                <RefreshCwIcon className="h-4 w-4 mr-1" />
                Actualizar
              </Button>
              <Button variant="outline" size="sm">
                <DownloadIcon className="h-4 w-4 mr-1" />
                Exportar Reportes
              </Button>
            </div>
          </div>
          
          {/* Alertas y notificaciones */}
          <Card className="card-shadow border-l-4 border-orange-500">
            <CardContent className="p-4">
              <div className="flex items-start">
                <AlertCircleIcon className="h-5 w-5 mr-3 text-orange-500 mt-0.5" />
                <div>
                  <h3 className="font-medium text-lg mb-1">Alertas del sistema</h3>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center">
                      <span className="h-2 w-2 rounded-full bg-orange-500 mr-2"></span>
                      <span>2 proyectos están retrasados y requieren atención.</span>
                    </li>
                    <li className="flex items-center">
                      <span className="h-2 w-2 rounded-full bg-green-500 mr-2"></span>
                      <span>La participación de stakeholders ha incrementado un 12% este trimestre.</span>
                    </li>
                    <li className="flex items-center">
                      <span className="h-2 w-2 rounded-full bg-blue-500 mr-2"></span>
                      <span>5 nuevos municipios se han incorporado a la red CIT.</span>
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Gráficos y reportes */}
          <div>
            <Tabs defaultValue="projects" className="w-full">
              <TabsList className="mb-6 justify-start">
                <TabsTrigger value="projects">Proyectos</TabsTrigger>
                <TabsTrigger value="territory">Territorio</TabsTrigger>
                <TabsTrigger value="participation">Participación</TabsTrigger>
                <TabsTrigger value="surveys">Encuestas</TabsTrigger>
                <TabsTrigger value="actions">Acciones CIT</TabsTrigger>
              </TabsList>
              
              {/* Pestaña de Proyectos */}
              <TabsContent value="projects">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Evolución de proyectos */}
                  <Card className="col-span-1 lg:col-span-2 card-shadow">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg font-heading">Evolución de Proyectos</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={projectData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                            <XAxis dataKey="name" stroke="#616161" />
                            <YAxis stroke="#616161" />
                            <Tooltip 
                              formatter={(value) => [`${value} proyectos`, undefined]}
                              labelFormatter={(label) => `${label} 2023`}
                            />
                            <Legend />
                            <Line type="monotone" dataKey="activos" name="Proyectos Activos" stroke="hsl(var(--primary))" activeDot={{ r: 8 }} />
                            <Line type="monotone" dataKey="completados" name="Proyectos Completados" stroke="hsl(var(--status-completed))" />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                  
                  {/* Estado de proyectos */}
                  <Card className="card-shadow">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg font-heading">Estado de Proyectos</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={statusData}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              outerRadius={80}
                              fill="#8884d8"
                              dataKey="value"
                              nameKey="name"
                              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            >
                              {statusData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(value) => [`${value} proyectos`, undefined]} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
              
              {/* Pestaña de Territorio */}
              <TabsContent value="territory">
                <div className="grid grid-cols-1 gap-6">
                  <Card className="card-shadow">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg font-heading">Distribución Territorial</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={territoryData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                            <XAxis dataKey="name" stroke="#616161" />
                            <YAxis stroke="#616161" />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="municipios" name="Municipios" fill="hsl(var(--secondary))" />
                            <Bar dataKey="proyectos" name="Proyectos" fill="hsl(var(--primary))" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
              
              {/* Pestaña de Participación */}
              <TabsContent value="participation">
                <div className="grid grid-cols-1 gap-6">
                  <Card className="card-shadow">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg font-heading">Evolución de Stakeholders y Eventos</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={participationData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                            <XAxis dataKey="name" stroke="#616161" />
                            <YAxis yAxisId="left" stroke="#616161" />
                            <YAxis yAxisId="right" orientation="right" stroke="#616161" />
                            <Tooltip />
                            <Legend />
                            <Line 
                              yAxisId="left" 
                              type="monotone" 
                              dataKey="stakeholders" 
                              name="Stakeholders Activos" 
                              stroke="hsl(var(--primary))" 
                              activeDot={{ r: 8 }} 
                            />
                            <Line 
                              yAxisId="right" 
                              type="monotone" 
                              dataKey="eventos" 
                              name="Eventos Realizados" 
                              stroke="hsl(var(--accent))" 
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
              
              {/* Pestaña de Encuestas */}
              <TabsContent value="surveys">
                <div className="grid grid-cols-1 gap-6">
                  <Card className="card-shadow">
                    <CardHeader className="pb-2 flex justify-between items-center">
                      <div>
                        <CardTitle className="text-lg font-heading">Encuestas de Evaluación</CardTitle>
                        {!isAdmin && userCitCenter && (
                          <CardDescription>
                            Mostrando encuestas para {userCitCenter.name}
                          </CardDescription>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {isAdmin && (
                          <select 
                            className="px-3 py-1.5 text-sm border rounded-md" 
                            value={selectedCITCenter || ""}
                            onChange={(e) => setSelectedCITCenter(e.target.value || null)}
                          >
                            <option value="">Todos los CIT</option>
                            <option value="CIT Lab Badajoz">CIT Lab Badajoz</option>
                            <option value="CIT Digital Cáceres">CIT Digital Cáceres</option>
                          </select>
                        )}
                        <Button variant="outline" size="sm" onClick={() => window.location.href = "/encuestas"}>
                          Ver Encuestas
                        </Button>
                        {isAdmin && (
                          <Button variant="default" size="sm" onClick={() => window.location.href = "/encuestas-admin"}>
                            Administrar
                          </Button>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-6">
                        <div>
                          <p className="text-sm text-muted-foreground mb-4">
                            El sistema de encuestas permite evaluar la satisfacción y el impacto de las actividades 
                            de los Centros de Innovación Territorial (CIT).
                            {isAdmin ? " Como administrador, puedes ver y gestionar todas las encuestas del sistema." : 
                              " Puedes ver y responder las encuestas disponibles para tu centro."}
                          </p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                            <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-none shadow-sm">
                              <CardContent className="p-4">
                                <h3 className="font-medium mb-2 flex items-center">
                                  <FileTextIcon className="h-4 w-4 mr-2 text-blue-500" />
                                  Encuestas Activas
                                </h3>
                                <div className="text-3xl font-semibold">{filteredSurveys.length}</div>
                                <div className="text-xs text-muted-foreground mt-1">Disponibles para responder</div>
                              </CardContent>
                            </Card>
                            
                            <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-none shadow-sm">
                              <CardContent className="p-4">
                                <h3 className="font-medium mb-2 flex items-center">
                                  <UserIcon className="h-4 w-4 mr-2 text-emerald-500" />
                                  Respuestas Totales
                                </h3>
                                <div className="text-3xl font-semibold">
                                  {filteredSurveys.reduce((sum, survey) => sum + survey.responses, 0)}
                                </div>
                                <div className="text-xs text-green-500 mt-1">↑ 22% vs trimestre anterior</div>
                              </CardContent>
                            </Card>
                            
                            <Card className="bg-gradient-to-br from-amber-50 to-yellow-50 border-none shadow-sm">
                              <CardContent className="p-4">
                                <h3 className="font-medium mb-2 flex items-center">
                                  <StarIcon className="h-4 w-4 mr-2 text-amber-500" />
                                  Satisfacción Media
                                </h3>
                                <div className="text-3xl font-semibold">
                                  {(filteredSurveys.reduce((sum, survey) => sum + survey.averageRating, 0) / 
                                    (filteredSurveys.length || 1)).toFixed(1)}/5
                                </div>
                                <div className="text-xs text-green-500 mt-1">↑ 0.3 vs trimestre anterior</div>
                              </CardContent>
                            </Card>
                          </div>
                        </div>
                        
                        <Separator />
                        
                        <div>
                          <h3 className="text-lg font-medium mb-4">Encuestas Disponibles</h3>
                          <div className="space-y-4">
                            {filteredSurveys.length > 0 ? (
                              filteredSurveys.map(survey => (
                                <Card key={survey.id} className="overflow-hidden">
                                  <div className="flex flex-col md:flex-row md:items-center">
                                    <div className="flex-1 p-4">
                                      <h4 className="font-medium">{survey.title}</h4>
                                      <p className="text-sm text-muted-foreground mt-1">{survey.description}</p>
                                      <div className="flex items-center gap-4 mt-2">
                                        <Badge variant="outline" className="bg-blue-50 text-xs">
                                          {survey.citCenter}
                                        </Badge>
                                        <span className="text-xs text-muted-foreground">
                                          Creada: {formatDate(survey.dateCreated)}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                          {survey.responses} respuestas
                                        </span>
                                      </div>
                                    </div>
                                    <div className="p-4 md:w-48 flex justify-end md:border-l bg-muted/10">
                                      <Button 
                                        variant="outline" 
                                        size="sm"
                                        onClick={() => window.location.href = `/encuesta/${survey.id}`}
                                      >
                                        <ChevronRightIcon className="h-4 w-4" />
                                        <span className="ml-1">Responder</span>
                                      </Button>
                                    </div>
                                  </div>
                                </Card>
                              ))
                            ) : (
                              <div className="text-center py-8">
                                <FileTextIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                <h3 className="text-lg font-medium">No hay encuestas disponibles</h3>
                                <p className="text-sm text-muted-foreground mt-1">
                                  No se encontraron encuestas para tu Centro CIT.
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
              
              {/* Pestaña de Acciones CIT */}
              <TabsContent value="actions">
                <div className="grid grid-cols-1 gap-6">
                  <Card className="card-shadow">
                    <CardHeader className="pb-2 flex justify-between items-center">
                      <div>
                        <CardTitle className="text-lg font-heading">Acciones CIT</CardTitle>
                        {!isAdmin && userCitCenter && (
                          <CardDescription>
                            Mostrando acciones para {userCitCenter.name}
                          </CardDescription>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {isAdmin && (
                          <select 
                            className="px-3 py-1.5 text-sm border rounded-md" 
                            value={selectedCITCenter || ""}
                            onChange={(e) => setSelectedCITCenter(e.target.value || null)}
                          >
                            <option value="">Todos los CIT</option>
                            <option value="CIT Lab Badajoz">CIT Lab Badajoz</option>
                            <option value="CIT Digital Cáceres">CIT Digital Cáceres</option>
                          </select>
                        )}
                        <Button 
                          variant="default" 
                          size="sm" 
                          onClick={() => window.location.href = "/acciones-cit"}
                        >
                          Gestionar Acciones
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-6">
                        <div>
                          <p className="text-sm text-muted-foreground mb-4">
                            Las Acciones CIT son actividades específicas realizadas por cada Centro de Innovación 
                            Territorial que contribuyen a los objetivos estratégicos de la red.
                            {isAdmin ? " Como administrador, puedes ver las acciones de todos los CIT." : 
                              " Aquí puedes ver las acciones realizadas por tu centro."}
                          </p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                            <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-none shadow-sm">
                              <CardContent className="p-4">
                                <h3 className="font-medium mb-2 flex items-center">
                                  <ClipboardListIcon className="h-4 w-4 mr-2 text-indigo-500" />
                                  Acciones Registradas
                                </h3>
                                <div className="text-3xl font-semibold">{filteredCitActions.length}</div>
                                <div className="text-xs text-green-500 mt-1">↑ 5 en el último mes</div>
                              </CardContent>
                            </Card>
                            
                            <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-none shadow-sm">
                              <CardContent className="p-4">
                                <h3 className="font-medium mb-2 flex items-center">
                                  <CheckCircleIcon className="h-4 w-4 mr-2 text-green-500" />
                                  Completadas
                                </h3>
                                <div className="text-3xl font-semibold">
                                  {Math.floor(filteredCitActions.length * 0.7)}
                                </div>
                                <div className="text-xs text-green-500 mt-1">↑ 3 este trimestre</div>
                              </CardContent>
                            </Card>
                            
                            <Card className="bg-gradient-to-br from-rose-50 to-pink-50 border-none shadow-sm">
                              <CardContent className="p-4">
                                <h3 className="font-medium mb-2 flex items-center">
                                  <CalendarIcon className="h-4 w-4 mr-2 text-rose-500" />
                                  Próximas
                                </h3>
                                <div className="text-3xl font-semibold">
                                  {Math.floor(filteredCitActions.length * 0.3)}
                                </div>
                                <div className="text-xs text-muted-foreground mt-1">Planificadas este mes</div>
                              </CardContent>
                            </Card>
                          </div>
                        </div>
                        
                        <Separator />
                        
                        <div>
                          <h3 className="text-lg font-medium mb-4">Acciones Recientes</h3>
                          <div className="space-y-4">
                            {filteredCitActions.length > 0 ? (
                              filteredCitActions.map(action => (
                                <Card key={action.id} className="overflow-hidden">
                                  <div className="p-4">
                                    <div className="flex items-center justify-between mb-3">
                                      <h4 className="font-medium text-lg">{action.title}</h4>
                                      <Badge variant="outline" className="bg-indigo-50 text-xs">
                                        {action.citCenter}
                                      </Badge>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                      <div>
                                        <p className="text-muted-foreground">
                                          <span className="font-medium text-foreground">Fecha: </span>
                                          {formatDate(action.date)}
                                        </p>
                                        <p className="text-muted-foreground mt-1">
                                          <span className="font-medium text-foreground">Objetivo: </span>
                                          {action.objective}
                                        </p>
                                        <p className="text-muted-foreground mt-1">
                                          <span className="font-medium text-foreground">Participantes: </span>
                                          {action.participants}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="text-muted-foreground">
                                          <span className="font-medium text-foreground">Descripción: </span>
                                          {action.description}
                                        </p>
                                        <p className="text-muted-foreground mt-1">
                                          <span className="font-medium text-foreground">Resultados: </span>
                                          {action.results}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                </Card>
                              ))
                            ) : (
                              <div className="text-center py-8">
                                <ClipboardListIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                <h3 className="text-lg font-medium">No hay acciones registradas</h3>
                                <p className="text-sm text-muted-foreground mt-1">
                                  No se encontraron acciones para tu Centro CIT.
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>
          
          {/* KPIs y Resumen */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="card-shadow">
              <CardContent className="p-4">
                <div className="text-sm text-neutral-500 mb-1">Proyectos Totales</div>
                <div className="text-2xl font-semibold">{formatNumber(72)}</div>
                <div className="text-xs text-green-500 mt-1">↑ 12% vs trimestre anterior</div>
              </CardContent>
            </Card>
            <Card className="card-shadow">
              <CardContent className="p-4">
                <div className="text-sm text-neutral-500 mb-1">Stakeholders Activos</div>
                <div className="text-2xl font-semibold">{formatNumber(132)}</div>
                <div className="text-xs text-green-500 mt-1">↑ 5% vs trimestre anterior</div>
              </CardContent>
            </Card>
            <Card className="card-shadow">
              <CardContent className="p-4">
                <div className="text-sm text-neutral-500 mb-1">Municipios Cubiertos</div>
                <div className="text-2xl font-semibold">{formatNumber(47)}</div>
                <div className="text-xs text-green-500 mt-1">↑ 8% vs trimestre anterior</div>
              </CardContent>
            </Card>
            <Card className="card-shadow">
              <CardContent className="p-4">
                <div className="text-sm text-neutral-500 mb-1">Eventos Realizados</div>
                <div className="text-2xl font-semibold">{formatNumber(38)}</div>
                <div className="text-xs text-green-500 mt-1">↑ 15% vs trimestre anterior</div>
              </CardContent>
            </Card>
          </div>
        </div>
        
        <Footer />
      </main>
    </div>
  );
}
