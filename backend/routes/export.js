const express = require('express');
const router = express.Router();
const path = require('path');
const { protect } = require('../middleware/auth');
const SAE = require('../models/SAE');
const STA = require('../models/STA');
const STE = require('../models/STE');

// Build the full HTML template matching the Word doc layout
function buildPDFTemplate(type, record, baseUrl) {
  const emerald = '#2E6B3E';
  const gold = '#D4A017';
  const lightGray = '#F2F2F2';

  // Resolve image URL
  const imageUrl = record.imageUrl
    ? (record.imageUrl.startsWith('http') ? record.imageUrl : `${baseUrl}${record.imageUrl}`)
    : null;

  // Type-specific field mapping
  let name, attractionCode, attractionId, municipality, address, year, description, typeLabel, category;

  if (type === 'sae') {
    name = record.nameOfEstablishment || '—';
    attractionCode = `SAE-${record.reportYear || 2026}-${String(record._id).slice(-6).toUpperCase()}`;
    attractionId = `AE-${String(record._id).slice(-4).toUpperCase()}`;
    municipality = record.municipality || '—';
    address = record.address || '—';
    year = record.reportYear || '—';
    typeLabel = 'ACCOMMODATION ESTABLISHMENT';
    category = record.typeCode || '—';
    description = record.notes || `${record.typeCode || 'Accommodation'} establishment located in ${record.municipality || 'Tarlac'}. Rooms: ${record.noOfRooms || 0}. Employees: ${record.noOfEmployees || 0}.`;
  } else if (type === 'sta') {
    name = record.taName || '—';
    attractionCode = `STA-${record.reportYear || 2026}-${String(record._id).slice(-6).toUpperCase()}`;
    attractionId = `TA-${String(record._id).slice(-4).toUpperCase()}`;
    municipality = record.cityMun || '—';
    address = `${record.cityMun || ''}, Province of Tarlac`;
    year = record.yearEst ? `Est. ${record.yearEst}` : record.reportYear || '—';
    typeLabel = 'TOURIST ATTRACTION';
    category = (record.typeCode || '').replace(/_/g, ' ') || '—';
    description = record.description || `Tourist attraction located in ${record.cityMun || 'Tarlac'}. Category: ${(record.typeCode || '').replace(/_/g, ' ')}. Development Level: ${record.devtLvl || 'N/A'}.`;
  } else {
    name = record.nameOfEnterprise || '—';
    attractionCode = `STE-${record.reportYear || 2026}-${String(record._id).slice(-6).toUpperCase()}`;
    attractionId = `TE-${String(record._id).slice(-4).toUpperCase()}`;
    municipality = record.cityMun || '—';
    address = record.address || `${record.cityMun || ''}, Province of Tarlac`;
    year = record.reportYear || '—';
    typeLabel = 'TOURISM ENTERPRISE';
    category = record.type || '—';
    description = record.notes || `${record.type || 'Tourism enterprise'} located in ${record.cityMun || 'Tarlac'}. Employees: ${record.totalEmployees || 0}. Seats/Units: ${record.seatsUnit || 0}.`;
  }

  const imageBlock = imageUrl
    ? `<img src="${imageUrl}" alt="Establishment Photo" style="width:100%;height:200px;object-fit:cover;border-radius:4px;" onerror="this.outerHTML='<div style=\\'width:100%;height:200px;background:#f5f5f5;display:flex;align-items:center;justify-content:center;border-radius:4px;color:#999;font-size:13px;border:1px dashed #ccc;\\'>No Image Available</div>'" />`
    : `<div style="width:100%;height:200px;background:#f5f5f5;display:flex;align-items:center;justify-content:center;border-radius:4px;color:#999;font-size:13px;border:1px dashed #ccc;">No Image Available</div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&family=Playfair+Display:wght@700&display=swap');
  * { margin:0; padding:0; box-sizing:border-box; }
  body {
    font-family: 'Outfit', Arial, sans-serif;
    background: white;
    color: #222;
    font-size: 12px;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .page {
    width: 794px;
    min-height: 1123px;
    margin: 0 auto;
    padding: 36px 40px 36px 40px;
    background: white;
  }

  /* ── HEADER ── */
  .header {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 10px;
    padding-bottom: 12px;
    border-bottom: 3px solid ${emerald};
  }
  .header-logo {
    width: 64px; height: 64px;
    background: ${emerald};
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .header-logo svg { fill: white; }
  .header-text { flex: 1; }
  .header-org {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 20px; font-weight: 700;
    color: ${emerald};
    letter-spacing: 0.5px;
    line-height: 1.1;
  }
  .header-org span { color: #222; }
  .header-tagline { font-size: 10px; color: #888; letter-spacing: 2px; text-transform: uppercase; margin-top: 2px; }
  .header-sub { font-size: 11px; font-weight: 600; color: #555; margin-top: 3px; }
  .header-badge {
    background: ${gold};
    color: white;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 1px;
    text-transform: uppercase;
    padding: 4px 12px;
    border-radius: 20px;
    white-space: nowrap;
  }

  /* ── TYPE BANNER ── */
  .type-banner {
    background: ${emerald};
    color: white;
    text-align: center;
    padding: 7px 0;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 2px;
    text-transform: uppercase;
    margin-bottom: 16px;
    border-radius: 4px;
  }

  /* ── MAIN TABLE ── */
  .main-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 0;
    border: 1px solid #e0e0e0;
  }
  .main-table th, .main-table td {
    border: 1px solid #e0e0e0;
    padding: 8px 10px;
    vertical-align: top;
  }

  /* Code row */
  .code-header {
    background: ${emerald};
    color: white;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1px;
    text-transform: uppercase;
    text-align: center;
    padding: 7px 10px;
  }
  .code-value {
    text-align: center;
    font-size: 14px;
    font-weight: 700;
    color: ${emerald};
    padding: 10px;
    background: #F9FFF9;
    letter-spacing: 0.5px;
  }

  /* Image row */
  .img-header {
    background: ${emerald};
    color: white;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1px;
    text-transform: uppercase;
    text-align: center;
    padding: 6px 10px;
  }
  .img-cell {
    text-align: center;
    padding: 12px;
    background: #fafafa;
  }

  /* Info rows */
  .label-cell {
    background: ${lightGray};
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    color: #555;
    width: 22%;
    padding: 8px 10px;
    white-space: nowrap;
  }
  .value-cell {
    font-size: 12px;
    font-weight: 600;
    color: #1a2e1a;
    padding: 8px 10px;
  }
  .value-cell.name-cell {
    font-size: 15px;
    font-weight: 700;
    color: ${emerald};
    letter-spacing: 0.3px;
  }

  /* Description section */
  .desc-header {
    background: ${emerald};
    color: white;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1px;
    text-transform: uppercase;
    padding: 7px 10px;
  }
  .desc-content {
    padding: 12px 14px;
    font-size: 11px;
    line-height: 1.7;
    color: #333;
    min-height: 80px;
    background: white;
  }

  /* Extra info grid */
  .extra-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0;
    border: 1px solid #e0e0e0;
    border-top: none;
  }
  .extra-item {
    padding: 7px 10px;
    border-right: 1px solid #e0e0e0;
    border-bottom: 1px solid #e0e0e0;
  }
  .extra-item:nth-child(even) { border-right: none; }
  .extra-label {
    font-size: 9px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: #888;
    margin-bottom: 2px;
  }
  .extra-value {
    font-size: 11px;
    font-weight: 600;
    color: #333;
  }

  /* Footer */
  .footer {
    margin-top: 18px;
    padding-top: 10px;
    border-top: 2px solid ${emerald};
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
  }
  .footer-left { font-size: 9px; color: #aaa; }
  .footer-left strong { color: #777; font-size: 10px; }
  .footer-stamp {
    border: 2px solid ${gold};
    border-radius: 50%;
    width: 64px; height: 64px;
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    font-size: 7px; font-weight: 700;
    color: ${gold};
    text-align: center;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    line-height: 1.3;
    opacity: 0.7;
  }

  /* Category badge */
  .category-badge {
    display: inline-block;
    background: ${gold}22;
    color: ${gold};
    border: 1px solid ${gold}55;
    font-size: 10px;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 10px;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }

  @media print {
    body { margin: 0; }
    .page { margin: 0; padding: 28px 36px; }
  }
</style>
</head>
<body>
<div class="page">

  <!-- HEADER -->
  <div class="header">
    <div class="header-logo">
      <svg xmlns="http://www.w3.org/2000/svg" width="34" height="34" viewBox="0 0 24 24">
        <path d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z"/>
      </svg>
    </div>
    <div class="header-text">
      <div class="header-org"><span style="color:${gold}">TARLAC</span> TOURISM OFFICE</div>
      <div class="header-tagline">Heart of Wonders &nbsp;·&nbsp; Province of Tarlac, Region III</div>
      <div class="header-sub">Visitor Management System &nbsp;—&nbsp; Official Record</div>
    </div>
    <div class="header-badge">${typeLabel}</div>
  </div>

  <!-- TYPE BANNER -->
  <div class="type-banner">${typeLabel} &nbsp;·&nbsp; OFFICIAL RECORD FORM</div>

  <!-- MAIN TABLE -->
  <table class="main-table">

    <!-- CODE ROW -->
    <tr>
      <td colspan="2" class="code-header">ATTRACTION CODE</td>
      <td class="code-header">ATTRACTION I.D</td>
    </tr>
    <tr>
      <td colspan="2" class="code-value">${attractionCode}</td>
      <td class="code-value">${attractionId}</td>
    </tr>

    <!-- IMAGE ROW -->
    <tr>
      <td colspan="2" class="img-header">Image 1 &nbsp;(Front / Main Photo)</td>
      <td class="img-header">Image 2 &nbsp;(Additional / Side)</td>
    </tr>
    <tr>
      <td colspan="2" class="img-cell" style="width:67%">
        ${imageBlock}
      </td>
      <td class="img-cell">
        <div style="width:100%;height:200px;background:#f5f5f5;display:flex;align-items:center;justify-content:center;border-radius:4px;color:#bbb;font-size:11px;border:1px dashed #ddd;flex-direction:column;gap:6px;">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="#ccc"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>
          No Additional Image
        </div>
      </td>
    </tr>

    <!-- NAME ROW -->
    <tr>
      <td class="label-cell">Name</td>
      <td colspan="2" class="value-cell name-cell">${name}</td>
    </tr>

    <!-- MUNICIPALITY ROW -->
    <tr>
      <td class="label-cell">Municipality</td>
      <td colspan="2" class="value-cell">${municipality}</td>
    </tr>

    <!-- ADDRESS ROW -->
    <tr>
      <td class="label-cell">Address</td>
      <td colspan="2" class="value-cell">${address}</td>
    </tr>

    <!-- YEAR + CATEGORY -->
    <tr>
      <td class="label-cell">Year</td>
      <td class="value-cell">${year}</td>
      <td class="value-cell">
        <span class="category-badge">${category}</span>
      </td>
    </tr>

    <!-- DESCRIPTION HEADER -->
    <tr>
      <td colspan="3" class="desc-header">Description of the ${typeLabel}</td>
    </tr>

    <!-- DESCRIPTION BODY -->
    <tr>
      <td colspan="3" class="desc-content">${description}</td>
    </tr>

  </table>

  <!-- EXTRA DETAILS GRID -->
  <div class="extra-grid">
    ${type === 'sae' ? `
    <div class="extra-item">
      <div class="extra-label">No. of Rooms</div>
      <div class="extra-value">${record.noOfRooms ?? '—'}</div>
    </div>
    <div class="extra-item">
      <div class="extra-label">No. of Employees</div>
      <div class="extra-value">${record.noOfEmployees ?? '—'}</div>
    </div>
    <div class="extra-item">
      <div class="extra-label">Contact</div>
      <div class="extra-value">${record.contactNumber || '—'}</div>
    </div>
    <div class="extra-item">
      <div class="extra-label">Email</div>
      <div class="extra-value">${record.email || '—'}</div>
    </div>
    ` : type === 'sta' ? `
    <div class="extra-item">
      <div class="extra-label">Development Level</div>
      <div class="extra-value">${record.devtLvl || '—'}</div>
    </div>
    <div class="extra-item">
      <div class="extra-label">No. of Employees</div>
      <div class="extra-value">${record.noOfEmployees ?? '—'}</div>
    </div>
    <div class="extra-item">
      <div class="extra-label">Management</div>
      <div class="extra-value">${record.mgt || '—'}</div>
    </div>
    <div class="extra-item">
      <div class="extra-label">Online Connectivity</div>
      <div class="extra-value">${record.onlineConnectivity || '—'}</div>
    </div>
    <div class="extra-item">
      <div class="extra-label">Entry Fee</div>
      <div class="extra-value">${record.entryFee ? '₱' + record.entryFee : '—'}</div>
    </div>
    <div class="extra-item">
      <div class="extra-label">Visitors Per Year</div>
      <div class="extra-value">${record.visitorsPerYear ? record.visitorsPerYear.toLocaleString() : '—'}</div>
    </div>
    ` : `
    <div class="extra-item">
      <div class="extra-label">Seats / Units</div>
      <div class="extra-value">${record.seatsUnit ?? '—'}</div>
    </div>
    <div class="extra-item">
      <div class="extra-label">Total Employees</div>
      <div class="extra-value">${record.totalEmployees ?? '—'}</div>
    </div>
    <div class="extra-item">
      <div class="extra-label">Contact</div>
      <div class="extra-value">${record.contactNumber || '—'}</div>
    </div>
    <div class="extra-item">
      <div class="extra-label">Sub-type</div>
      <div class="extra-value">${record.subType || '—'}</div>
    </div>
    `}
    <div class="extra-item">
      <div class="extra-label">Province</div>
      <div class="extra-value">Tarlac</div>
    </div>
    <div class="extra-item">
      <div class="extra-label">Report Year</div>
      <div class="extra-value">${record.reportYear || '—'}</div>
    </div>
  </div>

  <!-- FOOTER -->
  <div class="footer">
    <div class="footer-left">
      <strong>Tarlac Tourism Office</strong><br/>
      Province of Tarlac, Region III, Philippines<br/>
      Generated: ${new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })}<br/>
      Record ID: ${String(record._id)}
    </div>
    <div style="text-align:center">
      <div style="font-size:9px;color:#aaa;margin-bottom:4px;">Submitted by</div>
      <div style="font-size:11px;font-weight:600;color:#555;">${record.submittedBy?.name || 'Staff User'}</div>
      <div style="font-size:9px;color:#aaa;">${record.submittedBy?.email || ''}</div>
    </div>
    <div class="footer-stamp">
      OFFICIAL<br/>TARLAC<br/>TOURISM<br/>RECORD
    </div>
  </div>

</div>
</body>
</html>`;
}

// GET /api/export/pdf/:type/:id
// type = sae | sta | ste
router.get('/pdf/:type/:id', protect, async (req, res) => {
  const { type, id } = req.params;

  try {
    // Fetch record
    let record;
    if (type === 'sae') record = await SAE.findById(id).populate('submittedBy', 'name email');
    else if (type === 'sta') record = await STA.findById(id).populate('submittedBy', 'name email');
    else if (type === 'ste') record = await STE.findById(id).populate('submittedBy', 'name email');
    else return res.status(400).json({ success: false, message: 'Invalid type. Use sae, sta, or ste.' });

    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });

    // Build the base URL for image resolution
    const baseUrl = `${req.protocol}://${req.get('host')}`;

    // Try Puppeteer for high-quality PDF
    let puppeteerAvailable = false;
    try {
      const puppeteer = require('puppeteer');
      puppeteerAvailable = true;

      const html = buildPDFTemplate(type, record, baseUrl);
      const browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
      });
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0', timeout: 15000 });

      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '0', right: '0', bottom: '0', left: '0' }
      });
      await browser.close();

      // Filename
      const recordName = (record.nameOfEstablishment || record.taName || record.nameOfEnterprise || 'record')
        .replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_').slice(0, 40);
      const filename = `${recordName}_${type.toUpperCase()}-${String(record._id).slice(-6).toUpperCase()}.pdf`;

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', pdfBuffer.length);
      return res.send(pdfBuffer);

    } catch (puppeteerErr) {
      if (puppeteerAvailable) console.error('Puppeteer error:', puppeteerErr.message);
    }

    // Fallback: return HTML template for frontend rendering
    const html = buildPDFTemplate(type, record, baseUrl);
    res.setHeader('Content-Type', 'text/html');
    return res.send(html);

  } catch (err) {
    console.error('Export error:', err);
    res.status(500).json({ success: false, message: 'Failed to generate PDF: ' + err.message });
  }
});

// GET /api/export/html/:type/:id  — returns raw HTML (for frontend html2pdf)
router.get('/html/:type/:id', protect, async (req, res) => {
  const { type, id } = req.params;
  try {
    let record;
    if (type === 'sae') record = await SAE.findById(id).populate('submittedBy', 'name email');
    else if (type === 'sta') record = await STA.findById(id).populate('submittedBy', 'name email');
    else if (type === 'ste') record = await STE.findById(id).populate('submittedBy', 'name email');
    else return res.status(400).json({ success: false, message: 'Invalid type' });

    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const html = buildPDFTemplate(type, record, baseUrl);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

// ─────────────────────────────────────────────
// Visitor PDF template
// ─────────────────────────────────────────────
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function buildVisitorPDF(record, baseUrl) {
  const emerald = '#2E6B3E';
  const gold = '#D4A017';
  const visitDate = record.visitDate ? new Date(record.visitDate).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' }) : '—';
  const stars = '★'.repeat(record.rating || 0) + '☆'.repeat(5 - (record.rating || 0));

  return `<!DOCTYPE html><html><head><meta charset="UTF-8"/>
<style>
  *{margin:0;padding:0;box-sizing:border-box;}
  body{font-family:Arial,sans-serif;font-size:12px;background:white;-webkit-print-color-adjust:exact;print-color-adjust:exact;}
  .page{width:794px;min-height:1123px;margin:0 auto;padding:36px 40px;}
  .header{display:flex;align-items:center;gap:16px;padding-bottom:12px;border-bottom:3px solid ${emerald};margin-bottom:12px;}
  .logo{width:58px;height:58px;background:${emerald};border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;font-size:22px;font-weight:700;flex-shrink:0;}
  .org{font-size:19px;font-weight:700;color:${emerald};}
  .org span{color:${gold};}
  .tagline{font-size:9px;color:#888;letter-spacing:2px;text-transform:uppercase;margin-top:2px;}
  .badge{background:${gold};color:white;font-size:9px;font-weight:700;padding:4px 12px;border-radius:20px;letter-spacing:1px;text-transform:uppercase;}
  .banner{background:${emerald};color:white;text-align:center;padding:7px;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;border-radius:4px;margin-bottom:16px;}
  table{width:100%;border-collapse:collapse;border:1px solid #e0e0e0;}
  .th{background:${emerald};color:white;font-size:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase;text-align:center;padding:7px 10px;}
  .id-val{text-align:center;font-size:14px;font-weight:700;color:${emerald};padding:10px;background:#F9FFF9;font-family:monospace;}
  .lbl{background:#F2F2F2;font-size:10px;font-weight:700;letter-spacing:0.5px;text-transform:uppercase;color:#555;width:25%;padding:8px 10px;border:1px solid #e0e0e0;}
  .val{font-size:12px;font-weight:600;color:#1a2e1a;padding:8px 10px;border:1px solid #e0e0e0;}
  .val.big{font-size:15px;font-weight:700;color:${emerald};}
  .sec-hdr{background:${emerald};color:white;font-size:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase;padding:7px 10px;border:1px solid ${emerald};}
  .sec-body{padding:12px 14px;font-size:11px;line-height:1.7;color:#333;border:1px solid #e0e0e0;border-top:none;}
  .grid2{display:grid;grid-template-columns:1fr 1fr;border:1px solid #e0e0e0;border-top:none;}
  .gi{padding:8px 10px;border-right:1px solid #e0e0e0;border-bottom:1px solid #e0e0e0;}
  .gi:nth-child(even){border-right:none;}
  .gi-lbl{font-size:9px;font-weight:700;text-transform:uppercase;color:#888;margin-bottom:2px;}
  .gi-val{font-size:11px;font-weight:600;color:#333;}
  .stars{color:${gold};font-size:16px;letter-spacing:2px;}
  .footer{margin-top:18px;padding-top:10px;border-top:2px solid ${emerald};display:flex;justify-content:space-between;align-items:flex-end;}
  .stamp{border:2px solid ${gold};border-radius:50%;width:60px;height:60px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:7px;font-weight:700;color:${gold};text-align:center;text-transform:uppercase;line-height:1.3;opacity:0.7;}
  .res-badge{display:inline-block;padding:2px 8px;border-radius:10px;font-size:10px;font-weight:700;}
  .res-local{background:#d1fae5;color:#065f46;}
  .res-foreign{background:#fef3c7;color:#92400e;}
</style></head>
<body><div class="page">
  <div class="header">
    <div class="logo">T</div>
    <div style="flex:1">
      <div class="org"><span>TARLAC</span> TOURISM OFFICE</div>
      <div class="tagline">Heart of Wonders &nbsp;·&nbsp; Province of Tarlac, Region III</div>
      <div style="font-size:11px;font-weight:600;color:#555;margin-top:3px;">Visitor Management System — Official Visitor Record</div>
    </div>
    <div class="badge">VISITOR RECORD</div>
  </div>

  <div class="banner">VISITOR MANAGEMENT SYSTEM &nbsp;·&nbsp; OFFICIAL RECORD</div>

  <table>
    <tr><td colspan="2" class="th">VISITOR CODE</td><td class="th">VISIT I.D.</td></tr>
    <tr>
      <td colspan="2" class="id-val">VIS-${record.reportYear || 2026}-${String(record._id).slice(-6).toUpperCase()}</td>
      <td class="id-val">V-${String(record._id).slice(-4).toUpperCase()}</td>
    </tr>
    <tr><td class="lbl">Full Name</td><td colspan="2" class="val big">${record.firstName || ''} ${record.lastName || ''}</td></tr>
    <tr><td class="lbl">Gender</td><td class="val">${record.gender || '—'}</td><td class="val">Age: <strong>${record.age || '—'}</strong></td></tr>
    <tr><td class="lbl">Residence</td>
      <td colspan="2" class="val">
        <span class="res-badge ${record.residenceType === 'Foreign' ? 'res-foreign' : 'res-local'}">${record.residenceType || '—'}</span>
        &nbsp; ${record.province || record.country || ''}
      </td>
    </tr>
    <tr><td class="lbl">Tourist Spot</td><td colspan="2" class="val big">${record.touristSpot || '—'}</td></tr>
    <tr><td class="lbl">Municipality</td><td class="val">${record.municipality || '—'}</td><td class="val">Province of Tarlac</td></tr>
    <tr><td class="lbl">Visit Date</td><td class="val">${visitDate}</td><td class="val">Group Size: <strong>${record.groupSize || 1}</strong></td></tr>
    <tr><td class="lbl">Purpose</td><td class="val">${record.purpose || '—'}</td><td class="val">Transport: ${record.transportation || '—'}</td></tr>
    <tr><td colspan="3" class="sec-hdr">Visitor Feedback &amp; Satisfaction</td></tr>
    <tr><td colspan="3" style="padding:10px 14px;border:1px solid #e0e0e0;border-top:none;">
      <div style="margin-bottom:6px"><span class="stars">${stars}</span> <span style="font-size:11px;color:#888;margin-left:6px">${record.rating ? record.rating + ' / 5' : 'No rating'}</span></div>
      <div style="font-size:11px;line-height:1.6;color:#333">${record.feedback || 'No feedback provided.'}</div>
    </td></tr>
  </table>

  <div class="grid2">
    <div class="gi"><div class="gi-lbl">Nationality</div><div class="gi-val">${record.nationality || 'Filipino'}</div></div>
    <div class="gi"><div class="gi-lbl">Stay Duration</div><div class="gi-val">${record.stayDuration || '—'}</div></div>
    <div class="gi"><div class="gi-lbl">Est. Spend</div><div class="gi-val">${record.estimatedSpend ? '₱' + Number(record.estimatedSpend).toLocaleString() : '—'}</div></div>
    <div class="gi"><div class="gi-lbl">Report Month</div><div class="gi-val">${MONTHS[(record.reportMonth || 1) - 1]} ${record.reportYear || ''}</div></div>
    <div class="gi"><div class="gi-lbl">Submitted By</div><div class="gi-val">${record.submittedBy?.name || '—'}</div></div>
    <div class="gi"><div class="gi-lbl">Record Status</div><div class="gi-val">${record.status || 'submitted'}</div></div>
  </div>
  ${record.notes ? `<div style="padding:10px 14px;border:1px solid #e0e0e0;border-top:none;font-size:11px;color:#555"><strong>Notes:</strong> ${record.notes}</div>` : ''}

  <div class="footer">
    <div style="font-size:9px;color:#aaa;line-height:1.6">
      <strong style="color:#777;font-size:10px">Tarlac Tourism Office</strong><br/>
      Province of Tarlac, Region III, Philippines<br/>
      Generated: ${new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })}<br/>
      Record ID: ${String(record._id)}
    </div>
    <div style="text-align:center">
      <div style="font-size:9px;color:#aaa;margin-bottom:3px">Submitted by</div>
      <div style="font-size:11px;font-weight:600;color:#555">${record.submittedBy?.name || 'Staff User'}</div>
      <div style="font-size:9px;color:#aaa">${record.submittedBy?.email || ''}</div>
    </div>
    <div class="stamp">OFFICIAL<br/>TARLAC<br/>TOURISM<br/>RECORD</div>
  </div>
</div></body></html>`;
}

// GET /api/export/pdf/visitor/:id
router.get('/pdf/visitor/:id', protect, async (req, res) => {
  try {
    const Visitor = require('../models/Visitor');
    const record = await Visitor.findById(req.params.id).populate('submittedBy', 'name email');
    if (!record) return res.status(404).json({ success: false, message: 'Visitor record not found' });

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const html = buildVisitorPDF(record, baseUrl);

    let puppeteerAvailable = false;
    try {
      const puppeteer = require('puppeteer');
      puppeteerAvailable = true;
      const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'] });
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0', timeout: 15000 });
      const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true, margin: { top: '0', right: '0', bottom: '0', left: '0' } });
      await browser.close();
      const name = `${record.firstName}_${record.lastName}_VIS-${String(record._id).slice(-6).toUpperCase()}.pdf`.replace(/\s+/g, '_');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${name}"`);
      return res.send(pdfBuffer);
    } catch (e) { if (puppeteerAvailable) console.error('Puppeteer:', e.message); }

    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/export/html/visitor/:id
router.get('/html/visitor/:id', protect, async (req, res) => {
  try {
    const Visitor = require('../models/Visitor');
    const record = await Visitor.findById(req.params.id).populate('submittedBy', 'name email');
    if (!record) return res.status(404).json({ success: false, message: 'Visitor record not found' });
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(buildVisitorPDF(record, baseUrl));
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
