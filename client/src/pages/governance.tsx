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
// Importamos iconos de React Icons con estilo más moderno
import { BsSearch, BsArrowRight, BsBuilding, BsBook } from "react-icons/bs";
import { IoLocationOutline, IoMailOutline, IoCallOutline } from "react-icons/io5";
import { HiOutlineUsers } from "react-icons/hi";
import { FiTarget, FiFile } from "react-icons/fi";
import { RiUserLine, RiLightbulbLine } from "react-icons/ri";
import { TbNetwork } from "react-icons/tb";
// Mantenemos los iconos de Lucide para compatibilidad en otras partes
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {loadingCenters ? (
                  // Skeleton loaders para carga
                  [...Array(6)].map((_, index) => (
                    <Card key={index} className="overflow-hidden">
                      <div className="h-3 bg-gradient-to-r from-primary/30 to-primary/10"></div>
                      <CardHeader className="pb-2">
                        <Skeleton className="h-6 w-32 mb-2" />
                        <Skeleton className="h-3.5 w-24" />
                      </CardHeader>
                      <CardContent className="pb-3 space-y-3">
                        <div className="space-y-1.5">
                          <Skeleton className="h-3.5 w-20" />
                          <Skeleton className="h-3 w-full" />
                        </div>
                        <div className="space-y-1.5">
                          <Skeleton className="h-3.5 w-20" />
                          <Skeleton className="h-3 w-full" />
                        </div>
                        <Skeleton className="h-8 w-full rounded" />
                      </CardContent>
                    </Card>
                  ))
                ) : citCenters && Array.isArray(citCenters) && citCenters.length > 0 ? (
                  // Mostrar centros CIT con diseño mejorado
                  citCenters.map((center: any) => (
                    <Card 
                      key={center.id}
                      className="group overflow-hidden border border-neutral-200/80 hover:border-primary/40 transition-all duration-300 hover:shadow-md"
                    >
                      <div className="h-2 bg-gradient-to-r from-primary to-primary/50 transform origin-left transition-all duration-500 group-hover:scale-x-100"></div>
                      <CardHeader className="pb-3 group-hover:bg-slate-50 transition-colors duration-300">
                        <CardTitle className="text-base flex items-center gap-2 group-hover:text-primary transition-colors duration-300">
                          <div className="p-1.5 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
                            <BsBuilding className="text-lg text-primary" />
                          </div>
                          {center.name}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-1 text-xs">
                          <IoLocationOutline className="text-base" />
                          {center.location}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="p-4 pt-0 space-y-3">
                        <div className="flex gap-2 flex-wrap">
                          {center.workLines ? (
                            center.workLines.split(',').slice(0, 2).map((line: string, index: number) => (
                              <Badge 
                                key={index} 
                                variant="outline"
                                className="text-[10px] py-0 h-5 bg-green-50 text-green-700 border-green-200 group-hover:bg-green-100 transition-colors"
                              >
                                {line.trim()}
                              </Badge>
                            ))
                          ) : null}
                          {center.workLines && center.workLines.split(',').length > 2 ? (
                            <Badge variant="outline" className="text-[10px] py-0 h-5 bg-slate-50 text-slate-500 border-slate-200">
                              +{center.workLines.split(',').length - 2} más
                            </Badge>
                          ) : null}
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="flex items-center gap-1 text-neutral-600">
                            <HiOutlineUsers className="text-sm text-primary/70" />
                            <span>{center.teamSize || '?'} miembros</span>
                          </div>
                          <div className="flex items-center gap-1 text-neutral-600">
                            <TbNetwork className="text-sm text-primary/70" />
                            <span>{center.allianceCount || '?'} alianzas</span>
                          </div>
                        </div>
                        
                        <Link href={`/centro-cit/${center.id}`} className="block">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full text-xs font-medium bg-white group-hover:bg-primary group-hover:text-white transition-colors duration-300"
                          >
                            Ver Centro
                            <BsArrowRight className="text-xs ml-1" />
                          </Button>
                        </Link>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  // Mensaje cuando no hay centros
                  <div className="col-span-full text-center py-12">
                    <BsBuilding className="text-4xl text-neutral-300 mx-auto mb-4" />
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
                              <FiFile className="text-xl text-red-500 group-hover:text-red-600 transition-colors duration-300" />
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
                                <BsArrowRight className="text-sm" />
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
                    <FiFile className="text-5xl text-neutral-300 mx-auto mb-4" />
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
                  <BsSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 text-sm" />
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
                            <RiUserLine className="text-xs mr-1.5 text-neutral-500 group-hover:text-primary transition-colors duration-200" />
                            {stakeholder.contactPerson}
                          </div>
                        )}
                        
                        {stakeholder.contactEmail && (
                          <div className="flex items-center text-xs text-neutral-600 mb-1 group-hover:text-neutral-700 transition-colors duration-200">
                            <IoMailOutline className="text-xs mr-1.5 text-neutral-500 group-hover:text-primary transition-colors duration-200" />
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
                            <TbNetwork className="text-lg" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : searchTerm ? (
                  // Mensaje de búsqueda sin resultados
                  <div className="col-span-full text-center py-12">
                    <BsSearch className="text-5xl text-neutral-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-neutral-800 mb-1">No se encontraron resultados</h3>
                    <p className="text-neutral-500">No hay stakeholders que coincidan con "{searchTerm}"</p>
                  </div>
                ) : (
                  // Mensaje cuando no hay stakeholders
                  <div className="col-span-full text-center py-12">
                    <HiOutlineUsers className="text-5xl text-neutral-300 mx-auto mb-4" />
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
