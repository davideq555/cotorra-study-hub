import { useState } from "react";
import { Flag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { interactions } from "@/lib/api/endpoints/interactions";

const REASONS = [
  { value: "spam", label: "Spam o publicidad" },
  { value: "ofensivo", label: "Lenguaje ofensivo o insultos" },
  { value: "acoso", label: "Acoso o discurso de odio" },
  { value: "inapropiado", label: "Contenido inapropiado" },
  { value: "desinformacion", label: "Información falsa o engañosa" },
  { value: "otros", label: "Otros" },
] as const;

type ReasonValue = (typeof REASONS)[number]["value"];

export function ReportCommentDialog({ commentId }: { commentId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReasonValue>("spam");
  const [detail, setDetail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const reset = () => {
    setReason("spam");
    setDetail("");
  };

  const submit = async () => {
    if (reason === "otros" && !detail.trim()) {
      toast.error("Contanos el motivo del reporte.");
      return;
    }
    setSubmitting(true);
    try {
      await interactions.reportComment(commentId, {
        reason,
        detail: detail.trim() || undefined,
      });
      toast.success("Reporte enviado. ¡Gracias por avisarnos!");
      setOpen(false);
      reset();
    } catch {
      toast.error("No pudimos enviar el reporte. Intentá de nuevo.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) reset();
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          className="text-muted-foreground hover:text-destructive"
          aria-label="Reportar comentario"
          title="Reportar comentario"
        >
          <Flag className="h-3.5 w-3.5" />
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reportar comentario</DialogTitle>
          <DialogDescription>
            Elegí el motivo del reporte. Revisamos cada caso.
          </DialogDescription>
        </DialogHeader>

        <RadioGroup
          value={reason}
          onValueChange={(v) => setReason(v as ReasonValue)}
          className="space-y-2"
        >
          {REASONS.map((r) => (
            <div key={r.value} className="flex items-center space-x-2">
              <RadioGroupItem value={r.value} id={`rc-${commentId}-${r.value}`} />
              <Label
                htmlFor={`rc-${commentId}-${r.value}`}
                className="font-normal"
              >
                {r.label}
              </Label>
            </div>
          ))}
        </RadioGroup>

        <div className="space-y-1.5">
          <Label htmlFor={`rc-detail-${commentId}`}>
            Comentarios extras {reason === "otros" ? "" : "(opcional)"}
          </Label>
          <Textarea
            id={`rc-detail-${commentId}`}
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            placeholder="Agregá detalles que nos ayuden a revisar el reporte…"
            rows={3}
            maxLength={500}
          />
          <p className="text-xs text-muted-foreground">{detail.length}/500</p>
        </div>

        <DialogFooter>
          <Button
            variant="ghost"
            onClick={() => setOpen(false)}
            disabled={submitting}
          >
            Cancelar
          </Button>
          <Button onClick={submit} disabled={submitting}>
            {submitting ? "Enviando…" : "Enviar reporte"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
