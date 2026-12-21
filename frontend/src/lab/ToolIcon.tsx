import { Database, Boxes, Puzzle } from "lucide-react";
export function ToolIcon({ id, size = 22 }: { id: string; size?: number }) {
  const Icon =
    id === "erp"
      ? Boxes
      : id === "crm"
        ? Database
        : id === "other"
          ? Puzzle
          : null;
  return Icon ? (
    <Icon size={size} aria-hidden="true" />
  ) : (
    <img
      src={import.meta.env.BASE_URL + "workspace/" + id + ".svg"}
      alt=""
      width={size}
      height={size}
      style={{ objectFit: "contain", flexShrink: 0, width: size, height: size }}
    />
  );
}
