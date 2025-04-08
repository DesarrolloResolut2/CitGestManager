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
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  CardFooter
} from "@/components/ui/card";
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex flex-col">
      {/* Navbar superior con logo */}
      <div className="w-full bg-white bg-opacity-70 backdrop-blur-md py-4 px-6 flex justify-between items-center shadow-sm z-20">
        <div className="flex items-center">
          <img src={RedCITLogo} alt="REDCIT Logo" className="h-12 w-auto object-contain" />
          <div className="ml-4 hidden sm:block">
            <h2 className="font-bold text-gray-800">Red de Centros de Innovación Territorial</h2>
            <p className="text-xs text-gray-500">Plataforma de gestión integrada</p>
          </div>
        </div>
      </div>
      
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="max-w-6xl w-full bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row">
          
          {/* Sección de información - Panel izquierdo */}
          <div className="md:w-1/2 bg-gradient-to-br from-blue-500 to-primary p-8 flex flex-col justify-center relative">
            {/* Elementos decorativos */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/4"></div>
            <div className="absolute bottom-0 left-0 w-60 h-60 bg-white opacity-5 rounded-full translate-y-1/3 -translate-x-1/4"></div>
            
            <div className="relative z-10">
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">CITGEST</h1>
              <h2 className="text-xl text-white/90 font-medium mb-6">
                Plataforma de Gestión de Centros de Innovación Territorial
              </h2>
              <p className="text-white/80 mb-8">
                Un espacio digital para potenciar la gestión e identidad operativa de la Red CIT.
              </p>
              
              <div className="grid grid-cols-2 gap-6 mt-8">
                <div className="bg-white/10 backdrop-blur-sm p-5 rounded-xl hover:bg-white/20 transition-all duration-300 group">
                  <FileTextIcon className="h-7 w-7 text-white mb-3 group-hover:scale-110 transition-transform duration-300" />
                  <h3 className="text-white font-medium mb-1">Gestión Documental</h3>
                  <p className="text-white/70 text-sm">Acceso centralizado a recursos administrativos</p>
                </div>
                
                <div className="bg-white/10 backdrop-blur-sm p-5 rounded-xl hover:bg-white/20 transition-all duration-300 group">
                  <LayoutGridIcon className="h-7 w-7 text-white mb-3 group-hover:scale-110 transition-transform duration-300" />
                  <h3 className="text-white font-medium mb-1">Proyectos</h3>
                  <p className="text-white/70 text-sm">Seguimiento integral del ciclo de innovación</p>
                </div>
                
                <div className="bg-white/10 backdrop-blur-sm p-5 rounded-xl hover:bg-white/20 transition-all duration-300 group">
                  <MapPinIcon className="h-7 w-7 text-white mb-3 group-hover:scale-110 transition-transform duration-300" />
                  <h3 className="text-white font-medium mb-1">Visualización</h3>
                  <p className="text-white/70 text-sm">Mapeo territorial y georreferenciación</p>
                </div>
                
                <div className="bg-white/10 backdrop-blur-sm p-5 rounded-xl hover:bg-white/20 transition-all duration-300 group">
                  <CalendarIcon className="h-7 w-7 text-white mb-3 group-hover:scale-110 transition-transform duration-300" />
                  <h3 className="text-white font-medium mb-1">Eventos</h3>
                  <p className="text-white/70 text-sm">Coordinación y registro de actividades</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Sección de formularios - Panel derecho */}
          <div className="md:w-1/2 p-8 flex flex-col justify-center">
            <div className="max-w-md mx-auto w-full">
              <div className="mb-8 text-center">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 mb-4">
                  <User2Icon className="h-7 w-7 text-primary" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">Bienvenido a CITGEST</h2>
                <p className="text-gray-500 mt-1">Accede a tu cuenta para gestionar la plataforma</p>
              </div>
              
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-8 rounded-lg p-1 bg-gray-100/80">
                  <TabsTrigger 
                    value="login" 
                    className="flex items-center justify-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-md py-2 transition-all duration-300"
                  >
                    <LogInIcon className="h-4 w-4" />
                    <span>Iniciar Sesión</span>
                  </TabsTrigger>
                  <TabsTrigger 
                    value="register"
                    className="flex items-center justify-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-md py-2 transition-all duration-300"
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