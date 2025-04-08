import { useState } from "react";
import { useLocation, Redirect } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertUserSchema, InsertUser } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";
import { 
  UserIcon, 
  LockIcon, 
  MailIcon, 
  UserPlusIcon, 
  LogInIcon, 
  CheckCircleIcon,
  User2Icon,
  MapPinIcon,
  BarChartIcon,
  CalendarIcon,
  FileTextIcon,
  LayoutGridIcon,
  InfoIcon
} from "lucide-react";
import RedCITLogo from "@/assets/redcit-logo.png";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

// Extender el esquema de usuario para agregar validaciones
const loginSchema = z.object({
  username: z.string().min(3, "El nombre de usuario debe tener al menos 3 caracteres"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
});

const registerSchema = insertUserSchema.extend({
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  confirmPassword: z.string().min(6, "La confirmación de contraseña debe tener al menos 6 caracteres"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
});

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState<string>("login");
  const { user, loginMutation, registerMutation } = useAuth();
  const [location] = useLocation();

  // Configuración del formulario de inicio de sesión
  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  // Configuración del formulario de registro
  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "user",
    },
  });
  
  // Si el usuario ya está autenticado, redirigir al dashboard
  if (user) {
    return <Redirect to="/" />;
  }

  // Funciones para manejar el envío de formularios
  const onLogin = (values: LoginFormValues) => {
    loginMutation.mutate(values);
  };

  const onRegister = (values: RegisterFormValues) => {
    // Eliminar el campo confirmPassword antes de enviar
    const { confirmPassword, ...userData } = values;
    registerMutation.mutate(userData);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-100 via-white to-white">
      {/* Barra de navegación superior */}
      <div className="w-full bg-white py-4 px-6 flex justify-between items-center shadow-md z-20 border-b border-blue-100">
        <div className="flex items-center gap-3">
          <img src={RedCITLogo} alt="REDCIT Logo" className="h-14 w-auto object-contain" />
          <div className="hidden md:block h-8 w-px bg-gray-200 mx-1"></div>
          <div className="hidden md:flex flex-col">
            <h2 className="font-bold text-gray-800 tracking-tight">Red de Centros de Innovación Territorial</h2>
            <div className="flex items-center mt-0.5">
              <div className="h-2 w-2 rounded-full bg-green-500 mr-2"></div>
              <p className="text-xs text-gray-500 font-medium">Plataforma activa - v1.2.0</p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <a href="#" className="text-sm text-gray-500 hover:text-primary hidden sm:block">
            Sitio oficial
          </a>
          <a href="#" className="text-sm text-gray-500 hover:text-primary hidden sm:block">
            Contacto
          </a>
          <Button variant="outline" size="sm" className="rounded-full px-4 hidden sm:flex items-center gap-2">
            <InfoIcon className="h-3.5 w-3.5" />
            <span>Ayuda</span>
          </Button>
        </div>
      </div>
      
      {/* Contenido principal */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8 relative">
        {/* Elementos decorativos de fondo */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -left-20 top-1/4 w-60 h-60 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-70"></div>
          <div className="absolute -right-20 bottom-1/4 w-60 h-60 bg-primary/10 rounded-full mix-blend-multiply filter blur-3xl opacity-70"></div>
        </div>
        
        {/* Contenedor principal */}
        <div className="max-w-6xl w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100/80 backdrop-blur-md bg-white/90 flex flex-col md:flex-row relative z-10">
          
          {/* Panel izquierdo - Información */}
          <div className="md:w-[45%] bg-gradient-to-br from-blue-600 to-primary p-0 flex flex-col justify-center relative overflow-hidden">
            {/* Elementos decorativos */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/3"></div>
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-white opacity-5 rounded-full translate-y-1/2 -translate-x-1/3"></div>
            
            {/* Patrón decorativo */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute inset-0" style={{ 
                backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
                backgroundSize: '18px 18px'
              }}></div>
            </div>
            
            <div className="relative z-10 p-10">
              <div className="bg-white/10 backdrop-blur-sm p-2 rounded-lg inline-flex mb-4">
                <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">CIT<span className="text-blue-100">GEST</span></h1>
              </div>
              
              <h2 className="text-xl text-white font-medium mb-6 max-w-sm">
                Plataforma de Gestión de Centros de Innovación Territorial
              </h2>
              
              <div className="w-20 h-1.5 bg-white/30 rounded-full mb-8"></div>
              
              <p className="text-white/90 mb-8 max-w-md">
                Una plataforma integral que potencia la gestión, coordinación y análisis de la Red CIT a través de herramientas innovadoras y colaborativas.
              </p>
              
              <div className="space-y-6 mb-8">
                <div className="flex items-start gap-4 group">
                  <div className="flex-shrink-0 p-3 bg-white/10 backdrop-blur-sm rounded-lg border border-white/10 group-hover:bg-white/20 transition-all duration-300">
                    <FileTextIcon className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1 group-hover:text-blue-100 transition-colors">Gestión Documental</h3>
                    <p className="text-white/70">Acceso centralizado a recursos y bases de conocimiento</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 group">
                  <div className="flex-shrink-0 p-3 bg-white/10 backdrop-blur-sm rounded-lg border border-white/10 group-hover:bg-white/20 transition-all duration-300">
                    <LayoutGridIcon className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1 group-hover:text-blue-100 transition-colors">Proyectos Innovadores</h3>
                    <p className="text-white/70">Seguimiento completo del ciclo de vida de iniciativas territoriales</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 group">
                  <div className="flex-shrink-0 p-3 bg-white/10 backdrop-blur-sm rounded-lg border border-white/10 group-hover:bg-white/20 transition-all duration-300">
                    <MapPinIcon className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1 group-hover:text-blue-100 transition-colors">Análisis Territorial</h3>
                    <p className="text-white/70">Visualización georreferenciada e indicadores estratégicos</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-10 pt-8 border-t border-white/10 flex items-center justify-between">
                <div className="text-white/80 text-sm">Red CIT © 2025</div>
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2">
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white text-xs">10+</div>
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white">
                      <MapPinIcon className="h-4 w-4" />
                    </div>
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white">
                      <UserIcon className="h-4 w-4" />
                    </div>
                  </div>
                  <span className="text-white/70 text-sm">Centros activos</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Panel derecho - Formularios */}
          <div className="md:w-[55%] p-10 flex flex-col justify-center relative">
            <div className="max-w-md mx-auto w-full">
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <User2Icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800">Bienvenido a la plataforma</h2>
                    <p className="text-gray-500 mt-0.5">Accede a tu cuenta para gestionar tu centro</p>
                  </div>
                </div>
                
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50/50 p-3 rounded-lg mb-8 border border-blue-100/50">
                  <div className="flex items-start gap-3">
                    <div className="bg-white p-1.5 rounded-md border border-blue-100/50 text-blue-500">
                      <InfoIcon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">En esta plataforma podrás gestionar todos los aspectos de tu Centro de Innovación Territorial.</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="bg-white p-2 rounded-lg shadow-sm border border-gray-100 mb-6">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="grid w-full grid-cols-2 mb-4 rounded-lg p-1 bg-gray-100/80">
                    <TabsTrigger 
                      value="login" 
                      className="flex items-center justify-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-primary rounded-md py-2.5 transition-all duration-300"
                    >
                      <LogInIcon className="h-4 w-4" />
                      <span>Iniciar Sesión</span>
                    </TabsTrigger>
                    <TabsTrigger 
                      value="register"
                      className="flex items-center justify-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-primary rounded-md py-2.5 transition-all duration-300"
                    >
                      <UserPlusIcon className="h-4 w-4" />
                      <span>Registrarse</span>
                    </TabsTrigger>
                  </TabsList>
                  
                  {/* Formulario de inicio de sesión */}
                  <TabsContent value="login" className="animate-in fade-in-50 slide-in-from-bottom-5 duration-500">
                    <Form {...loginForm}>
                      <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-5">
                        <FormField
                          control={loginForm.control}
                          name="username"
                          render={({ field }) => (
                            <FormItem className="space-y-1.5">
                              <FormLabel className="text-sm font-medium text-gray-700">Nombre de usuario</FormLabel>
                              <div className="relative">
                                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                                  <UserIcon className="h-5 w-5" />
                                </div>
                                <FormControl>
                                  <Input 
                                    placeholder="Ingresa tu usuario" 
                                    className="pl-10 bg-gray-50 border border-gray-200 focus:bg-white transition-all duration-300 h-11 rounded-lg" 
                                    {...field} 
                                  />
                                </FormControl>
                              </div>
                              <FormMessage className="text-xs" />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={loginForm.control}
                          name="password"
                          render={({ field }) => (
                            <FormItem className="space-y-1.5">
                              <FormLabel className="text-sm font-medium text-gray-700">Contraseña</FormLabel>
                              <div className="relative">
                                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                                  <LockIcon className="h-5 w-5" />
                                </div>
                                <FormControl>
                                  <Input 
                                    type="password" 
                                    placeholder="Ingresa tu contraseña" 
                                    className="pl-10 bg-gray-50 border border-gray-200 focus:bg-white transition-all duration-300 h-11 rounded-lg" 
                                    {...field} 
                                  />
                                </FormControl>
                              </div>
                              <FormMessage className="text-xs" />
                            </FormItem>
                          )}
                        />
                        
                        <Button 
                          type="submit" 
                          className="w-full h-12 mt-6 gap-2 bg-primary hover:bg-primary/90 transition-all duration-300 rounded-lg font-medium"
                          disabled={loginMutation.isPending}
                        >
                          {loginMutation.isPending ? (
                            <>
                              <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                              <span>Iniciando sesión...</span>
                            </>
                          ) : (
                            <>
                              <LogInIcon className="h-5 w-5" />
                              <span>Iniciar Sesión</span>
                            </>
                          )}
                        </Button>
                        
                        <div className="text-center text-sm text-gray-500 mt-5 p-3 bg-blue-50 rounded-lg">
                          <p>Para pruebas, usa: <span className="font-medium text-primary">teruel</span> / <span className="font-medium text-primary">teruel2025</span></p>
                        </div>
                      </form>
                    </Form>
                  </TabsContent>
                  
                  {/* Formulario de registro */}
                  <TabsContent value="register" className="animate-in fade-in-50 slide-in-from-bottom-5 duration-500">
                    <Form {...registerForm}>
                      <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-5">
                        <div className="grid grid-cols-1 gap-4">
                          <FormField
                            control={registerForm.control}
                            name="username"
                            render={({ field }) => (
                              <FormItem className="space-y-1.5">
                                <FormLabel className="text-sm font-medium text-gray-700">Nombre de usuario</FormLabel>
                                <div className="relative">
                                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                                    <UserIcon className="h-5 w-5" />
                                  </div>
                                  <FormControl>
                                    <Input 
                                      placeholder="Usuario único" 
                                      className="pl-10 bg-gray-50 border border-gray-200 focus:bg-white transition-all duration-300 h-11 rounded-lg" 
                                      {...field} 
                                    />
                                  </FormControl>
                                </div>
                                <FormMessage className="text-xs" />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={registerForm.control}
                            name="fullName"
                            render={({ field }) => (
                              <FormItem className="space-y-1.5">
                                <FormLabel className="text-sm font-medium text-gray-700">Nombre completo</FormLabel>
                                <div className="relative">
                                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                                    <User2Icon className="h-5 w-5" />
                                  </div>
                                  <FormControl>
                                    <Input 
                                      placeholder="Nombre y apellidos" 
                                      className="pl-10 bg-gray-50 border border-gray-200 focus:bg-white transition-all duration-300 h-11 rounded-lg" 
                                      {...field} 
                                    />
                                  </FormControl>
                                </div>
                                <FormMessage className="text-xs" />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={registerForm.control}
                            name="email"
                            render={({ field }) => (
                              <FormItem className="space-y-1.5">
                                <FormLabel className="text-sm font-medium text-gray-700">Correo electrónico</FormLabel>
                                <div className="relative">
                                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                                    <MailIcon className="h-5 w-5" />
                                  </div>
                                  <FormControl>
                                    <Input 
                                      type="email" 
                                      placeholder="correo@ejemplo.com" 
                                      className="pl-10 bg-gray-50 border border-gray-200 focus:bg-white transition-all duration-300 h-11 rounded-lg" 
                                      {...field} 
                                    />
                                  </FormControl>
                                </div>
                                <FormMessage className="text-xs" />
                              </FormItem>
                            )}
                          />
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <FormField
                              control={registerForm.control}
                              name="password"
                              render={({ field }) => (
                                <FormItem className="space-y-1.5">
                                  <FormLabel className="text-sm font-medium text-gray-700">Contraseña</FormLabel>
                                  <div className="relative">
                                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                                      <LockIcon className="h-5 w-5" />
                                    </div>
                                    <FormControl>
                                      <Input 
                                        type="password" 
                                        placeholder="Contraseña" 
                                        className="pl-10 bg-gray-50 border border-gray-200 focus:bg-white transition-all duration-300 h-11 rounded-lg" 
                                        {...field} 
                                      />
                                    </FormControl>
                                  </div>
                                  <FormMessage className="text-xs" />
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={registerForm.control}
                              name="confirmPassword"
                              render={({ field }) => (
                                <FormItem className="space-y-1.5">
                                  <FormLabel className="text-sm font-medium text-gray-700">Confirmar</FormLabel>
                                  <div className="relative">
                                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                                      <CheckCircleIcon className="h-5 w-5" />
                                    </div>
                                    <FormControl>
                                      <Input 
                                        type="password" 
                                        placeholder="Repetir contraseña" 
                                        className="pl-10 bg-gray-50 border border-gray-200 focus:bg-white transition-all duration-300 h-11 rounded-lg" 
                                        {...field} 
                                      />
                                    </FormControl>
                                  </div>
                                  <FormMessage className="text-xs" />
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>
                        
                        <Button 
                          type="submit" 
                          className="w-full h-12 mt-6 gap-2 bg-primary hover:bg-primary/90 transition-all duration-300 rounded-lg font-medium"
                          disabled={registerMutation.isPending}
                        >
                          {registerMutation.isPending ? (
                            <>
                              <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                              <span>Registrando usuario...</span>
                            </>
                          ) : (
                            <>
                              <UserPlusIcon className="h-5 w-5" />
                              <span>Crear cuenta</span>
                            </>
                          )}
                        </Button>
                      </form>
                    </Form>
                  </TabsContent>
                </Tabs>
              </div>
              
              <div className="mt-8 text-center">
                <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
                  <InfoIcon className="h-4 w-4" />
                  <span>Plataforma de gestión CIT · v1.2.0</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
