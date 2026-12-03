import { jsPDF } from 'jspdf';
import type { CatalogoProducto } from '../types/catalog';

const LOGO_URL = '/assets/aistudio/Gemini_Generated_Image_1iqnj21iqnj21iqn_0ddfb6af.jpeg';

const CORAL: [number, number, number] = [236, 86, 80];
const DARK_SLATE: [number, number, number] = [34, 56, 68];
const NAVY_FOOTER: [number, number, number] = [15, 23, 42];
const TEXT_DARK: [number, number, number] = [15, 23, 42];
const TEXT_MUTED: [number, number, number] = [100, 116, 139];
const BLUE_ACCENT: [number, number, number] = [30, 58, 138];
const BORDER_COLOR: [number, number, number] = [226, 232, 240];
const BG_SOFT: [number, number, number] = [248, 250, 252];
const WHITE: [number, number, number] = [255, 255, 255];

interface LoadedImage {
  dataUrl: string;
  width: number;
  height: number;
}

function loadImageAsDataUrl(src: string): Promise<LoadedImage | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 400;
        canvas.height = img.naturalHeight || 300;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        resolve({
          dataUrl: canvas.toDataURL('image/jpeg', 0.92),
          width: canvas.width,
          height: canvas.height,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function getBase64ImageDimensions(base64: string): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth || 1,
        height: img.naturalHeight || 1,
      });
    };
    img.onerror = () => resolve(null);
    img.src = `data:image/jpeg;base64,${base64}`;
  });
}

function drawCoverPage(
  doc: jsPDF,
  logo: LoadedImage | null,
  categories: string[],
  totalProducts: number,
  downloadDate: Date
) {
  const pageW = 210;
  const pageH = 297;

  // White background
  doc.setFillColor(...WHITE);
  doc.rect(0, 0, pageW, pageH, 'F');

  // Top dark slate geometric polygon (extends across the right)
  doc.setFillColor(...DARK_SLATE);
  doc.triangle(78, 0, pageW, 0, pageW, 38, 'F');
  doc.triangle(78, 0, pageW, 38, 122, 38, 'F');
  doc.triangle(78, 0, 122, 38, 96, 62, 'F');
  doc.triangle(78, 0, 96, 62, 52, 62, 'F');

  // Top coral diagonal polygon on the left
  doc.setFillColor(...CORAL);
  doc.triangle(0, 0, 94, 0, 68, 62, 'F');
  doc.triangle(0, 0, 68, 62, 0, 62, 'F');

  // Cover title in white
  doc.setTextColor(...WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.text('CATÁLOGO', 14, 24);
  doc.setFontSize(24);
  doc.text('SANTA MENA', 14, 38);

  // Subtle edition subtitle on dark slate area
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(226, 232, 240);
  doc.text('DISTRIBUIDORA MAYORISTA', 148, 21);

  // Center logo
  if (logo) {
    const maxW = 104;
    const maxH = 72;
    const ratio = Math.min(maxW / logo.width, maxH / logo.height);
    const drawW = logo.width * ratio;
    const drawH = logo.height * ratio;
    const x = (pageW - drawW) / 2;
    const y = 94;
    doc.addImage(logo.dataUrl, 'JPEG', x, y, drawW, drawH);
  } else {
    doc.setTextColor(...TEXT_DARK);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(28);
    doc.text('Santa Mena', pageW / 2, 130, { align: 'center' });
  }

  // Divider line above summary
  doc.setDrawColor(...BORDER_COLOR);
  doc.setLineWidth(0.5);
  doc.line(35, 186, pageW - 35, 186);

  // Categories list
  const categoriesLabel =
    categories.length > 0 ? categories.join('  /  ') : 'ABARROTES  /  TABACOS';
  doc.setTextColor(...DARK_SLATE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.text(categoriesLabel, pageW / 2, 198, { align: 'center' });

  // Subtitle
  doc.setTextColor(...TEXT_MUTED);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(
    `${totalProducts} productos activos · Ordenados alfabéticamente por categoría`,
    pageW / 2,
    207,
    { align: 'center' }
  );

  // Download date & time pill
  const fechaStr = downloadDate.toLocaleDateString('es-CL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const horaStr = downloadDate.toLocaleTimeString('es-CL', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const dateLabel = `Descargado el ${fechaStr} a las ${horaStr} hrs`;

  doc.setFillColor(...BG_SOFT);
  doc.setDrawColor(...BORDER_COLOR);
  doc.roundedRect(52, 219, 106, 11, 5.5, 5.5, 'FD');
  doc.setTextColor(...TEXT_DARK);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(dateLabel, pageW / 2, 226.2, { align: 'center' });

  // Note
  doc.setTextColor(...TEXT_MUTED);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(
    'Disponibilidad sujeta a confirmación con ventas@santamena.cl',
    pageW / 2,
    246,
    { align: 'center' }
  );

  // Bottom coral bar
  doc.setFillColor(...CORAL);
  doc.rect(0, pageH - 18, pageW, 18, 'F');
}

function drawCategoryPageHeader(
  doc: jsPDF,
  categoryName: string,
  categoryCount: number,
  rightSubtitle?: string
) {
  const pageW = 210;

  // Dark slate right section
  doc.setFillColor(...DARK_SLATE);
  doc.rect(58, 0, pageW - 58, 22, 'F');

  // Coral left diagonal section (matching cover pattern)
  doc.setFillColor(...CORAL);
  doc.triangle(0, 0, 74, 0, 62, 22, 'F');
  doc.triangle(0, 0, 62, 22, 0, 22, 'F');

  // Left brand label
  doc.setTextColor(...WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('SANTA MENA', 12, 10);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text('CATÁLOGO DE PRODUCTOS', 12, 15.5);

  // Category title in header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(...WHITE);
  doc.text(categoryName.toUpperCase(), 76, 13.5);

  // Count on right
  const rightText = rightSubtitle ?? `${categoryCount} productos`;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  doc.text(rightText, pageW - 12, 13.5, { align: 'right' });
}

function drawFooterPage(
  doc: jsPDF,
  logo: LoadedImage | null,
  downloadDate: Date
) {
  const pageW = 210;
  drawCategoryPageHeader(doc, 'Información Comercial', 0, 'santamena.cl');

  // Main dark navy footer card matching website Footer.tsx
  const cardX = 12;
  const cardY = 34;
  const cardW = pageW - 24;
  const cardH = 210;

  doc.setFillColor(...NAVY_FOOTER);
  doc.roundedRect(cardX, cardY, cardW, cardH, 4, 4, 'F');

  // Top coral accent line inside footer card
  doc.setFillColor(...CORAL);
  doc.rect(cardX, cardY, cardW, 3, 'F');

  // Logo inside white badge
  if (logo) {
    const boxW = 54;
    const boxH = 30;
    doc.setFillColor(...WHITE);
    doc.roundedRect(cardX + 14, cardY + 16, boxW, boxH, 2.5, 2.5, 'F');
    const ratio = Math.min((boxW - 8) / logo.width, (boxH - 6) / logo.height);
    const dw = logo.width * ratio;
    const dh = logo.height * ratio;
    doc.addImage(
      logo.dataUrl,
      'JPEG',
      cardX + 14 + (boxW - dw) / 2,
      cardY + 16 + (boxH - dh) / 2,
      dw,
      dh
    );
  }

  // Brand description
  doc.setTextColor(226, 232, 240);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Santamena — Distribuidora Mayorista', cardX + 14, cardY + 60);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(203, 213, 225);
  const descLines = doc.splitTextToSize(
    'Distribuidora Mayorista de Abarrotes y Tabacos. Abastecimiento confiable para almacenes, minimarkets, botillerías y comercios.',
    cardW - 28
  );
  doc.text(descLines, cardX + 14, cardY + 68);

  // Divider
  doc.setDrawColor(51, 65, 85);
  doc.setLineWidth(0.4);
  doc.line(cardX + 14, cardY + 86, cardX + cardW - 14, cardY + 86);

  // Contact details
  doc.setTextColor(...WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Contacto Comercial y Canales Oficiales', cardX + 14, cardY + 98);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(226, 232, 240);
  doc.text('Dirección: Huérfanos 1044, Oficina 85, Santiago Centro, Chile.', cardX + 14, cardY + 109);
  doc.text('Correo de Ventas: ventas@santamena.cl', cardX + 14, cardY + 118);
  doc.text('WhatsApp Ventas: +56 9 6244 7350', cardX + 14, cardY + 127);
  doc.text('Sitio Web: https://www.santamena.cl', cardX + 14, cardY + 136);
  doc.text('Portal de Pedidos: https://pedidos.santamena.cl', cardX + 14, cardY + 145);

  // Legal notice box matching Footer.tsx
  doc.setFillColor(30, 41, 59);
  doc.setDrawColor(51, 65, 85);
  doc.roundedRect(cardX + 14, cardY + 154, cardW - 28, 30, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(244, 63, 94);
  doc.text('AVISO LEGAL (+18)', cardX + 20, cardY + 163);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  const legalLines = doc.splitTextToSize(
    'Venta exclusiva de productos de tabaco a mayores de 18 años en cumplimiento de la Ley N° 19.419 y Ley N° 20.660 sobre comercialización de tabaco en Chile.',
    cardW - 40
  );
  doc.text(legalLines, cardX + 20, cardY + 170);

  // Bottom copyright inside card
  const year = downloadDate.getFullYear();
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `© ${year} Santamena. Todos los derechos reservados.`,
    cardX + 14,
    cardY + cardH - 12
  );
  doc.text(
    'Atención comercial a almacenes, botillerías y comercios establecidos.',
    cardX + cardW - 14,
    cardY + cardH - 12,
    { align: 'right' }
  );
}

export async function generateCatalogPdf(productos: CatalogoProducto[]): Promise<void> {
  const downloadDate = new Date();
  const logo = await loadImageAsDataUrl(LOGO_URL);

  // Group by category (A-Z) and sort products alphabetically within each category
  const grouped = new Map<string, CatalogoProducto[]>();
  for (const prod of productos) {
    const list = grouped.get(prod.categoria);
    if (list) {
      list.push(prod);
    } else {
      grouped.set(prod.categoria, [prod]);
    }
  }

  const sortedCategories = Array.from(grouped.entries())
    .sort(([a], [b]) => a.localeCompare(b, 'es'))
    .map(([categoria, items]) => ({
      categoria,
      items: [...items].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
    }));

  // Precompute image dimensions for products that have base64 images
  const imageDims = new Map<string, { width: number; height: number }>();
  await Promise.all(
    productos.map(async (p) => {
      if (p.imagen && p.imagen.trim()) {
        const dims = await getBase64ImageDimensions(p.imagen);
        if (dims) imageDims.set(p.id, dims);
      }
    })
  );

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  // Page 1: Cover
  drawCoverPage(
    doc,
    logo,
    sortedCategories.map((c) => c.categoria),
    productos.length,
    downloadDate
  );

  // Content pages: 3 columns x 4 rows = 12 products per page
  const cols = 3;
  const rowsPerPage = 4;
  const perPage = cols * rowsPerPage;
  const marginX = 12;
  const gapX = 6;
  const gapY = 5;
  const cardW = (210 - marginX * 2 - gapX * (cols - 1)) / cols; // 58 mm
  const cardH = 56;
  const startY = 29;

  for (const group of sortedCategories) {
    for (let i = 0; i < group.items.length; i += perPage) {
      doc.addPage();
      drawCategoryPageHeader(doc, group.categoria, group.items.length);

      const slice = group.items.slice(i, i + perPage);
      slice.forEach((prod, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = marginX + col * (cardW + gapX);
        const y = startY + row * (cardH + gapY);

        // Card container
        doc.setFillColor(...WHITE);
        doc.setDrawColor(...BORDER_COLOR);
        doc.setLineWidth(0.35);
        doc.roundedRect(x, y, cardW, cardH, 2.5, 2.5, 'FD');

        // Image area
        const imgBoxH = 33;
        doc.setFillColor(...BG_SOFT);
        doc.rect(x + 0.5, y + 0.5, cardW - 1, imgBoxH, 'F');

        const dims = prod.imagen ? imageDims.get(prod.id) : undefined;
        if (prod.imagen && dims) {
          try {
            const maxImgW = cardW - 8;
            const maxImgH = imgBoxH - 5;
            const ratio = Math.min(maxImgW / dims.width, maxImgH / dims.height);
            const dw = dims.width * ratio;
            const dh = dims.height * ratio;
            doc.addImage(
              `data:image/jpeg;base64,${prod.imagen}`,
              'JPEG',
              x + (cardW - dw) / 2,
              y + 0.5 + (imgBoxH - dh) / 2,
              dw,
              dh
            );
          } catch {
            doc.setTextColor(...TEXT_MUTED);
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(7.5);
            doc.text('Sin imagen', x + cardW / 2, y + imgBoxH / 2 + 1, { align: 'center' });
          }
        } else {
          doc.setDrawColor(203, 213, 225);
          doc.setLineWidth(0.25);
          doc.roundedRect(x + cardW / 2 - 7, y + 9, 14, 11, 1.5, 1.5, 'S');
          doc.setTextColor(148, 163, 184);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7);
          doc.text('Sin imagen', x + cardW / 2, y + 26.5, { align: 'center' });
        }

        // Category label
        doc.setTextColor(...BLUE_ACCENT);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.8);
        doc.text(prod.categoria, x + 3.5, y + imgBoxH + 5.5);

        // Product name (max 2 lines)
        doc.setTextColor(...TEXT_DARK);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.3);
        const nameLines = doc.splitTextToSize(prod.nombre, cardW - 7).slice(0, 2);
        doc.text(nameLines, x + 3.5, y + imgBoxH + 10.5);
      });
    }
  }

  // Last page: Web Footer
  doc.addPage();
  drawFooterPage(doc, logo, downloadDate);

  // Number all pages (pages 2..totalPages; keep cover clean or number all)
  const totalPages = doc.getNumberOfPages();
  for (let pageNum = 2; pageNum <= totalPages; pageNum++) {
    doc.setPage(pageNum);
    doc.setDrawColor(...BORDER_COLOR);
    doc.setLineWidth(0.35);
    doc.line(12, 281, 198, 281);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...TEXT_MUTED);
    doc.text('www.santamena.cl · ventas@santamena.cl · WhatsApp +56 9 6244 7350', 12, 287);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...DARK_SLATE);
    doc.text(`Página ${pageNum} de ${totalPages}`, 198, 287, { align: 'right' });
  }

  const yyyy = downloadDate.getFullYear();
  const mm = String(downloadDate.getMonth() + 1).padStart(2, '0');
  const dd = String(downloadDate.getDate()).padStart(2, '0');
  doc.save(`Catalogo-Santa-Mena-${yyyy}${mm}${dd}.pdf`);
}
