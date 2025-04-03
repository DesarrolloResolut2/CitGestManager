import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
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
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Filtrar stakeholders por término de búsqueda
  const filteredStakeholders = stakeholders 
    ? stakeholders.filter(stakeholder => 
        stakeholder.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (stakeholder.contactPerson && stakeholder.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()))
      ) 
    : [];

  // Recuperar documentos normativos
  const normativas = documents 
    ? documents.filter(doc => doc.type === 'normativa') 
    : [];

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col overflow-y-auto bg-background">
        <Header onToggleSidebar={toggleSidebar} />
        
        <div className="p-4 md:p-6 space-y-6 flex-1">
          <h1 className="text-2xl font-heading font-semibold mb-6">Gobernanza</h1>
          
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
                    <Card key={center.id} className="card-shadow">
                      <CardHeader>
                        <CardTitle>{center.name}</CardTitle>
                        <CardDescription className="flex items-center gap-1">
                          <MapPinIcon className="h-3.5 w-3.5" />
                          {center.location}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <h4 className="text-sm font-medium mb-1 flex items-center gap-1.5">
                            <TargetIcon className="h-4 w-4 text-primary" />
                            Misión
                          </h4>
                          <p className="text-sm text-neutral-600">
                            {center.mission || "No se ha definido una misión para este centro."}
                          </p>
                        </div>
                        
                        <div>
                          <h4 className="text-sm font-medium mb-1 flex items-center gap-1.5">
                            <LightbulbIcon className="h-4 w-4 text-primary" />
                            Visión
                          </h4>
                          <p className="text-sm text-neutral-600">
                            {center.vision || "No se ha definido una visión para este centro."}
                          </p>
                        </div>
                        
                        <div>
                          <h4 className="text-sm font-medium mb-1 flex items-center gap-1.5">
                            <BookOpenIcon className="h-4 w-4 text-primary" />
                            Objetivos
                          </h4>
                          <p className="text-sm text-neutral-600">
                            {center.objectives || "No se han definido objetivos para este centro."}
                          </p>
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
                        
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full mt-2 hover:bg-primary hover:text-white transition-colors duration-200"
                          onClick={() => {
                            // Implementación de interacción para ver detalles del centro
                            alert(`Viendo detalles completos de ${center.name}`);
                            // Aquí iría la navegación a la pantalla de detalles o apertura de modal
                          }}
                        >
                          Ver detalle completo
                          <ArrowRightIcon className="h-3.5 w-3.5 ml-1" />
                        </Button>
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
                    <Card key={doc.id} className="card-shadow hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start">
                          <div className="mr-4">
                            <FileTextIcon className="h-8 w-8 text-red-500" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-medium text-lg">{doc.title}</h3>
                            <p className="text-sm text-neutral-500 mb-3">{doc.description || 'Sin descripción'}</p>
                            <div className="flex justify-between items-center">
                              <Badge variant="outline">Normativa oficial</Badge>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="gap-1 hover:bg-primary hover:text-white transition-colors duration-200"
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
                    <Card key={stakeholder.id} className="card-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center mb-3">
                          <Avatar className="h-10 w-10 mr-3">
                            <AvatarImage src="" alt={stakeholder.name} />
                            <AvatarFallback className="bg-primary/10 text-primary">
                              {stakeholder.name.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="font-medium text-base">{stakeholder.name}</h3>
                            <p className="text-xs text-neutral-500">{stakeholder.type}</p>
                          </div>
                        </div>
                        
                        {stakeholder.description && (
                          <p className="text-sm text-neutral-600 mb-3 line-clamp-2">{stakeholder.description}</p>
                        )}
                        
                        {stakeholder.contactPerson && (
                          <div className="flex items-center text-xs text-neutral-600 mb-1">
                            <UserIcon className="h-3 w-3 mr-1.5 text-neutral-500" />
                            {stakeholder.contactPerson}
                          </div>
                        )}
                        
                        {stakeholder.contactEmail && (
                          <div className="flex items-center text-xs text-neutral-600 mb-1">
                            <MailIcon className="h-3 w-3 mr-1.5 text-neutral-500" />
                            {stakeholder.contactEmail}
                          </div>
                        )}
                        
                        <div className="flex justify-between items-center mt-3">
                          <Badge variant={stakeholder.isActive ? "default" : "secondary"} className="text-xs">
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
