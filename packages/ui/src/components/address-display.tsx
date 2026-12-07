"use client";

import { cn } from "cn";
import { CheckIcon, CopyIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@stellaros/ui/components/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@stellaros/ui/components/tooltip";
import { shortenAddress } from "@stellaros/ui/lib/format";

export interface AddressDisplayProps {
  /** Full Stellar wallet address (G…). */
  address: string;
  /** Characters kept at each end. */
  visibleChars?: number;
  /** Show the copy button. */
  copyable?: boolean;
  /** Visible label for screen readers, e.g. "Wallet address". */
  label?: string;
  className?: string;
}

/**
 * Shortened wallet address in the mono font, with the full value on hover, in the
 * accessible name and in the copy button. Needs a TooltipProvider (the app layout has one).
 */
export function AddressDisplay({
  address,
  visibleChars = 4,
  copyable = true,
  label = "Wallet address",
  className,
}: AddressDisplayProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => {
      setCopied(false);
    }, 2000);
    return () => {
      clearTimeout(timer);
    };
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
    } catch {
      // Clipboard blocked (permissions/insecure context): the address stays selectable.
    }
  }

  return (
    <span
      data-slot="address"
      className={cn("inline-flex items-center gap-1", className)}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className="cursor-default font-mono text-ui tabular-nums"
            aria-label={`${label}: ${address}`}
          >
            {shortenAddress(address, visibleChars, visibleChars)}
          </span>
        </TooltipTrigger>
        <TooltipContent className="font-mono">{address}</TooltipContent>
      </Tooltip>
      {copyable ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={copied ? "Copied" : `Copy ${label.toLowerCase()}`}
              onClick={() => void copy()}
            >
              {copied ? <CheckIcon className="text-success" /> : <CopyIcon />}
            </Button>
          </TooltipTrigger>
          <TooltipContent>{copied ? "Copied" : "Copy"}</TooltipContent>
        </Tooltip>
      ) : null}
    </span>
  );
}
