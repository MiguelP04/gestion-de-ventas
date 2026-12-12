export type TipoMovimientoImportado = "articulo" | "abono";

export type FilaImportada = {
  cliente: string;
  telefono: string | null;
  tipo: TipoMovimientoImportado;
  concepto: string | null;
  montoCentavos: number;
  fecha: string | null;
  nota: string | null;
};

export type GrupoImportado = {
  key: string;
  nombre: string;
  telefono: string | null;
  articulos: FilaImportada[];
  abonos: FilaImportada[];
  totalArticulosCentavos: number;
  totalAbonosCentavos: number;
  saldoCentavos: number;
};

export type ResultadoProcesarImportacion = {
  grupos: GrupoImportado[];
  errores: string[];
  advertencias: string[];
  totalArticulosCentavos: number;
  totalAbonosCentavos: number;
  saldoCentavos: number;
  totalFilas: number;
};
