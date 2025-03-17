import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

type StatusBadgeProps = {
  status: string;
  className?: string;
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  // Mapear el estado a su clase CSS correspondiente
  let statusClass = "";
  let statusLabel = status;
  
  switch (status.toLowerCase()) {
    case "activo":
      statusClass = "status-badge-active";
      break;
    case "pendiente":
      statusClass = "status-badge-pending";
      break;
    case "planificación":
      statusClass = "status-badge-planning";
      break;
    case "retrasado":
      statusClass = "status-badge-delayed";
      break;
    case "completado":
      statusClass = "status-badge-completed";
      break;
    default:
      statusClass = "bg-neutral-100 text-neutral-800";
  }
  
  return (
    <Badge 
      variant="outline" 
      className={cn("px-2 py-1 rounded-full text-xs font-medium", statusClass, className)}
    >
      {statusLabel}
    </Badge>
  );
}
