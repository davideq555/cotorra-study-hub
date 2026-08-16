import { useState } from "react";
import { Smile } from "lucide-react";
import { EmojiPicker } from "@ferrucc-io/emoji-picker";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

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
      <PopoverContent
        align="start"
        sideOffset={8}
        className="w-auto border-none bg-transparent p-0 shadow-none"
      >
        <EmojiPicker
          emojisPerRow={10}
          emojiSize={28}
          onEmojiSelect={(emoji) => {
            onSelect(emoji);
            setOpen(false);
          }}
          className="h-[420px]"
        >
          <EmojiPicker.Header>
            <EmojiPicker.Input placeholder="Buscar emoji…" />
          </EmojiPicker.Header>
          <EmojiPicker.Group>
            <EmojiPicker.List containerHeight={360} />
          </EmojiPicker.Group>
        </EmojiPicker>
      </PopoverContent>
    </Popover>
  );
}
