import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { UserRole } from "@/lib/protected-route";
import { apiRequest } from "@/lib/queryClient";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  PlusCircle,
  Pencil,
  UserCog,
  UserPlus,
  Building,
  User,
} from "lucide-react";

// Definir el esquema para la creación de usuarios
const userCreateSchema = z.object({
  username: z.string().min(3, "El nombre de usuario debe tener al menos 3 caracteres"),
  fullName: z.string().min(3, "El nombre completo debe tener al menos 3 caracteres"),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  confirmPassword: z.string(),
  role: z.enum(["admin", "manager", "coordinator", "collaborator", "guest", "user"]),
  citCenterId: z.number().optional().nullable(),
}).refine(data => data.password === data.confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
});

// Definir el esquema para la edición de usuarios (sin contraseña obligatoria)
const userEditSchema = z.object({
  username: z.string().min(3, "El nombre de usuario debe tener al menos 3 caracteres"),
  fullName: z.string().min(3, "El nombre completo debe tener al menos 3 caracteres"),
  email: z.string().email("Email inválido"),
  password: z.string().optional(),
  confirmPassword: z.string().optional(),
  role: z.enum(["admin", "manager", "coordinator", "collaborator", "guest", "user"]),
  citCenterId: z.number().optional().nullable(),
}).refine(
  data => !data.password || data.password === data.confirmPassword, 
  {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  }
);

// Tipos inferidos de los esquemas
type UserCreateValues = z.infer<typeof userCreateSchema>;
type UserEditValues = z.infer<typeof userEditSchema>;

// Tipo para los usuarios recuperados del servidor
interface User {
  id: number;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  citCenterId: number | null;
}

// Tipo para los centros CIT recuperados del servidor
interface CITCenter {
  id: number;
  name: string;
}

export default function UsersManagement() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Formulario para crear/editar usuarios
  const createForm = useForm<UserCreateValues>({
    resolver: zodResolver(userCreateSchema),
    defaultValues: {
      username: "",
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "user",
      citCenterId: null,
    },
  });

  const editForm = useForm<UserEditValues>({
    resolver: zodResolver(userEditSchema),
    defaultValues: {
      username: "",
      fullName: "",
      email: "",
      role: "user",
      citCenterId: null,
    },
  });

  // Obtener la lista de usuarios
  const { 
    data: usersData, 
    isLoading: isLoadingUsers, 
    error: usersError 
  } = useQuery({
    queryKey: ['/api/users'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/users');
      const data = await response.json();
      console.log("Datos de usuarios cargados:", data);
      return data || [];
    },
  });

  // Obtener la lista de centros CIT
  const { 
    data: citCentersData, 
    isLoading: isLoadingCitCenters
  } = useQuery({
    queryKey: ['/api/cit-centers'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/cit-centers');
      const data = await response.json();
      console.log("Datos de centros CIT cargados:", data);
      return data || [];
    },
  });

  const users = usersData || [];
  const citCenters = citCentersData || [];

  // Mutación para crear usuarios
  const createUserMutation = useMutation({
    mutationFn: async (data: Omit<UserCreateValues, "confirmPassword">) => {
      console.log("Enviando datos para crear usuario:", data);
      const response = await apiRequest('POST', '/api/users', data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Usuario creado",
        description: "El usuario ha sido creado exitosamente",
      });
      setDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      createForm.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo crear el usuario",
        variant: "destructive",
      });
    },
  });

  // Mutación para actualizar usuarios
  const updateUserMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number, data: Partial<UserEditValues> }) => {
      console.log("Enviando datos para actualizar usuario:", { id, data });
      const response = await apiRequest('PATCH', `/api/users/${id}`, data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Usuario actualizado",
        description: "El usuario ha sido actualizado exitosamente",
      });
      setDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      editForm.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo actualizar el usuario",
        variant: "destructive",
      });
    },
  });

  // Función para abrir el diálogo de creación de usuario
  const handleOpenCreateDialog = () => {
    setIsEditMode(false);
    setSelectedUser(null);
    createForm.reset();
    setDialogOpen(true);
  };

  // Función para abrir el diálogo de edición de usuario
  const handleOpenEditDialog = (user: User) => {
    setIsEditMode(true);
    setSelectedUser(user);
    editForm.reset({
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      citCenterId: user.citCenterId,
    });
    setDialogOpen(true);
  };

  // Función para manejar la creación de un usuario
  const onCreateUser = (values: UserCreateValues) => {
    const { confirmPassword, ...userData } = values;
    createUserMutation.mutate(userData);
  };

  // Función para manejar la actualización de un usuario
  const onUpdateUser = (values: UserEditValues) => {
    if (!selectedUser) return;
    
    const { confirmPassword, ...userData } = values;
    
    // Si no se modificó la contraseña, no incluirla en la actualización
    if (!userData.password) {
      const { password, ...dataWithoutPassword } = userData;
      updateUserMutation.mutate({ id: selectedUser.id, data: dataWithoutPassword });
    } else {
      updateUserMutation.mutate({ id: selectedUser.id, data: userData });
    }
  };

  // Función auxiliar para obtener el nombre del Centro CIT basado en el ID
  const getCITCenterName = (citCenterId: number | null) => {
    if (!citCenterId) return "No asignado";
    const center = citCenters.find((c: CITCenter) => c.id === citCenterId);
    return center ? center.name : "Desconocido";
  };

  // Función auxiliar para mostrar el rol de usuario en español
  const getRoleLabel = (role: UserRole) => {
    const roleLabels: Record<UserRole, string> = {
      admin: "Administrador",
      manager: "Gerente",
      coordinator: "Coordinador",
      collaborator: "Colaborador",
      guest: "Invitado",
      user: "Usuario"
    };
    return roleLabels[role] || role;
  };

  // Función auxiliar para determinar el color de la insignia según el rol
  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case "admin":
        return "bg-red-100 text-red-800 border-red-200";
      case "manager":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "coordinator":
        return "bg-green-100 text-green-800 border-green-200";
      case "collaborator":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "guest":
        return "bg-purple-100 text-purple-800 border-purple-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="container p-4 pt-6 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Usuarios</h1>
          <p className="text-sm text-gray-500 mt-1">
            Administre los usuarios del sistema y sus permisos
          </p>
        </div>
        <Button onClick={handleOpenCreateDialog} className="flex items-center">
          <UserPlus className="h-4 w-4 mr-2" />
          Nuevo Usuario
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Usuarios Registrados</CardTitle>
          <CardDescription>
            Lista completa de usuarios con acceso al sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingUsers ? (
            <div className="flex justify-center p-6">
              <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
            </div>
          ) : usersError ? (
            <div className="bg-red-50 text-red-700 p-4 rounded-md">
              Error al cargar usuarios. Por favor, intente nuevamente.
            </div>
          ) : (
            <Table>
              <TableCaption>Lista de usuarios del sistema</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Usuario</TableHead>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Rol</TableHead>
                  <TableHead>Centro CIT</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user: User) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.username}</TableCell>
                    <TableCell>{user.fullName}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge className={`${getRoleBadgeColor(user.role)}`}>
                        {getRoleLabel(user.role)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {user.citCenterId ? (
                        <span className="flex items-center">
                          <Building className="h-3 w-3 mr-1" />
                          {getCITCenterName(user.citCenterId)}
                        </span>
                      ) : (
                        <span className="text-gray-500 text-sm">No asignado</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleOpenEditDialog(user)}
                        className="flex items-center"
                      >
                        <Pencil className="h-3 w-3 mr-1" />
                        Editar
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {users.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-6 text-gray-500">
                      No hay usuarios registrados.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Diálogo para crear/editar usuario */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {isEditMode ? "Editar Usuario" : "Crear Nuevo Usuario"}
            </DialogTitle>
            <DialogDescription>
              {isEditMode 
                ? "Actualice la información del usuario" 
                : "Complete el formulario para crear un nuevo usuario"}
            </DialogDescription>
          </DialogHeader>

          {isEditMode ? (
            <Form {...editForm}>
              <form onSubmit={editForm.handleSubmit(onUpdateUser)} className="space-y-4">
                <FormField
                  control={editForm.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre de Usuario</FormLabel>
                      <FormControl>
                        <Input placeholder="usuario123" {...field} />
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
                      <FormLabel>Nombre Completo</FormLabel>
                      <FormControl>
                        <Input placeholder="Juan Pérez" {...field} />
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
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="usuario@ejemplo.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={editForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contraseña (dejar en blanco para no cambiar)</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••" {...field} />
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
                      <FormLabel>Confirmar Contraseña</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••" {...field} />
                      </FormControl>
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
                      <FormControl>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar rol" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">Administrador</SelectItem>
                            <SelectItem value="manager">Gerente</SelectItem>
                            <SelectItem value="coordinator">Coordinador</SelectItem>
                            <SelectItem value="collaborator">Colaborador</SelectItem>
                            <SelectItem value="guest">Invitado</SelectItem>
                            <SelectItem value="user">Usuario</SelectItem>
                          </SelectContent>
                        </Select>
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
                      <FormLabel>Centro CIT</FormLabel>
                      <FormControl>
                        <Select
                          value={field.value?.toString() || ""}
                          onValueChange={(value) => field.onChange(value === "0" ? null : parseInt(value))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar centro" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="0">Sin asignar</SelectItem>
                            {citCenters.map((center: CITCenter) => (
                              <SelectItem key={center.id} value={center.id.toString()}>
                                {center.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter className="mt-6">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setDialogOpen(false)}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={updateUserMutation.isPending}>
                    {updateUserMutation.isPending ? "Guardando..." : "Guardar Cambios"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          ) : (
            <Form {...createForm}>
              <form onSubmit={createForm.handleSubmit(onCreateUser)} className="space-y-4">
                <FormField
                  control={createForm.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre de Usuario</FormLabel>
                      <FormControl>
                        <Input placeholder="usuario123" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre Completo</FormLabel>
                      <FormControl>
                        <Input placeholder="Juan Pérez" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="usuario@ejemplo.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contraseña</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirmar Contraseña</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Rol</FormLabel>
                      <FormControl>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar rol" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="admin">Administrador</SelectItem>
                            <SelectItem value="manager">Gerente</SelectItem>
                            <SelectItem value="coordinator">Coordinador</SelectItem>
                            <SelectItem value="collaborator">Colaborador</SelectItem>
                            <SelectItem value="guest">Invitado</SelectItem>
                            <SelectItem value="user">Usuario</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="citCenterId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Centro CIT</FormLabel>
                      <FormControl>
                        <Select
                          value={field.value?.toString() || ""}
                          onValueChange={(value) => field.onChange(value === "0" ? null : parseInt(value))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar centro" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="0">Sin asignar</SelectItem>
                            {citCenters.map((center: CITCenter) => (
                              <SelectItem key={center.id} value={center.id.toString()}>
                                {center.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter className="mt-6">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setDialogOpen(false)}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={createUserMutation.isPending}>
                    {createUserMutation.isPending ? "Creando..." : "Crear Usuario"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}