import {toPng} from 'html-to-image';
import {jsPDF} from 'jspdf';

export async function generatePdfFromElements(
  elements: HTMLElement[],
  filename: string,
  download = true
): Promise<Blob> {
  if (elements.length === 0) {
    throw new Error('No pages available to export.');
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    const dataUrl = await toPng(el, {
      quality: 0.96,
      pixelRatio: 2,
      backgroundColor: '#ffffff',
      cacheBust: true,
    });

    if (i > 0) {
      pdf.addPage();
    }

    const imgProps = pdf.getImageProperties(dataUrl);
    const margin = 8;
    const usableW = pageWidth - margin * 2;
    const usableH = pageHeight - margin * 2;
    const ratio = Math.min(usableW / imgProps.width, usableH / imgProps.height);
    const renderW = imgProps.width * ratio;
    const renderH = imgProps.height * ratio;
    const xOffset = (pageWidth - renderW) / 2;
    const yOffset = (pageHeight - renderH) / 2;

    pdf.addImage(dataUrl, 'PNG', xOffset, yOffset, renderW, renderH, undefined, 'FAST');
  }

  const safeName = (filename || 'papier-notes')
    .replace(/[^a-zA-Z0-9-_ ]+/g, '')
    .trim() || 'papier-notes';

  if (download) {
    pdf.save(`${safeName}.pdf`);
  }

  return pdf.output('blob');
}
