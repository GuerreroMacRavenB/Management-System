import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';

/**
 * usePDFExport
 * Tries backend Puppeteer PDF first; falls back to frontend html2pdf.js
 *
 * @param {string} type - 'sae' | 'sta' | 'ste'
 * @param {object} record - the full record object
 */
export function usePDFExport(type, record) {
  const [generating, setGenerating] = useState(false);

  const getFilename = useCallback(() => {
    const name = (
      record?.nameOfEstablishment ||
      record?.taName ||
      record?.nameOfEnterprise ||
      'record'
    )
      .replace(/[^a-zA-Z0-9\s]/g, '')
      .replace(/\s+/g, '_')
      .slice(0, 40);
    const code = `${type.toUpperCase()}-${String(record?._id || '').slice(-6).toUpperCase()}`;
    return `${name}_${code}.pdf`;
  }, [type, record]);

  /**
   * Load html2pdf.js dynamically from CDN
   */
  const loadHtml2Pdf = () =>
    new Promise((resolve, reject) => {
      if (window.html2pdf) return resolve(window.html2pdf);
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
      script.onload = () => resolve(window.html2pdf);
      script.onerror = () => reject(new Error('Failed to load html2pdf.js'));
      document.head.appendChild(script);
    });

  /**
   * Frontend fallback: fetch HTML template from backend, inject into hidden div, render with html2pdf
   */
  const frontendFallback = useCallback(async () => {
    // Fetch the pre-built HTML template from backend
    const resp = await api.get(`/export/html/${type}/${record._id}`, {
      responseType: 'text',
      transformResponse: [(data) => data] // prevent axios from parsing HTML
    });
    const html = resp.data;

    const h2pdf = await loadHtml2Pdf();

    // Create a hidden container
    const container = document.createElement('div');
    container.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;background:white;';
    container.innerHTML = html;
    document.body.appendChild(container);

    // Wait for images to load
    const images = container.querySelectorAll('img');
    await Promise.allSettled(
      Array.from(images).map(
        img =>
          new Promise(res => {
            if (img.complete) return res();
            img.onload = res;
            img.onerror = res;
            setTimeout(res, 3000); // timeout fallback
          })
      )
    );

    const filename = getFilename();
    const options = {
      margin: 0,
      filename,
      image: { type: 'jpeg', quality: 0.92 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        width: 794,
      },
      jsPDF: {
        unit: 'px',
        format: 'a4',
        orientation: 'portrait',
        hotfixes: ['px_scaling'],
      },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
    };

    await h2pdf().set(options).from(container.querySelector('.page') || container).save();
    document.body.removeChild(container);
  }, [type, record, getFilename]);

  /**
   * Try Puppeteer backend PDF → fallback to html2pdf
   */
  const downloadPDF = useCallback(async () => {
    if (!record?._id) {
      toast.error('No record selected');
      return;
    }
    if (generating) return;
    setGenerating(true);

    const toastId = toast.loading('Generating PDF…');

    try {
      // Attempt backend Puppeteer PDF
      const response = await api.get(`/export/pdf/${type}/${record._id}`, {
        responseType: 'blob',
        timeout: 30000,
      });

      const contentType = response.headers['content-type'] || '';

      if (contentType.includes('application/pdf')) {
        // ✅ Puppeteer PDF returned — download directly
        const url = URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = getFilename();
        a.click();
        URL.revokeObjectURL(url);
        toast.success('PDF downloaded!', { id: toastId });
      } else {
        // Backend returned HTML (Puppeteer not available) → use html2pdf fallback
        toast.loading('Using browser renderer…', { id: toastId });
        await frontendFallback();
        toast.success('PDF downloaded!', { id: toastId });
      }
    } catch (err) {
      // Network error or backend unavailable → try html2pdf directly
      try {
        toast.loading('Using browser renderer…', { id: toastId });
        await frontendFallback();
        toast.success('PDF downloaded!', { id: toastId });
      } catch (fallbackErr) {
        console.error('PDF generation failed:', fallbackErr);
        toast.error('PDF generation failed. Please try again.', { id: toastId });
      }
    } finally {
      setGenerating(false);
    }
  }, [record, type, generating, getFilename, frontendFallback]);

  return { downloadPDF, generating };
}
