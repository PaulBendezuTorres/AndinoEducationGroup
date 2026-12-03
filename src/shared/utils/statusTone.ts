import type { StudentStatus } from "../types/domain";

export function statusTone(status: StudentStatus): "green" | "amber" | "gray" {
  if (status === "Activo") return "green";
  if (status === "Pendiente") return "amber";
  return "gray";
}
