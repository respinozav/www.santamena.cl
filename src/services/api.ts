import type {
  CatalogoProducto,
  Categoria,
  ContactoCreatePayload,
  ContactoResponse,
  PedidoCreatePayload,
  PedidoResponse,
  Producto,
} from '../types/catalog';

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || '';

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail =
      typeof data?.detail === 'string'
        ? data.detail
        : Array.isArray(data?.detail) && typeof data.detail[0]?.msg === 'string'
          ? data.detail[0].msg
          : typeof data?.message === 'string'
            ? data.message
            : 'No se pudo procesar la solicitud. Intente nuevamente.';
    throw new Error(detail);
  }
  return data as T;
}

export async function fetchCatalogoProductos(): Promise<CatalogoProducto[]> {
  const res = await fetch(`${API_BASE}/api/catalogo-productos`);
  return handleResponse<CatalogoProducto[]>(res);
}

export async function fetchProductos(params?: {
  categoria?: string;
  q?: string;
}): Promise<Producto[]> {
  const search = new URLSearchParams();
  if (params?.categoria && params.categoria !== 'todos') {
    search.set('categoria', params.categoria);
  }
  if (params?.q && params.q.trim()) {
    search.set('q', params.q.trim());
  }
  const qs = search.toString();
  const res = await fetch(`${API_BASE}/api/productos${qs ? `?${qs}` : ''}`);
  return handleResponse<Producto[]>(res);
}

export async function fetchCategorias(): Promise<Categoria[]> {
  const res = await fetch(`${API_BASE}/api/categorias`);
  return handleResponse<Categoria[]>(res);
}

export async function submitPedido(payload: PedidoCreatePayload): Promise<PedidoResponse> {
  const res = await fetch(`${API_BASE}/api/pedidos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse<PedidoResponse>(res);
}

export async function submitContacto(payload: ContactoCreatePayload): Promise<ContactoResponse> {
  const res = await fetch(`${API_BASE}/api/contacto`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse<ContactoResponse>(res);
}
