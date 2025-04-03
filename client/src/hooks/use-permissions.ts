import { useAuth } from "@/hooks/use-auth";
import { UserRole, hasPermission } from "@/lib/protected-route";

/**
 * Hook para verificar permisos de usuario en cualquier componente de la aplicación
 * 
 * @example
 * // Verificar si el usuario puede crear eventos
 * const { can } = usePermissions();
 * const canCreateEvent = can("events/create");
 * 
 * // Mostrar/ocultar un botón basado en permisos
 * {can("projects/delete") && <button>Eliminar Proyecto</button>}
 */
export function usePermissions() {
  const { user } = useAuth();
  
  /**
   * Verifica si el usuario actual tiene permiso para una acción específica
   * @param module - El módulo o acción para verificar permisos
   * @returns true si el usuario tiene permiso, false en caso contrario
   */
  const can = (module: string): boolean => {
    if (!user) return false;
    
    const userRole = user.role as UserRole;
    return hasPermission(userRole, module);
  };
  
  /**
   * Verifica si el usuario tiene alguno de los roles especificados
   * @param roles - Lista de roles a verificar
   * @returns true si el usuario tiene alguno de los roles especificados, false en caso contrario
   */
  const hasRole = (roles: UserRole[]): boolean => {
    if (!user) return false;
    
    const userRole = user.role as UserRole;
    return roles.includes(userRole);
  };
  
  /**
   * Obtiene el rol actual del usuario
   * @returns el rol del usuario o null si no está autenticado
   */
  const getRole = (): UserRole | null => {
    if (!user) return null;
    return user.role as UserRole;
  };
  
  return { can, hasRole, getRole };
}