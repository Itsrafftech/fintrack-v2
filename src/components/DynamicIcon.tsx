import type { ComponentType } from "react";
import * as icons from "lucide-react";
import { PiggyBank, type LucideProps } from "lucide-react";

interface DynamicIconProps extends Omit<LucideProps, "name"> {
  name?: string | null;
}

/** Renders a lucide-react icon looked up by its string name (as stored in the DB). */
export function DynamicIcon({ name, ...props }: DynamicIconProps) {
  const IconsMap = icons as unknown as Record<string, ComponentType<LucideProps>>;
  const Icon = (name && IconsMap[name]) || PiggyBank;
  return <Icon {...props} />;
}
