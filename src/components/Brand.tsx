import { Layers3 } from "lucide-react";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="brand">
      <Layers3 size={compact ? 22 : 28} />
      <span>Bookboxd</span>
    </div>
  );
}
