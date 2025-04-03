import { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

// Definir las variantes de status badge
const statusBadgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        active: "bg-success-light text-success",
        pending: "bg-warning-light text-warning",
        delayed: "bg-warning text-warning-foreground",
        completed: "bg-info-light text-info",
        cancelled: "bg-destructive-light text-destructive",
        planning: "bg-primary-light text-primary-dark",
        high: "bg-destructive-light text-destructive",
        medium: "bg-warning-light text-warning",
        low: "bg-success-light text-success",
        strategic: "bg-accent text-accent-foreground",
        normal: "bg-secondary text-secondary-foreground",
        limited: "bg-muted text-muted-foreground",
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