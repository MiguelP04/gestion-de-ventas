import { EstadoEncargo } from "@prisma/client";

export type EncargoBadgeVariant = "default" | "success" | "warning" | "danger" | "outline";

export const ENCARGO_ESTADO_LABEL: Record<EstadoEncargo, string> = {
  PENDIENTE: "Pendiente",
  COMPRADO: "Comprado",
  ENTREGADO: "Entregado",
  CANCELADO: "Cancelado",
};

export const ENCARGO_ESTADO_BADGE: Record<EstadoEncargo, EncargoBadgeVariant> = {
  PENDIENTE: "warning",
  COMPRADO: "default",
  ENTREGADO: "success",
  CANCELADO: "outline",
};

export const ENCARGO_ESTADOS_TABS: Array<{
  valor: EstadoEncargo | "TODOS";
  label: string;
  plural: string;
}> = [
  { valor: "PENDIENTE", label: "Pendientes", plural: "Pendientes" },
  { valor: "COMPRADO", label: "Comprados", plural: "Comprados" },
  { valor: "ENTREGADO", label: "Entregados", plural: "Entregados" },
  { valor: "CANCELADO", label: "Cancelados", plural: "Cancelados" },
  { valor: "TODOS", label: "Todos", plural: "Todos" },
];
