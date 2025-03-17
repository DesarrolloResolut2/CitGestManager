import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { 
  HelpCircleIcon, 
  FileQuestionIcon, 
  MessageCircleIcon, 
  MailIcon,
  PhoneIcon,
  SendIcon,
  SearchIcon
} from "lucide-react";

// Lista de preguntas frecuentes
const faqs = [
  {
    question: "¿Cómo puedo crear un nuevo proyecto?",
    answer: "Para crear un nuevo proyecto, debes ir a la sección 'Proyectos' y hacer clic en el botón 'Crear Proyecto'. Completa el formulario con la información requerida como nombre, descripción, responsable, fechas y estado. Una vez completado, haz clic en 'Guardar' para registrar el proyecto en el sistema."
  },
  {
    question: "¿Cómo registro un nuevo stakeholder?",
    answer: "Para registrar un nuevo stakeholder, ve a la sección 'Gobernanza' y selecciona la pestaña 'Stakeholders'. Haz clic en 'Añadir Stakeholder' y completa el formulario con la información necesaria como nombre, tipo, persona de contacto y datos de contacto. Una vez completado, haz clic en 'Registrar' para añadir el stakeholder al sistema."
  },
  {
    question: "¿Cómo puedo visualizar todos los municipios en el mapa?",
    answer: "En la sección 'Territorio', encontrarás el mapa interactivo. Por defecto, se muestran los Centros CIT. Para visualizar todos los municipios, utiliza los botones de filtro ubicados en la parte superior del mapa y activa la opción 'Municipios'. Puedes combinar diferentes capas para visualizar múltiples elementos simultáneamente."
  },
  {
    question: "¿Cómo creo un evento y gestiono las inscripciones?",
    answer: "Para crear un evento, ve a la sección 'Eventos' y haz clic en 'Crear Evento'. Completa la información requerida como título, descripción, fecha, ubicación, etc. Una vez creado, el evento aparecerá en el calendario y estará disponible para inscripciones. Puedes gestionar las inscripciones desde la página de detalles del evento, donde verás una lista de participantes inscritos."
  },
  {
    question: "¿Cómo puedo descargar informes de evaluación?",
    answer: "En la sección 'Evaluación y Monitoreo', encontrarás diversas visualizaciones de datos. Para descargar informes, busca el botón 'Exportar Reportes' en la parte superior de la página. Selecciona el tipo de informe que deseas (trimestral, anual, por proyecto, etc.) y el formato de descarga (PDF, Excel). El sistema generará el informe y comenzará la descarga automáticamente."
  },
  {
    question: "¿Cómo subo documentos al sistema?",
    answer: "Para subir documentos, ve a la sección 'Documentos' y haz clic en 'Subir Documento'. Se abrirá un formulario donde debes completar el título, descripción y tipo de documento. Luego, selecciona el archivo desde tu dispositivo y haz clic en 'Guardar'. El documento estará disponible para todos los usuarios según sus permisos de acceso."
  },
  {
    question: "¿Quién puede acceder a la información de mi Centro CIT?",
    answer: "El acceso a la información se gestiona mediante un sistema de roles y permisos. Por defecto, solo los usuarios registrados pueden acceder a la plataforma, y el nivel de acceso varía según el rol asignado (administrador, gestor, usuario). Los administradores pueden configurar permisos específicos para usuarios individuales o grupos desde la sección de administración."
  },
  {
    question: "He olvidado mi contraseña, ¿cómo puedo recuperarla?",
    answer: "Si has olvidado tu contraseña, haz clic en el enlace 'Olvidé mi contraseña' en la página de inicio de sesión. Se te pedirá que introduzcas tu dirección de correo electrónico. Recibirás un correo con instrucciones para restablecer tu contraseña mediante un enlace temporal que estará activo durante 24 horas."
  }
];

export default function Support() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Filtrar preguntas frecuentes según la búsqueda
  const filteredFaqs = faqs.filter(faq => 
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col overflow-y-auto bg-background">
        <Header onToggleSidebar={toggleSidebar} />
        
        <div className="p-4 md:p-6 space-y-6 flex-1">
          <h1 className="text-2xl font-heading font-semibold mb-6">Centro de Soporte</h1>
          
          <Tabs defaultValue="faq" className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="faq">Preguntas Frecuentes</TabsTrigger>
              <TabsTrigger value="contact">Contacto</TabsTrigger>
              <TabsTrigger value="resources">Recursos</TabsTrigger>
            </TabsList>
            
            {/* Pestaña de Preguntas Frecuentes */}
            <TabsContent value="faq">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle>Preguntas Frecuentes</CardTitle>
                  <CardDescription>Encuentra respuestas rápidas a las dudas más comunes</CardDescription>
                  
                  <div className="relative mt-4">
                    <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 h-4 w-4" />
                    <Input 
                      placeholder="Buscar en las preguntas frecuentes..." 
                      className="pl-10"
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  {filteredFaqs.length > 0 ? (
                    <Accordion type="single" collapsible className="w-full">
                      {filteredFaqs.map((faq, index) => (
                        <AccordionItem key={index} value={`item-${index}`}>
                          <AccordionTrigger className="text-left">
                            {faq.question}
                          </AccordionTrigger>
                          <AccordionContent className="text-neutral-600">
                            {faq.answer}
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  ) : (
                    <div className="text-center py-12">
                      <FileQuestionIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-neutral-800 mb-1">No se encontraron resultados</h3>
                      <p className="text-neutral-500">No hay preguntas frecuentes que coincidan con "{searchQuery}"</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Pestaña de Contacto */}
            <TabsContent value="contact">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Contacta con Soporte</CardTitle>
                      <CardDescription>Rellena el formulario y te responderemos lo antes posible</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="name">Nombre completo</Label>
                            <Input id="name" placeholder="Introduce tu nombre" />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="email">Correo electrónico</Label>
                            <Input id="email" type="email" placeholder="correo@ejemplo.com" />
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="subject">Asunto</Label>
                          <Input id="subject" placeholder="Describe brevemente tu consulta" />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="message">Mensaje</Label>
                          <Textarea id="message" placeholder="Describe detalladamente tu consulta o problema" rows={5} />
                        </div>
                        
                        <Button className="w-full sm:w-auto">
                          <SendIcon className="h-4 w-4 mr-2" />
                          Enviar mensaje
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                </div>
                
                <div>
                  <Card>
                    <CardHeader>
                      <CardTitle>Información de Contacto</CardTitle>
                      <CardDescription>Otras vías para comunicarte con nosotros</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h3 className="font-medium flex items-center">
                          <MailIcon className="h-4 w-4 text-primary mr-2" />
                          Correo electrónico
                        </h3>
                        <p className="text-sm text-neutral-600 mt-1">soporte@citgest.org</p>
                      </div>
                      
                      <div>
                        <h3 className="font-medium flex items-center">
                          <PhoneIcon className="h-4 w-4 text-primary mr-2" />
                          Teléfono
                        </h3>
                        <p className="text-sm text-neutral-600 mt-1">+34 900 123 456</p>
                        <p className="text-xs text-neutral-500">Lunes a Viernes: 9:00 - 18:00</p>
                      </div>
                      
                      <Separator />
                      
                      <div>
                        <h3 className="font-medium flex items-center">
                          <MessageCircleIcon className="h-4 w-4 text-primary mr-2" />
                          Chat en vivo
                        </h3>
                        <p className="text-sm text-neutral-600 mt-1">Disponible para asistencia inmediata</p>
                        <Button variant="outline" size="sm" className="mt-2 w-full">
                          Iniciar chat
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>
            
            {/* Pestaña de Recursos */}
            <TabsContent value="resources">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Guías y manuales</CardTitle>
                    <CardDescription>Documentación detallada sobre el uso de la plataforma</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-start">
                      <div className="bg-primary/10 p-2 rounded mr-3">
                        <FileQuestionIcon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium">Manual de usuario</h3>
                        <p className="text-sm text-neutral-600 mb-1">Guía completa sobre todas las funcionalidades de CITGEST</p>
                        <Button variant="link" className="h-auto p-0 text-primary">Descargar PDF</Button>
                      </div>
                    </div>
                    
                    <div className="flex items-start">
                      <div className="bg-primary/10 p-2 rounded mr-3">
                        <FileQuestionIcon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium">Guía rápida de inicio</h3>
                        <p className="text-sm text-neutral-600 mb-1">Primeros pasos para comenzar a utilizar la plataforma</p>
                        <Button variant="link" className="h-auto p-0 text-primary">Descargar PDF</Button>
                      </div>
                    </div>
                    
                    <div className="flex items-start">
                      <div className="bg-primary/10 p-2 rounded mr-3">
                        <FileQuestionIcon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium">Administración de proyectos</h3>
                        <p className="text-sm text-neutral-600 mb-1">Cómo gestionar proyectos de manera efectiva</p>
                        <Button variant="link" className="h-auto p-0 text-primary">Descargar PDF</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Tutoriales en video</CardTitle>
                    <CardDescription>Aprende visualmente cómo usar las funcionalidades de CITGEST</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-start">
                      <div className="bg-secondary/10 p-2 rounded mr-3">
                        <HelpCircleIcon className="h-5 w-5 text-secondary" />
                      </div>
                      <div>
                        <h3 className="font-medium">Introducción a CITGEST</h3>
                        <p className="text-sm text-neutral-600 mb-1">Visión general de la plataforma y sus módulos</p>
                        <Button variant="link" className="h-auto p-0 text-secondary">Ver video (5:32)</Button>
                      </div>
                    </div>
                    
                    <div className="flex items-start">
                      <div className="bg-secondary/10 p-2 rounded mr-3">
                        <HelpCircleIcon className="h-5 w-5 text-secondary" />
                      </div>
                      <div>
                        <h3 className="font-medium">Gestión de stakeholders</h3>
                        <p className="text-sm text-neutral-600 mb-1">Cómo registrar y administrar stakeholders</p>
                        <Button variant="link" className="h-auto p-0 text-secondary">Ver video (3:47)</Button>
                      </div>
                    </div>
                    
                    <div className="flex items-start">
                      <div className="bg-secondary/10 p-2 rounded mr-3">
                        <HelpCircleIcon className="h-5 w-5 text-secondary" />
                      </div>
                      <div>
                        <h3 className="font-medium">Análisis territorial</h3>
                        <p className="text-sm text-neutral-600 mb-1">Uso del mapa interactivo y visualización de datos</p>
                        <Button variant="link" className="h-auto p-0 text-secondary">Ver video (4:21)</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
        
        <Footer />
      </main>
    </div>
  );
}
