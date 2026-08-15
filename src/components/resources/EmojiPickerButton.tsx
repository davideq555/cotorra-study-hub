import { Suspense, lazy, useState } from "react";
import { Smile } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const EmojiPicker = lazy(() => import("emoji-picker-react"));

export function EmojiPickerButton({
  onSelect,
  label = "Agregar emoji",
}: {
  onSelect: (emoji: string) => void;
  label?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="h-8 w-8 text-muted-foreground hover:text-primary"
          aria-label={label}
          title={label}
        >
          <Smile className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto border-none bg-transparent p-0 shadow-none">
        <Suspense
          fallback={
            <div className="rounded-md border bg-popover p-4 text-sm text-muted-foreground">
              Cargando emojis…
            </div>
          }
        >
          <EmojiPicker
            lazyLoadEmojis
            width={320}
            height={380}
            searchPlaceholder="Buscar emoji…"
            previewConfig={{ showPreview: false }}
            onEmojiClick={(e) => {
              onSelect(e.emoji);
              setOpen(false);
            }}
          />
        </Suspense>
      </PopoverContent>
    </Popover>
  );
}
