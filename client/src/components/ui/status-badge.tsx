import { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

// Definir las variantes de status badge según el diseño corporativo
const statusBadgeVariants = cva(
  "inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        // Usando colores semánticos directos según el guion de UX/UI corporativo
        active: "bg-green-100 text-green-700",
        pending: "bg-yellow-100 text-yellow-700",
        delayed: "bg-red-100 text-red-700",
        completed: "bg-blue-100 text-blue-700",
        cancelled: "bg-red-100 text-red-700",
        planning: "bg-blue-100 text-blue-700",
        // Prioridades
        high: "bg-red-100 text-red-700",
        medium: "bg-yellow-100 text-yellow-700",
        low: "bg-green-100 text-green-700",
        // Tipos de municipios
        strategic: "bg-blue-100 text-blue-700",
        normal: "bg-gray-100 text-gray-700",
        limited: "bg-gray-100 text-gray-500",
      },
    },
    defaultVariants: {
      variant: "active",
    },
  }
);

export interface StatusBadgeProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof statusBadgeVariants> {
  dot?: boolean;
}

// Mapa para traducir status a español
const statusTranslations: Record<string, string> = {
  active: "Activo",
  pending: "Pendiente",
  delayed: "Retrasado",
  completed: "Completado",
  cancelled: "Cancelado",
  planning: "Planificación",
  high: "Alta",
  medium: "Media",
  low: "Baja",
  strategic: "Estratégico",
  normal: "Normal",
  limited: "Limitado",
};

export function StatusBadge({
  className,
  variant,
  dot = true,
  children,
  ...props
}: StatusBadgeProps) {
  // Si no hay children explícitos, usar la traducción del variant
  const displayText = children || (variant && statusTranslations[variant]) || "";

  return (
    <Badge
      className={cn(statusBadgeVariants({ variant }), className)}
      {...props}
    >
      {dot && (
        <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
      )}
      {displayText}
    </Badge>
  );
}