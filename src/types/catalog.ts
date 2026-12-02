export type CategoriaSlug = 'abarrotes' | 'tabacos';

export interface CatalogoProducto {
  id: string;
  nombre: string;
  categoria: string;
  imagen: string | null;
}

export type VisualType =
  | 'aceite'
  | 'arroz'
  | 'azucar'
  | 'pastas'
  | 'conserva'
  | 'salsa'
  | 'bebida'
  | 'jugo'
  | 'harina'
  | 'cafe'
  | 'tabaco_carton'
  | 'tabaco_display';

export interface Producto {
  id: number;
  codigo_interno: string;
  nombre: string;
  marca: string;
  categoria_id: number;
  categoria: CategoriaSlug;
  categoria_nombre: string;
  subcategoria: string;
  formato: string;
  unidades_por_bulto: number;
  precio_mayorista: number;
  es_exento_iva: boolean;
  tasa_iva: number;
  stock_disponible: number;
  destacado: boolean;
  visual_type: VisualType;
  accent_hex: string;
}

export interface Categoria {
  id: number;
  slug: CategoriaSlug;
  nombre: string;
  descripcion: string;
  requiere_mayoria_edad: boolean;
  total_productos: number;
}

export interface CartItem {
  producto: Producto;
  cantidad: number;
}

export type ModalidadEntrega = 'retiro_oficina' | 'despacho_comercio';

export interface PedidoItemPayload {
  producto_id: number;
  codigo_interno: string;
  nombre: string;
  cantidad: number;
  precio_unitario: number;
  es_exento_iva: boolean;
}

export interface PedidoCreatePayload {
  rut_empresa: string;
  razon_social: string;
  telefono: string;
  correo: string;
  modalidad_entrega: ModalidadEntrega;
  direccion_despacho?: string;
  comuna?: string;
  observaciones?: string;
  confirma_mayoria_edad: boolean;
  items: PedidoItemPayload[];
}

export interface PedidoResumenTributario {
  subtotal_afecto_neto: number;
  iva_19: number;
  subtotal_exento: number;
  total_pedido: number;
  total_bultos: number;
}

export interface PedidoResponse {
  folio: string;
  estado: string;
  fecha_creacion: string;
  rut_empresa: string;
  razon_social: string;
  correo: string;
  modalidad_entrega: ModalidadEntrega;
  direccion_entrega: string;
  resumen: PedidoResumenTributario;
  notificacion_enviada_a: string;
  mensaje: string;
}

export interface ContactoCreatePayload {
  nombre_contacto: string;
  razon_social?: string;
  rut_empresa?: string;
  correo: string;
  telefono: string;
  mensaje: string;
}

export interface ContactoResponse {
  id: string;
  estado: string;
  mensaje: string;
  notificacion_enviada_a: string;
}
