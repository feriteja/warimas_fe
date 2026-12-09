"use client";

import * as React from "react";
import { CheckIcon, ChevronsUpDownIcon, Plus } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "./ui/separator";

interface ComboboxProps<T> {
  options: T[];
  getLabel: (item: T) => string;
  getValue: (item: T) => string;
  defaultValue?: string;
  onChange?: (value: T | null) => void;
  label?: string;
  onActionEmpty?: (search: string) => void;
  onSearchEmpty?: (isEmpty: boolean, search: string) => void;
}

export function Combobox<T>({
  options,
  getLabel,
  getValue,
  defaultValue = "",
  onChange,
  label,
  onActionEmpty,
}: ComboboxProps<T>) {
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState(defaultValue);
  const [search, setSearch] = React.useState("");

  const selectedItem = React.useMemo(
    () => options.find((opt) => getValue(opt) === value),
    [options, value, getValue],
  );

  const filteredOptions = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => getLabel(opt).toLowerCase().includes(q));
  }, [options, search, getLabel]);

  const handleSelect = (selectedValue: string) => {
    setValue(selectedValue);
    const selected = options.find((opt) => getValue(opt) === selectedValue);
    onChange?.(selected ?? null);
    setOpen(false);
    setSearch("");
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="h-10 w-full justify-between rounded-xl border-input bg-card px-3.5 text-sm font-medium text-foreground hover:bg-surface-subtle"
        >
          <span className={cn(!selectedItem && "text-muted-foreground")}>
            {selectedItem ? getLabel(selectedItem) : (label ?? "Select option")}
          </span>
          <ChevronsUpDownIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        className="w-[var(--radix-popover-trigger-width)] min-w-[220px] rounded-2xl border-border p-0 shadow-xl"
      >
        <Command shouldFilter={false}>
          <CommandInput
            value={search}
            onValueChange={setSearch}
            placeholder="Search..."
          />

          <CommandList>
            {filteredOptions.length === 0 ? (
              <div className="p-3 text-center text-xs text-muted-foreground">
                <div className="space-y-2.5">
                  <div>No results found.</div>
                  {onActionEmpty && search.trim().length > 0 && (
                    <>
                      <Separator />
                      <Button
                        type="button"
                        size="sm"
                        className="flex w-full gap-1.5 rounded-xl"
                        onClick={() => {
                          onActionEmpty(search.trim());
                          setSearch("");
                        }}
                      >
                        <Plus className="h-4 w-4" />
                        Add “{search.trim()}”
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <CommandGroup>
                {filteredOptions.map((opt) => {
                  const v = getValue(opt);
                  const l = getLabel(opt);

                  return (
                    <CommandItem
                      key={v}
                      value={v}
                      onSelect={() => handleSelect(v)}
                      className="cursor-pointer rounded-lg"
                    >
                      <CheckIcon
                        className={cn(
                          "mr-2 h-4 w-4 text-primary",
                          value === v ? "opacity-100" : "opacity-0",
                        )}
                      />
                      <span>{l}</span>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
