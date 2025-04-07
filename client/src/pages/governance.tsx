import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { 
  SearchIcon, 
  MapPinIcon, 
  PhoneIcon, 
  MailIcon, 
  BuildingIcon,
  UsersIcon,
  LightbulbIcon,
  TargetIcon,
  ArrowRightIcon,
  FileTextIcon,
  NetworkIcon,
  UserIcon,
  BookOpenIcon
} from "lucide-react";

export default function Governance() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Consulta para obtener centros CIT
  const { data: citCenters, isLoading: loadingCenters } = useQuery({
    queryKey: ["/api/cit-centers"],
  });

  // Consulta para obtener documentos normativos
  const { data: documents, isLoading: loadingDocs } = useQuery({
    queryKey: ["/api/documents"],
  });

  // Consulta para obtener stakeholders
  const { data: stakeholders, isLoading: loadingStakeholders } = useQuery({
    queryKey: ["/api/stakeholders"],
  });
  
  // Los useQuery no pueden ser usados dentro de otros componentes, así que usaremos un enfoque diferente
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Filtrar stakeholders por término de búsqueda
  const filteredStakeholders = stakeholders && Array.isArray(stakeholders)
    ? stakeholders.filter((stakeholder: any) => 
        stakeholder.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (stakeholder.contactPerson && stakeholder.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()))
      ) 
    : [];

  // Recuperar documentos normativos
  const normativas = documents && Array.isArray(documents)
    ? documents.filter((doc: any) => doc.type === 'normativa') 
    : [];

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col overflow-y-auto bg-background">
        <Header onToggleSidebar={toggleSidebar} />
        
        <div className="p-4 md:p-6 space-y-6 flex-1">
          
          <Tabs defaultValue="directorio" className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="directorio">Directorio CIT</TabsTrigger>
              <TabsTrigger value="normativas">Normativas</TabsTrigger>
              <TabsTrigger value="stakeholders">Stakeholders</TabsTrigger>
            </TabsList>
            
            {/* DIRECTORIO CIT */}
            <TabsContent value="directorio">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {loadingCenters ? (
                  // Skeleton loaders para carga
                  [...Array(2)].map((_, index) => (
                    <Card key={index} className="card-shadow">
                      <CardHeader>
                        <Skeleton className="h-7 w-48 mb-2" />
                        <Skeleton className="h-4 w-32" />
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <Skeleton className="h-16 w-full" />
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-full" />
                          <Skeleton className="h-4 w-3/4" />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <Skeleton className="h-5 w-full" />
                          <Skeleton className="h-5 w-full" />
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : citCenters && Array.isArray(citCenters) && citCenters.length > 0 ? (
                  // Mostrar centros CIT
                  citCenters.map((center: any) => (
                    <Card 
                      key={center.id} 
                      className="card-shadow hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 group border border-neutral-200 hover:border-primary/30"
                    >
                      <CardHeader className="group-hover:bg-primary/5 transition-colors duration-300">
                        <CardTitle className="flex items-center gap-2 group-hover:text-primary transition-colors duration-300">
                          <BuildingIcon className="h-5 w-5 text-primary" />
                          {center.name}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-1">
                          <MapPinIcon className="h-3.5 w-3.5" />
                          {center.location}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <h4 className="text-sm font-medium mb-1 flex items-center gap-1.5 group-hover:text-primary transition-colors duration-300">
                            <UsersIcon className="h-4 w-4 text-primary" />
                            Equipo
                          </h4>
                          {/* Usar teamSize como un indicador si está disponible */}
                          {center.teamSize ? (
                            <p className="text-xs text-neutral-600 pl-6">
                              {center.teamSize} profesionales
                            </p>
                          ) : (
                            <p className="text-xs text-neutral-500 italic pl-6">
                              Información de equipo no disponible
                            </p>
                          )}
                          
                          {/* Los detalles del equipo se mostrarán en la página de detalle del CIT */}
                        </div>
                        
                        <div className="space-y-2">
                          <h4 className="text-sm font-medium mb-1 flex items-center gap-1.5 group-hover:text-primary transition-colors duration-300">
                            <NetworkIcon className="h-4 w-4 text-primary" />
                            Alianzas
                          </h4>
                          {/* Usar allianceCount como un indicador si está disponible */}
                          {center.allianceCount ? (
                            <p className="text-xs text-neutral-600 pl-6">
                              {center.allianceCount} alianzas estratégicas
                            </p>
                          ) : (
                            <p className="text-xs text-neutral-500 italic pl-6">
                              Información de alianzas no disponible
                            </p>
                          )}
                          
                          {/* Los detalles de alianzas se mostrarán en la página de detalle del CIT */}
                        </div>
                        
                        <div className="space-y-2">
                          <h4 className="text-sm font-medium mb-1 flex items-center gap-1.5 group-hover:text-primary transition-colors duration-300">
                            <BookOpenIcon className="h-4 w-4 text-primary" />
                            Líneas de trabajo
                          </h4>
                          {/* Usar workLines como un indicador si está disponible */}
                          {center.workLines ? (
                            <p className="text-xs text-neutral-600 pl-6">
                              {center.workLines.split(',').map((line: string, index: number) => (
                                <Badge 
                                  key={index} 
                                  className="mr-1 mb-1 bg-green-50 hover:bg-green-100 text-green-700 border-green-200 transition-colors"
                                >
                                  {line.trim()}
                                </Badge>
                              ))}
                            </p>
                          ) : (
                            <p className="text-xs text-neutral-500 italic pl-6">
                              Información de líneas de trabajo no disponible
                            </p>
                          )}
                          
                          {/* Los detalles de líneas de trabajo se mostrarán en la página de detalle del CIT */}
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2">
                          {center.contactEmail && (
                            <div className="flex items-center text-xs text-neutral-600">
                              <MailIcon className="h-3.5 w-3.5 mr-1.5 text-neutral-500" />
                              {center.contactEmail}
                            </div>
                          )}
                          
                          {center.contactPhone && (
                            <div className="flex items-center text-xs text-neutral-600">
                              <PhoneIcon className="h-3.5 w-3.5 mr-1.5 text-neutral-500" />
                              {center.contactPhone}
                            </div>
                          )}
                        </div>
                        
                        <Link href={`/centro-cit/${center.id}`}>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full mt-2 group-hover:bg-primary group-hover:text-white transition-colors duration-200 font-medium"
                          >
                            Entrar
                            <ArrowRightIcon className="h-3.5 w-3.5 ml-1" />
                          </Button>
                        </Link>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  // Mensaje cuando no hay centros
                  <div className="col-span-full text-center py-12">
                    <BuildingIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-neutral-800 mb-1">No hay centros CIT registrados</h3>
                    <p className="text-neutral-500">Los centros de innovación territorial aparecerán aquí</p>
                  </div>
                )}
              </div>
            </TabsContent>
            
            {/* NORMATIVAS */}
            <TabsContent value="normativas">
              <div className="space-y-4">
                {loadingDocs ? (
                  // Skeleton loaders para carga
                  [...Array(3)].map((_, index) => (
                    <Card key={index} className="card-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start">
                          <Skeleton className="h-10 w-10 rounded mr-4" />
                          <div className="flex-1">
                            <Skeleton className="h-5 w-3/4 mb-2" />
                            <Skeleton className="h-4 w-1/2 mb-3" />
                            <div className="flex justify-between items-center">
                              <Skeleton className="h-4 w-20" />
                              <Skeleton className="h-8 w-24 rounded" />
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : normativas.length > 0 ? (
                  // Mostrar documentos normativos
                  normativas.map((doc: any) => (
                    <Card 
                      key={doc.id} 
                      className="card-shadow hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 group border border-neutral-200 hover:border-primary/30"
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start">
                          <div className="mr-4 group-hover:scale-110 transition-transform duration-300">
                            <div className="p-2 rounded-full bg-red-100 group-hover:bg-red-200 transition-colors duration-300">
                              <FileTextIcon className="h-6 w-6 text-red-500 group-hover:text-red-600 transition-colors duration-300" />
                            </div>
                          </div>
                          <div className="flex-1">
                            <h3 className="font-medium text-lg group-hover:text-primary transition-colors duration-300">{doc.title}</h3>
                            <p className="text-sm text-neutral-500 mb-3 group-hover:text-neutral-700 transition-colors duration-300">{doc.description || 'Sin descripción'}</p>
                            <div className="flex justify-between items-center">
                              <Badge variant="outline" className="group-hover:bg-primary/5 group-hover:border-primary/30 transition-all duration-300">Normativa oficial</Badge>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="gap-1 hover:bg-primary hover:text-white transition-colors duration-200 font-medium"
                                onClick={() => {
                                  // Implementación de interacción para descargar documento
                                  alert(`Descargando documento: ${doc.title}`);
                                  // Aquí iría la lógica de descarga
                                }}
                              >
                                <ArrowRightIcon className="h-4 w-4" />
                                Descargar
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  // Mensaje cuando no hay normativas
                  <div className="text-center py-12">
                    <FileTextIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-neutral-800 mb-1">No hay normativas disponibles</h3>
                    <p className="text-neutral-500">Las normativas y guías aparecerán aquí</p>
                  </div>
                )}
              </div>
            </TabsContent>
            
            {/* STAKEHOLDERS */}
            <TabsContent value="stakeholders">
              <div className="mb-6">
                <div className="relative flex w-full max-w-md mx-auto">
                  <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 h-4 w-4" />
                  <Input 
                    placeholder="Buscar stakeholders..." 
                    className="pl-10"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {loadingStakeholders ? (
                  // Skeleton loaders para carga
                  [...Array(6)].map((_, index) => (
                    <Card key={index} className="card-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center mb-3">
                          <Skeleton className="h-10 w-10 rounded-full mr-3" />
                          <div>
                            <Skeleton className="h-5 w-36 mb-1" />
                            <Skeleton className="h-3 w-24" />
                          </div>
                        </div>
                        <Skeleton className="h-4 w-full mb-2" />
                        <div className="flex justify-between mt-3">
                          <Skeleton className="h-6 w-20 rounded-full" />
                          <Skeleton className="h-8 w-8 rounded" />
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : filteredStakeholders.length > 0 ? (
                  // Mostrar stakeholders
                  filteredStakeholders.map((stakeholder: any) => (
                    <Card 
                      key={stakeholder.id} 
                      className="card-shadow hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 group border border-neutral-200 hover:border-primary/30"
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center mb-3">
                          <Avatar className="h-10 w-10 mr-3 ring-2 ring-transparent group-hover:ring-primary/30 transition-all duration-200">
                            <AvatarImage src="" alt={stakeholder.name} />
                            <AvatarFallback className="bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors duration-300">
                              {stakeholder.name.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="font-medium text-base group-hover:text-primary transition-colors duration-200">{stakeholder.name}</h3>
                            <p className="text-xs text-neutral-500">{stakeholder.type}</p>
                          </div>
                        </div>
                        
                        {stakeholder.description && (
                          <p className="text-sm text-neutral-600 mb-3 line-clamp-2">{stakeholder.description}</p>
                        )}
                        
                        {stakeholder.contactPerson && (
                          <div className="flex items-center text-xs text-neutral-600 mb-1 group-hover:text-neutral-700 transition-colors duration-200">
                            <UserIcon className="h-3 w-3 mr-1.5 text-neutral-500 group-hover:text-primary transition-colors duration-200" />
                            {stakeholder.contactPerson}
                          </div>
                        )}
                        
                        {stakeholder.contactEmail && (
                          <div className="flex items-center text-xs text-neutral-600 mb-1 group-hover:text-neutral-700 transition-colors duration-200">
                            <MailIcon className="h-3 w-3 mr-1.5 text-neutral-500 group-hover:text-primary transition-colors duration-200" />
                            {stakeholder.contactEmail}
                          </div>
                        )}
                        
                        <div className="flex justify-between items-center mt-3">
                          <Badge variant={stakeholder.isActive ? "default" : "secondary"} className="text-xs group-hover:bg-primary/10 transition-colors duration-200">
                            {stakeholder.isActive ? "Activo" : "Inactivo"}
                          </Badge>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="h-8 w-8 p-0 hover:bg-primary/10 hover:text-primary transition-colors duration-200"
                            onClick={() => {
                              // Implementación de interacción para ver conexiones del stakeholder
                              alert(`Mostrando red de contactos para ${stakeholder.name}`);
                              // Aquí iría la lógica para mostrar la red de contactos
                            }}
                            title="Ver red de contactos"
                          >
                            <NetworkIcon className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : searchTerm ? (
                  // Mensaje de búsqueda sin resultados
                  <div className="col-span-full text-center py-12">
                    <SearchIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-neutral-800 mb-1">No se encontraron resultados</h3>
                    <p className="text-neutral-500">No hay stakeholders que coincidan con "{searchTerm}"</p>
                  </div>
                ) : (
                  // Mensaje cuando no hay stakeholders
                  <div className="col-span-full text-center py-12">
                    <UsersIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-neutral-800 mb-1">No hay stakeholders registrados</h3>
                    <p className="text-neutral-500">Los stakeholders aparecerán aquí cuando se registren</p>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
        
        <Footer />
      </main>
    </div>
  );
}
