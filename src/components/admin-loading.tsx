import { Loader2 } from "lucide-react";

export function AdminLoading() {
  return (
    <div className="flex items-center justify-center py-24 text-muted">
      <Loader2 size={22} className="animate-spin" />
    </div>
  );
}
