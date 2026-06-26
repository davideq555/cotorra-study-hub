import type { Resource } from "@/lib/api/types";
import { ResourceCard } from "./ResourceCard";
import { EmptyState } from "@/components/common/EmptyState";

export function ResourceGrid({
  items,
  owner = false,
}: {
  items: Resource[];
  owner?: boolean;
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        title="Sin resultados"
        description="Probá ajustar los filtros o cambiar la búsqueda."
      />
    );
  }
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((r) => (
        <ResourceCard key={r.id} resource={r} owner={owner} />
      ))}
    </div>
  );
}
