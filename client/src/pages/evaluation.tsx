import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend, PieChart, Pie, Cell
} from "recharts";
import { 
  AlertCircleIcon, 
  DownloadIcon, 
  RefreshCwIcon 
} from "lucide-react";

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

export default function Evaluation() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Consulta para obtener métricas (en una implementación real se conectaría a la API)
  const { isLoading, refetch } = useQuery({
    queryKey: ["/api/dashboard-metrics"],
  });
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Formatear número con separador de miles
  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('es-ES').format(value);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col overflow-y-auto bg-background">
        <Header onToggleSidebar={toggleSidebar} />
        
        <div className="p-4 md:p-6 space-y-6 flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <h1 className="text-2xl font-heading font-semibold">Evaluación y Monitoreo</h1>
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
