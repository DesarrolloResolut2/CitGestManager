import { MapIcon } from "lucide-react";

type MapPlaceholderProps = {
  height?: string;
  text?: string;
  subtext?: string;
};

export function MapPlaceholder({ 
  height = "h-80", 
  text = "Mapa interactivo de centros CIT y municipios",
  subtext
}: MapPlaceholderProps) {
  return (
    <div className={`${height} bg-neutral-200 rounded-lg flex items-center justify-center`}>
      <div className="text-center px-4">
        <MapIcon className="h-12 w-12 text-neutral-400 mb-2 mx-auto" />
        <p className="text-neutral-500">{text}</p>
        {subtext && <p className="text-sm text-neutral-400 mt-1">{subtext}</p>}
      </div>
    </div>
  );
}
