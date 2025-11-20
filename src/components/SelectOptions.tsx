import { NativeSelectOption } from "./ui/native-select";
import { formatOptionLabel } from "../RenderNode";

interface SelectOptionsProps<T extends string> {
  options: readonly T[];
  includeEmpty?: boolean;
  emptyLabel?: string;
  formatLabel?: (value: T) => string;
}

export function SelectOptions<T extends string>({
  options,
  includeEmpty = true,
  emptyLabel = "Default",
  formatLabel = (value) => formatOptionLabel(value),
}: SelectOptionsProps<T>) {
  return (
    <>
      {includeEmpty && (
        <NativeSelectOption value="">{emptyLabel}</NativeSelectOption>
      )}
      {options.map((option) => (
        <NativeSelectOption key={option} value={option}>
          {formatLabel(option)}
        </NativeSelectOption>
      ))}
    </>
  );
}
