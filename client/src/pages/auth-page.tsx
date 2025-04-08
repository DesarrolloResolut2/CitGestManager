import { useState, useEffect } from "react";
import { useLocation, Redirect } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertUserSchema, InsertUser } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";
import { 
  MapIcon, 
  UserIcon, 
  LockIcon, 
  MailIcon, 
  UserPlusIcon, 
  LogInIcon, 
  CheckCircleIcon,
  InfoIcon,
  User2Icon
} from "lucide-react";
import RedCITLogo from "@/assets/redcit-logo.png";
import AuthBackground from "@/assets/auth-background.jpg";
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
import { Separator } from "@/components/ui/separator";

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
    <div className="min-h-screen flex flex-col">
      {/* Logo principal arriba a la izquierda */}
      <div className="absolute top-4 left-4 z-10">
        <img src={RedCITLogo} alt="REDCIT Logo" className="h-20 w-auto object-contain" />
      </div>
      
      <div className="flex flex-col md:flex-row flex-1">
        {/* Sección de información con efecto de glassmorphism */}
        <div 
          className="relative bg-primary text-white p-8 md:w-1/2 flex flex-col justify-center overflow-hidden bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `linear-gradient(to right, rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.5)), url(${AuthBackground})` }}
        >
          {/* Elementos decorativos */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-[-10%] left-[-5%] h-[400px] w-[400px] rounded-full bg-gradient-to-br from-primary/20 to-transparent blur-3xl"></div>
            <div className="absolute bottom-[-15%] right-[-10%] h-[350px] w-[350px] rounded-full bg-gradient-to-bl from-blue-500/20 to-transparent blur-3xl"></div>
          </div>
          
          <div className="relative max-w-md mx-auto backdrop-blur-sm bg-black/10 p-8 rounded-2xl border border-white/10 shadow-xl">
            <div className="text-center mb-8 transform transition-all duration-500 hover:scale-105">
              <div className="inline-flex items-center justify-center bg-white/10 backdrop-blur-md p-3 rounded-xl shadow-inner mb-4">
                <h1 className="text-5xl font-heading font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-blue-200">
                  CITGEST
                </h1>
              </div>
              
              <h2 className="text-2xl font-heading font-semibold mb-2 text-white">
                Plataforma de Gestión de Centros de Innovación Territorial
              </h2>
              
              <div className="w-16 h-1 bg-gradient-to-r from-white to-blue-300 mx-auto rounded-full my-4"></div>
              
              <p className="text-white/90">
                CITGEST es una plataforma integral para la gestión y potenciación de 
                la identidad y operatividad de los Centros de Innovación Territorial (CIT).
              </p>
            </div>
            
            <div className="space-y-5 relative">
              <div className="flex items-start group">
                <div className="flex-shrink-0 bg-white/20 backdrop-blur-sm rounded-full p-2 mr-4 mt-1 transition-all duration-300 group-hover:bg-white/30 group-hover:shadow-md">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-medium text-white group-hover:text-blue-200 transition-colors duration-300">Gestión documental</h3>
                  <p className="text-sm text-white/80">Organización y acceso centralizado al directorio de centros CIT</p>
                </div>
              </div>
              
              <div className="flex items-start group">
                <div className="flex-shrink-0 bg-white/20 backdrop-blur-sm rounded-full p-2 mr-4 mt-1 transition-all duration-300 group-hover:bg-white/30 group-hover:shadow-md">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-medium text-white group-hover:text-blue-200 transition-colors duration-300">Proyectos de innovación</h3>
                  <p className="text-sm text-white/80">Seguimiento completo del ciclo de vida de proyectos territoriales</p>
                </div>
              </div>
              
              <div className="flex items-start group">
                <div className="flex-shrink-0 bg-white/20 backdrop-blur-sm rounded-full p-2 mr-4 mt-1 transition-all duration-300 group-hover:bg-white/30 group-hover:shadow-md">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-medium text-white group-hover:text-blue-200 transition-colors duration-300">Visualización territorial</h3>
                  <p className="text-sm text-white/80">Análisis georreferenciado de indicadores clave en el territorio</p>
                </div>
              </div>
              
              <div className="flex items-start group">
                <div className="flex-shrink-0 bg-white/20 backdrop-blur-sm rounded-full p-2 mr-4 mt-1 transition-all duration-300 group-hover:bg-white/30 group-hover:shadow-md">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-medium text-white group-hover:text-blue-200 transition-colors duration-300">Eventos colaborativos</h3>
                  <p className="text-sm text-white/80">Gestión de calendario e inscripciones para toda la red CIT</p>
                </div>
              </div>
              
              <div className="flex items-start group">
                <div className="flex-shrink-0 bg-white/20 backdrop-blur-sm rounded-full p-2 mr-4 mt-1 transition-all duration-300 group-hover:bg-white/30 group-hover:shadow-md">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-medium text-white group-hover:text-blue-200 transition-colors duration-300">Evaluación y monitoreo</h3>
                  <p className="text-sm text-white/80">Generación automatizada de reportes y cuadros de mando</p>
                </div>
              </div>
            </div>
            
            <div className="mt-8 text-center">
              <span className="inline-flex items-center px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm text-sm font-medium text-white shadow-inner border border-white/10">
                Red de Centros de Innovación Territorial 🌟
              </span>
            </div>
          </div>
        </div>
        
        {/* Sección de formularios con fondo blanco */}
        <div 
          className="p-6 md:w-1/2 flex items-center justify-center bg-gradient-to-b from-white to-slate-50"
        >
          <Card className="w-full max-w-md bg-white/95 backdrop-blur-sm shadow-lg rounded-2xl border-0 overflow-hidden transition-all duration-500 transform hover:translate-y-[-4px]">
            <CardHeader className="text-center pb-2">
              <div className="flex justify-center mb-2">
                <div className="bg-primary/10 p-3 rounded-full">
                  <User2Icon className="h-8 w-8 text-primary" />
                </div>
              </div>
              <CardTitle className="text-2xl font-heading bg-gradient-to-r from-primary to-primary-dark bg-clip-text text-transparent">Accede a CITGEST</CardTitle>
              <CardDescription className="text-slate-600">Gestiona los centros de innovación territorial</CardDescription>
            </CardHeader>
            
            <CardContent className="px-8 py-4">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-8 rounded-lg p-1 bg-slate-100">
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
                          <FormItem className="space-y-1">
                            <FormLabel className="text-sm font-medium text-slate-700">Nombre de usuario</FormLabel>
                            <div className="relative">
                              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                                <UserIcon className="h-5 w-5" />
                              </div>
                              <FormControl>
                                <Input 
                                  placeholder="Ingresa tu usuario" 
                                  className="pl-10 bg-slate-50 border border-slate-200 focus:bg-white transition-all duration-300 h-11" 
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
                          <FormItem className="space-y-1">
                            <FormLabel className="text-sm font-medium text-slate-700">Contraseña</FormLabel>
                            <div className="relative">
                              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                                <LockIcon className="h-5 w-5" />
                              </div>
                              <FormControl>
                                <Input 
                                  type="password" 
                                  placeholder="Ingresa tu contraseña" 
                                  className="pl-10 bg-slate-50 border border-slate-200 focus:bg-white transition-all duration-300 h-11" 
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
                        className="w-full h-11 mt-4 gap-2 bg-gradient-to-r from-primary to-primary-dark hover:opacity-90 transition-all duration-300"
                        disabled={loginMutation.isPending}
                      >
                        {loginMutation.isPending ? (
                          <>
                            <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            <span>Iniciando sesión...</span>
                          </>
                        ) : (
                          <>
                            <LogInIcon className="h-5 w-5" />
                            <span>Iniciar Sesión</span>
                          </>
                        )}
                      </Button>
                      
                      <div className="text-center text-sm text-slate-500 mt-4">
                        <p>¿Credenciales de prueba? Usuario: <span className="font-medium text-primary">teruel</span> / Contraseña: <span className="font-medium text-primary">teruel2025</span></p>
                      </div>
                    </form>
                  </Form>
                </TabsContent>
                
                {/* Formulario de registro */}
                <TabsContent value="register" className="animate-in fade-in-50 slide-in-from-bottom-5 duration-500">
                  <Form {...registerForm}>
                    <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4">
                      <div className="grid grid-cols-1 gap-4">
                        <FormField
                          control={registerForm.control}
                          name="username"
                          render={({ field }) => (
                            <FormItem className="space-y-1">
                              <FormLabel className="text-sm font-medium text-slate-700">Nombre de usuario</FormLabel>
                              <div className="relative">
                                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                                  <UserIcon className="h-5 w-5" />
                                </div>
                                <FormControl>
                                  <Input 
                                    placeholder="Usuario único" 
                                    className="pl-10 bg-slate-50 border border-slate-200 focus:bg-white transition-all duration-300" 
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
                            <FormItem className="space-y-1">
                              <FormLabel className="text-sm font-medium text-slate-700">Nombre completo</FormLabel>
                              <div className="relative">
                                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                                  <User2Icon className="h-5 w-5" />
                                </div>
                                <FormControl>
                                  <Input 
                                    placeholder="Nombre y apellidos" 
                                    className="pl-10 bg-slate-50 border border-slate-200 focus:bg-white transition-all duration-300" 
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
                            <FormItem className="space-y-1">
                              <FormLabel className="text-sm font-medium text-slate-700">Correo electrónico</FormLabel>
                              <div className="relative">
                                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                                  <MailIcon className="h-5 w-5" />
                                </div>
                                <FormControl>
                                  <Input 
                                    type="email" 
                                    placeholder="correo@ejemplo.com" 
                                    className="pl-10 bg-slate-50 border border-slate-200 focus:bg-white transition-all duration-300" 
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
                              <FormItem className="space-y-1">
                                <FormLabel className="text-sm font-medium text-slate-700">Contraseña</FormLabel>
                                <div className="relative">
                                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                                    <LockIcon className="h-5 w-5" />
                                  </div>
                                  <FormControl>
                                    <Input 
                                      type="password" 
                                      placeholder="Contraseña" 
                                      className="pl-10 bg-slate-50 border border-slate-200 focus:bg-white transition-all duration-300" 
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
                              <FormItem className="space-y-1">
                                <FormLabel className="text-sm font-medium text-slate-700">Confirmar</FormLabel>
                                <div className="relative">
                                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                                    <CheckCircleIcon className="h-5 w-5" />
                                  </div>
                                  <FormControl>
                                    <Input 
                                      type="password" 
                                      placeholder="Repetir contraseña" 
                                      className="pl-10 bg-slate-50 border border-slate-200 focus:bg-white transition-all duration-300" 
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
                        className="w-full h-11 mt-2 gap-2 bg-gradient-to-r from-primary to-primary-dark hover:opacity-90 transition-all duration-300"
                        disabled={registerMutation.isPending}
                      >
                        {registerMutation.isPending ? (
                          <>
                            <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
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
            </CardContent>
            
            <CardFooter className="pb-5 flex justify-center">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <InfoIcon className="h-4 w-4" />
                <span>Plataforma de gestión CIT · v1.2.0</span>
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}