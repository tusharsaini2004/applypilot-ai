/**
 * Client-side PDF text extraction using pdfjs-dist.
 *
 * pdfjs is heavy, so it is loaded on demand via dynamic import — its bundle
 * only downloads the first time the user actually opens a PDF, keeping the
 * initial app payload small. The PDF never leaves the browser; only the
 * extracted text is sent to the AI, and only when the user clicks an AI action.
 */

export class ScannedPdfError extends Error {
  constructor() {
    super(
      'This PDF has no selectable text — it looks like a scan or image. ' +
        'Try a text-based PDF, or paste the resume text instead.',
    );
    this.name = 'ScannedPdfError';
  }
}

let pdfjsPromise = null;

/** Load (and configure) pdfjs once, then reuse the same promise. */
function loadPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = (async () => {
      const pdfjsLib = await import('pdfjs-dist');
      const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
      pdfjsLib.GlobalWorkerOptions.workerSrc = worker.default;
      return pdfjsLib;
    })();
  }
  return pdfjsPromise;
}

/**
 * Extract all text from a PDF File/Blob.
 * @param {File} file
 * @returns {Promise<string>}
 */
export async function extractPdfText(file) {
  const pdfjsLib = await loadPdfjs();
  const buffer = await file.arrayBuffer();

  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  const pdf = await loadingTask.promise;

  const pages = [];
  for (let pageNo = 1; pageNo <= pdf.numPages; pageNo += 1) {
    const page = await pdf.getPage(pageNo);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (pageText) pages.push(pageText);
  }

  const text = pages.join('\n\n').trim();
  if (!text) throw new ScannedPdfError();
  return text;
}
