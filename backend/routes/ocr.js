const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect } = require('../middleware/auth');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|bmp|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) return cb(null, true);
    cb(new Error('Only image files are allowed'));
  }
});

// POST /api/ocr/upload - Upload image and return URL
router.post('/upload', protect, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    res.json({
      success: true,
      imageUrl,
      filename: req.file.filename,
      message: 'Image uploaded. Use OCR to extract data or manually enter information.'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/ocr/extract - Extract text using Tesseract OCR
router.post('/extract', protect, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });

    let extractedText = '';
    let ocrAvailable = false;

    // Try to use tesseract.js for OCR
    try {
      const Tesseract = require('tesseract.js');
      const result = await Tesseract.recognize(req.file.path, 'eng', {
        logger: () => {}
      });
      extractedText = result.data.text;
      ocrAvailable = true;
    } catch (ocrErr) {
      console.log('OCR not available, returning image URL only');
    }

    const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;

    // Parse extracted text for known patterns
    const parsed = parseExtractedText(extractedText);

    res.json({
      success: true,
      imageUrl,
      extractedText: ocrAvailable ? extractedText : '',
      parsed,
      ocrAvailable,
      message: ocrAvailable
        ? 'Text extracted. Please review and edit before saving.'
        : 'Image uploaded. Please manually fill in the form fields.'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

function parseExtractedText(text) {
  if (!text) return {};
  const parsed = {};

  // Try to extract numbers
  const numberPatterns = text.match(/\b\d+\b/g) || [];
  
  // Extract year (4-digit)
  const yearMatch = text.match(/\b(20\d{2})\b/);
  if (yearMatch) parsed.reportYear = parseInt(yearMatch[1]);

  // Extract establishment/attraction name patterns
  const lines = text.split('\n').filter(l => l.trim().length > 2);
  if (lines.length > 0) {
    // First substantial line is often the name
    const nameLine = lines.find(l => l.trim().length > 5 && !/^\d+$/.test(l.trim()));
    if (nameLine) parsed.name = nameLine.trim();
  }

  // Look for room counts
  const roomMatch = text.match(/(\d+)\s*rooms?/i);
  if (roomMatch) parsed.noOfRooms = parseInt(roomMatch[1]);

  // Look for employee counts
  const empMatch = text.match(/(\d+)\s*employees?/i);
  if (empMatch) parsed.noOfEmployees = parseInt(empMatch[1]);

  // Look for municipality
  const municipalities = ['Tarlac City', 'Capas', 'Bamban', 'Camiling', 'Concepcion', 'Gerona',
    'La Paz', 'Mayantoc', 'Moncada', 'Paniqui', 'Pura', 'Ramos', 'San Clemente',
    'San Jose', 'San Manuel', 'Santa Ignacia', 'Victoria'];
  for (const mun of municipalities) {
    if (text.toLowerCase().includes(mun.toLowerCase())) {
      parsed.municipality = mun;
      break;
    }
  }

  return parsed;
}

module.exports = router;
