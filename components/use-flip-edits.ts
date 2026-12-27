import { NO_EDITS, readEdits } from "@/lib/flip-edits";
import { createEditStore } from "./edit-store";

export const { useEdits: useFlipEdits, updateEdits: updateFlipEdits } =
  createEditStore("flip-edits", readEdits, NO_EDITS);
