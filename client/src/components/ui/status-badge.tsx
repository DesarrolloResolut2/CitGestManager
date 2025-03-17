import React from "react";
import { Badge } from "@/components/ui/badge";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

type StatusBadgeProps = {
  status: string;
  className?: string;
};

// Definir estilos propios para los badges de estado ya que shadcn solo tiene
// default, secondary, destructive y outline como variantes
const statusVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80", // para Activo
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80", // para Pendiente
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/80", // para Cancelado
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground", // para estado no reconocido
        success: "bg-green-100 text-green-800 hover:bg-green-200/90", // para Completado
        warning: "bg-yellow-100 text-yellow-800 hover:bg-yellow-200/90", // para Pausado
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

// Función para obtener configuración de estado
const getStatusConfig = (status: string) => {
  status = status.toLowerCase();
  
  switch (status) {
    case "active":
    case "activo":
    case "en curso":
      return {
        label: "Activo",
        variant: "default" as const,
      };
    case "completed":
    case "completado":
    case "finalizado":
      return {
        label: "Completado",
        variant: "success" as const,
      };
    case "pending":
    case "pendiente":
      return {
        label: "Pendiente",
        variant: "secondary" as const,
      };
    case "paused":
    case "pausado":
      return {
        label: "Pausado",
        variant: "warning" as const,
      };
    case "cancelled":
    case "canceled":
    case "cancelado":
      return {
        label: "Cancelado",
        variant: "destructive" as const,
      };
    default:
      return {
        label: status.charAt(0).toUpperCase() + status.slice(1),
        variant: "outline" as const,
      };
  }
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = getStatusConfig(status);
  
  // Usar nuestros propios estilos en lugar de Badge de shadcn
  return (
    <span className={cn(statusVariants({ variant: config.variant }), className)}>
      {config.label}
    </span>
  );
}