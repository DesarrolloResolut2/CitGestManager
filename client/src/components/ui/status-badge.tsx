import React from "react";
import { Badge } from "@/components/ui/badge";
import { cva } from "class-variance-authority";

type StatusBadgeProps = {
  status: string;
  className?: string;
};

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

  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>
  );
}