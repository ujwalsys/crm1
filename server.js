// backend/server.js
// Backend API for PDF Parsing using Node.js + Express
// Install: npm install express multer pdf-parse cors

const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const cors = require('cors');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = './uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

/**
 * Parse quotations from extracted PDF text
 */
function parseQuotations(text) {
  const quotes = [];
  
  // Pattern 1: Find quotation/tender headers (without === separators)
  const headerPattern = /(QUOTATION|TENDER)\s*#([A-Z0-9-]+)/gi;
  const matches = [];
  let match;
  
  while ((match = headerPattern.exec(text)) !== null) {
    matches.push({
      type: match[1],
      number: match[2],
      startIndex: match.index
    });
  }
  
  // Extract each quotation block
  for (let i = 0; i < matches.length; i++) {
    const current = matches[i];
    const next = matches[i + 1];
    
    // Get text block for this quotation
    const quoteBlock = next 
      ? text.substring(current.startIndex, next.startIndex)
      : text.substring(current.startIndex);
    
    // Extract fields from the block
    const clientMatch = quoteBlock.match(/Client:\s*(.+?)(?:\n|Contact)/i);
    const projectMatch = quoteBlock.match(/Project:\s*(.+?)(?:\n)/i);
    const validityMatch = quoteBlock.match(/Validity:\s*(.+?)(?:\n)/i);
    const statusMatch = quoteBlock.match(/Status:\s*(.+?)(?:\n)/i);
    const dateMatch = quoteBlock.match(/Date:\s*(.+?)(?:\n)/i);
    
    // Try multiple patterns for total amount
    let totalMatch = quoteBlock.match(/Total Amount:\s*\$?\s*([\d,]+(?:\.\d{2})?)/i);
    if (!totalMatch) {
      totalMatch = quoteBlock.match(/Total:\s*\$?\s*([\d,]+(?:\.\d{2})?)/i);
    }
    
    const paymentMatch = quoteBlock.match(/Payment Terms:\s*(.+?)(?:\n)/i);
    const timelineMatch = quoteBlock.match(/(?:Delivery Timeline|Timeline):\s*(.+?)(?:\n)/i);
    
    // Extract line items
    const lineItems = [];
    const itemPattern = /(\d+)\.\s+(.+?)\s+-\s+\$\s*([\d,]+(?:\.\d{2})?)/g;
    let itemMatch;
    
    while ((itemMatch = itemPattern.exec(quoteBlock)) !== null) {
      lineItems.push({
        description: itemMatch[2].trim(),
        amount: itemMatch[3]
      });
    }
    
    quotes.push({
      id: i,
      quoteNumber: current.number,
      type: current.type.toUpperCase(),
      client: clientMatch ? clientMatch[1].trim() : 'Unknown Client',
      project: projectMatch ? projectMatch[1].trim() : 'N/A',
      date: dateMatch ? dateMatch[1].trim() : new Date().toLocaleDateString(),
      validity: validityMatch ? validityMatch[1].trim() : 'N/A',
      status: statusMatch ? statusMatch[1].trim().toUpperCase() : 'PENDING',
      totalAmount: totalMatch ? totalMatch[1].replace(/,/g, '') : '0',
      paymentTerms: paymentMatch ? paymentMatch[1].trim() : 'N/A',
      timeline: timelineMatch ? timelineMatch[1].trim() : 'N/A',
      lineItems: lineItems
    });
  }
  
  return quotes;
}

/**
 * POST /api/extract-quotes
 * Upload PDF and extract quotations
 */
app.post('/api/extract-quotes', upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded' });
    }

    // Read the PDF file
    const dataBuffer = fs.readFileSync(req.file.path);
    
    // Parse PDF
    const pdfData = await pdfParse(dataBuffer);
    const extractedText = pdfData.text;
    
    // Parse quotations from text
    const quotations = parseQuotations(extractedText);
    
    // Clean up uploaded file
    fs.unlinkSync(req.file.path);
    
    // Return results
    res.json({
      success: true,
      text: extractedText,
      quotations: quotations,
      metadata: {
        pages: pdfData.numpages,
        info: pdfData.info,
        fileSize: req.file.size
      }
    });
    
  } catch (error) {
    console.error('Error processing PDF:', error);
    
    // Clean up file if exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to process PDF',
      message: error.message
    });
  }
});

/**
 * GET /api/health
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'PDF Quote Extractor API'
  });
});

/**
 * Error handling middleware
 */
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: 'File too large',
        message: 'PDF file must be less than 10MB'
      });
    }
  }
  
  res.status(500).json({
    error: 'Internal server error',
    message: err.message
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 PDF Quote Extractor API running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
});

module.exports = app;