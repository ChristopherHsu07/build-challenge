import { NO_RENTAL_EDITS, readRentalEdits } from "@/lib/rental-edits";
import { createEditStore } from "./edit-store";

export const { useEdits: useRentalEdits, updateEdits: updateRentalEdits } =
  createEditStore("rental-edits", readRentalEdits, NO_RENTAL_EDITS);
