import { Sun } from "lucide-react";

import { cn } from "@/lib/utils";

type SunneLogoProps = {
  inverse?: boolean;
  compact?: boolean;
};

export function SunneLogo({ inverse = false, compact = false }: SunneLogoProps) {
  return (
    <div className="flex items-center gap-2.5" aria-label="Sunne">
      <span
        className={cn(
          "flex size-9 items-center justify-center rounded-xl bg-accent text-primary shadow-sm",
          compact && "size-8 rounded-lg",
        )}
      >
        <Sun className={cn("size-5", compact && "size-4")} strokeWidth={2.4} />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[1.65rem] font-extrabold tracking-[-0.06em]",
            inverse ? "text-primary-foreground" : "text-primary",
            compact && "text-2xl",
          )}
        >
          sunne
        </span>
        {!compact && (
          <span
            className={cn(
              "mt-1 text-[0.58rem] font-bold uppercase tracking-[0.24em]",
              inverse ? "text-primary-foreground/65" : "text-muted-foreground",
            )}
          >
            Energias renováveis
          </span>
        )}
      </span>
    </div>
  );
}
