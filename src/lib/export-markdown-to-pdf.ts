// html2pdf.js (jspdf + html2canvas) is large and only needed for the PDF
// download button, so it is fetched on demand instead of with the widget.
export const exportMarkdownToPdf = async (elementId: string, filename: string = 'Real_Estate_Report.pdf') => {
  const element = document.getElementById(elementId);
  if (!element) return;

  const { default: html2pdf } = await import('html2pdf.js');

  const opt = {
    margin:       [10, 10, 10, 10] as [number, number, number, number],
    filename:     filename,
    image:        { type: 'jpeg' as const, quality: 0.98 },
    html2canvas:  { scale: 2, useCORS: true },
    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' } as const
  };

  html2pdf().set(opt).from(element).save();
};
