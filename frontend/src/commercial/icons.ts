import {
  Megaphone,
  Handshake,
  ReceiptText,
  Truck,
  MessagesSquare,
  ChartNoAxesCombined,
} from "lucide-react";
import type { Area } from "./scenes";
export const icons = {
  marketing: Megaphone,
  sales: Handshake,
  finance: ReceiptText,
  logistics: Truck,
  support: MessagesSquare,
  management: ChartNoAxesCombined,
} satisfies Record<Area, typeof Megaphone>;
