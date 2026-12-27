"use client";

import { useStore } from "@/context/StoreContext";

export default function PoliciesPriceSpan({
  amountNGN,
}: {
  amountNGN: number;
}) {
  const { format } = useStore();
  return <strong>{format(amountNGN)}</strong>;
}
