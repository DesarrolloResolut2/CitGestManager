import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { User as BaseUser, CITCenter } from "@shared/schema";

// Interfaz extendida para User que incluye propiedades adicionales
interface User extends BaseUser {
  phone: string | null;
  isActive: boolean | null;
}
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription,
  CardFooter 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter 
} from "@/components/ui/dialog";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { 
  UserIcon, 
  UserPlusIcon, 
  SearchIcon, 
  PencilIcon, 
  TrashIcon,
  UserCog,
  UsersIcon,
  BuildingIcon,
  KeyIcon,
  MailIcon,
  PhoneIcon,
  CheckIcon
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { z } from "zod";
import { queryClient } from "@/lib/queryClient";

// Esquema para validación de formulario de usuario
const userFormSchema = z.object({
  username: z.string().min(3, "El nombre de usuario debe tener al menos 3 caracteres"),
  fullName: z.string().min(3, "El nombre completo es requerido"),
  email: z.string().email("Dirección de correo electrónico inválida"),
  phone: z.string().optional(),
  citCenterId: z.number().optional(),
  role: z.string(),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"]
});

type UserFormValues = z.infer<typeof userFormSchema>;

// Componente principal de gestión de usuarios
export default function UsersManagement() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Consultar usuarios
  const { data: users, isLoading } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });
  
  // Consultar centros CIT para el formulario
  const { data: citCenters } = useQuery<CITCenter[]>({
    queryKey: ["/api/cit-centers"],
  });
  
  // Filtrar usuarios por término de búsqueda
  const filteredUsers = users?.filter(user => 
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) || 
    user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];
  
  // Determinar el color de los roles
  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return "bg-red-100 text-red-800";
      case 'manager':
        return "bg-blue-100 text-blue-800";
      case 'coordinator':
        return "bg-purple-100 text-purple-800";
      case 'collaborator':
        return "bg-emerald-100 text-emerald-800";
      case 'user':
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-slate-100 text-slate-800";
    }
  };
  
  // Mapear roles a nombres legibles en español
  const roleLabels: Record<string, string> = {
    admin: "Administrador",
    manager: "Gerente",
    coordinator: "Coordinador",
    collaborator: "Colaborador",
    guest: "Invitado",
    user: "Usuario"
  };
  
  // Formulario para crear usuario
  const form = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      username: "",
      fullName: "",
      email: "",
      phone: "",
      role: "user",
      password: "",
      confirmPassword: ""
    }
  });
  
  // Esquema para edición sin requerir contraseña
  const editUserFormSchema = z.object({
    username: z.string().min(3, "El nombre de usuario debe tener al menos 3 caracteres"),
    fullName: z.string().min(3, "El nombre completo es requerido"),
    email: z.string().email("Dirección de correo electrónico inválida"),
    phone: z.string().optional(),
    citCenterId: z.number().optional(),
    role: z.string(),
    password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres").optional(),
    confirmPassword: z.string().optional()
  }).refine((data) => !data.password || data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"]
  });

  // Formulario para editar usuario
  const editForm = useForm<z.infer<typeof editUserFormSchema>>({
    resolver: zodResolver(editUserFormSchema),
    defaultValues: {
      username: "",
      fullName: "",
      email: "",
      phone: "",
      role: "user"
    }
  });
  
  // Manejar creación de usuario
  const handleCreateUser = (values: UserFormValues) => {
    fetch("/api/users", {
      method: "POST",
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values)
    })
      .then(() => {
        toast({
          title: "Usuario creado",
          description: "El usuario ha sido creado exitosamente"
        });
        setIsCreateModalOpen(false);
        form.reset();
        queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      })
      .catch(error => {
        toast({
          title: "Error",
          description: error.message || "Hubo un problema al crear el usuario",
          variant: "destructive"
        });
      });
  };
  
  // Preparar formulario para editar usuario
  const handleEditClick = (user: User) => {
    setCurrentUser(user);
    editForm.reset({
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone || "",
      citCenterId: user.citCenterId || undefined,
      role: user.role || "user"
    });
    setIsEditModalOpen(true);
  };
  
  // Manejar edición de usuario
  const handleEditUser = (values: Partial<UserFormValues>) => {
    if (!currentUser) return;
    
    // Si las contraseñas están en blanco, eliminarlas del objeto a enviar
    const dataToSend = { ...values };
    if (!dataToSend.password) {
      delete dataToSend.password;
      delete dataToSend.confirmPassword;
    }
    
    fetch(`/api/users/${currentUser.id}`, {
      method: "PATCH",
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dataToSend)
    })
      .then(() => {
        toast({
          title: "Usuario actualizado",
          description: "El usuario ha sido actualizado exitosamente"
        });
        setIsEditModalOpen(false);
        queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      })
      .catch(error => {
        toast({
          title: "Error",
          description: error.message || "Hubo un problema al actualizar el usuario",
          variant: "destructive"
        });
      });
  };
  
  // Preparar diálogo para eliminar usuario
  const handleDeleteClick = (user: User) => {
    setCurrentUser(user);
    setIsDeleteModalOpen(true);
  };
  
  // Manejar eliminación de usuario
  const handleDeleteUser = () => {
    if (!currentUser) return;
    
    fetch(`/api/users/${currentUser.id}`, {
      method: "DELETE",
      headers: { 'Content-Type': 'application/json' }
    })
      .then(() => {
        toast({
          title: "Usuario eliminado",
          description: "El usuario ha sido eliminado exitosamente"
        });
        setIsDeleteModalOpen(false);
        queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      })
      .catch(error => {
        toast({
          title: "Error",
          description: error.message || "Hubo un problema al eliminar el usuario",
          variant: "destructive"
        });
      });
  };
  
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col overflow-y-auto bg-background">
        <Header onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        
        <div className="p-4 md:p-6 space-y-6 flex-1">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Gestión de Usuarios</h1>
              <p className="text-gray-500">Administra los usuarios de la plataforma</p>
            </div>
            
            <Button 
              onClick={() => setIsCreateModalOpen(true)}
              className="gap-2 bg-primary hover:bg-primary/90"
            >
              <UserPlusIcon className="h-4 w-4" />
              Nuevo Usuario
            </Button>
          </div>
          
          {/* Tarjeta de estadísticas */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-4 flex flex-row items-center gap-4">
                <div className="p-3 rounded-full bg-primary-100">
                  <UsersIcon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Usuarios</p>
                  <p className="text-2xl font-bold">{users?.length || 0}</p>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 flex flex-row items-center gap-4">
                <div className="p-3 rounded-full bg-red-100">
                  <UserCog className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Administradores</p>
                  <p className="text-2xl font-bold">
                    {users?.filter(u => u.role === 'admin').length || 0}
                  </p>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 flex flex-row items-center gap-4">
                <div className="p-3 rounded-full bg-blue-100">
                  <BuildingIcon className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Con CIT Asignado</p>
                  <p className="text-2xl font-bold">
                    {users?.filter(u => u.citCenterId).length || 0}
                  </p>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 flex flex-row items-center gap-4">
                <div className="p-3 rounded-full bg-emerald-100">
                  <CheckIcon className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Usuarios Activos</p>
                  <p className="text-2xl font-bold">
                    {users?.filter(u => u.isActive !== false).length || 0}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Barra de búsqueda */}
          <div className="relative mb-6">
            <SearchIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <Input 
              placeholder="Buscar usuarios por nombre, usuario o correo..." 
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          {/* Tabla de usuarios */}
          <Card>
            <CardHeader className="pb-0">
              <CardTitle className="text-xl">Listado de Usuarios</CardTitle>
              <CardDescription>
                {searchTerm 
                  ? `Mostrando ${filteredUsers.length} resultados para "${searchTerm}"`
                  : "Todos los usuarios registrados en la plataforma"
                }
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Usuario</TableHead>
                      <TableHead>Nombre Completo</TableHead>
                      <TableHead>Correo Electrónico</TableHead>
                      <TableHead>Teléfono</TableHead>
                      <TableHead>Centro CIT</TableHead>
                      <TableHead>Rol</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      // Filas de carga
                      Array(5).fill(0).map((_, index) => (
                        <TableRow key={index}>
                          <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                          <TableCell><Skeleton className="h-6 w-32" /></TableCell>
                          <TableCell><Skeleton className="h-6 w-40" /></TableCell>
                          <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                          <TableCell><Skeleton className="h-6 w-28" /></TableCell>
                          <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                          <TableCell><Skeleton className="h-6 w-24 ml-auto" /></TableCell>
                        </TableRow>
                      ))
                    ) : filteredUsers.length > 0 ? (
                      filteredUsers.map(user => (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">{user.username}</TableCell>
                          <TableCell>{user.fullName}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>{user.phone || "-"}</TableCell>
                          <TableCell>
                            {user.citCenterId 
                              ? citCenters?.find(c => c.id === user.citCenterId)?.name || `CIT ${user.citCenterId}`
                              : "-"
                            }
                          </TableCell>
                          <TableCell>
                            <Badge className={getRoleColor(user.role || "user")}>
                              {roleLabels[user.role as string] || "Usuario"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => handleEditClick(user)}
                                className="h-8 w-8 p-0"
                              >
                                <PencilIcon className="h-4 w-4" />
                                <span className="sr-only">Editar</span>
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => handleDeleteClick(user)}
                                className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <TrashIcon className="h-4 w-4" />
                                <span className="sr-only">Eliminar</span>
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-4 text-gray-500">
                          {searchTerm 
                            ? "No se encontraron usuarios que coincidan con la búsqueda"
                            : "No hay usuarios registrados"
                          }
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
            <CardFooter className="pt-6">
              <div className="text-sm text-gray-500">
                Total de registros: {filteredUsers.length}
              </div>
            </CardFooter>
          </Card>
        </div>
        
        <Footer />
      </main>
      
      {/* Modal para crear usuario */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Crear Nuevo Usuario</DialogTitle>
            <DialogDescription>
              Completa los campos para registrar un nuevo usuario en la plataforma.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleCreateUser)} className="space-y-4">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre de usuario</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <UserIcon className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <Input className="pl-9" placeholder="username" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre completo</FormLabel>
                    <FormControl>
                      <Input placeholder="Nombre Apellidos" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Correo electrónico</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <MailIcon className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <Input className="pl-9" placeholder="correo@ejemplo.com" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Teléfono (opcional)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <PhoneIcon className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <Input className="pl-9" placeholder="+34 600 000 000" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="citCenterId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Centro CIT (opcional)</FormLabel>
                    <Select 
                      onValueChange={(value) => field.onChange(value ? parseInt(value) : undefined)}
                      value={field.value?.toString()}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar Centro CIT" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="">Sin asignar</SelectItem>
                        {citCenters?.map(center => (
                          <SelectItem key={center.id} value={center.id.toString()}>
                            {center.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rol</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar rol" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="admin">Administrador</SelectItem>
                        <SelectItem value="manager">Gerente</SelectItem>
                        <SelectItem value="coordinator">Coordinador</SelectItem>
                        <SelectItem value="collaborator">Colaborador</SelectItem>
                        <SelectItem value="user">Usuario</SelectItem>
                        <SelectItem value="guest">Invitado</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contraseña</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <KeyIcon className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <Input className="pl-9" type="password" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirmar contraseña</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter className="gap-2 sm:gap-0">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsCreateModalOpen(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit">Crear Usuario</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Modal para editar usuario */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Usuario</DialogTitle>
            <DialogDescription>
              Actualiza la información del usuario {currentUser?.username}.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(handleEditUser)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre de usuario</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <UserIcon className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <Input className="pl-9" placeholder="username" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={editForm.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre completo</FormLabel>
                    <FormControl>
                      <Input placeholder="Nombre Apellidos" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={editForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Correo electrónico</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <MailIcon className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <Input className="pl-9" placeholder="correo@ejemplo.com" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={editForm.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Teléfono (opcional)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <PhoneIcon className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <Input className="pl-9" placeholder="+34 600 000 000" {...field} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={editForm.control}
                name="citCenterId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Centro CIT (opcional)</FormLabel>
                    <Select 
                      onValueChange={(value) => field.onChange(value ? parseInt(value) : undefined)}
                      value={field.value?.toString()}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar Centro CIT" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="">Sin asignar</SelectItem>
                        {citCenters?.map(center => (
                          <SelectItem key={center.id} value={center.id.toString()}>
                            {center.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={editForm.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rol</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar rol" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="admin">Administrador</SelectItem>
                        <SelectItem value="manager">Gerente</SelectItem>
                        <SelectItem value="coordinator">Coordinador</SelectItem>
                        <SelectItem value="collaborator">Colaborador</SelectItem>
                        <SelectItem value="user">Usuario</SelectItem>
                        <SelectItem value="guest">Invitado</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="border-t pt-4">
                <p className="text-sm mb-4 text-gray-600">
                  Deja los siguientes campos en blanco si no deseas cambiar la contraseña.
                </p>
                
                <FormField
                  control={editForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nueva contraseña</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <KeyIcon className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                          <Input className="pl-9" type="password" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={editForm.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirmar nueva contraseña</FormLabel>
                      <FormControl>
                        <Input type="password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <DialogFooter className="gap-2 sm:gap-0">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsEditModalOpen(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit">Guardar Cambios</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Modal para eliminar usuario */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Eliminar Usuario</DialogTitle>
            <DialogDescription>
              ¿Estás seguro de eliminar al usuario <strong>{currentUser?.username}</strong>?
              Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex flex-col space-y-2">
            <div className="p-4 rounded-lg bg-red-50 border border-red-100 text-red-800 text-sm">
              <p className="mb-1 font-medium">Información del usuario:</p>
              <p>Nombre: {currentUser?.fullName}</p>
              <p>Email: {currentUser?.email}</p>
              <p>Rol: {currentUser?.role ? roleLabels[currentUser.role as string] : "Usuario"}</p>
            </div>
          </div>
          
          <DialogFooter className="gap-2 sm:gap-0">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsDeleteModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDeleteUser}
            >
              Eliminar Usuario
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}