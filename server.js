const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'wkhtmltopdf-service' });
});

// Main PDF conversion endpoint
app.post('/', async (req, res) => {
  try {
    const { contents, options = {} } = req.body;

    if (!contents) {
      return res.status(400).json({ 
        error: 'Missing required field: contents' 
      });
    }

    // Generate unique filenames using crypto
    const tempId = crypto.randomUUID();
    const htmlFile = path.join('/tmp', `${tempId}.html`);
    const pdfFile = path.join('/tmp', `${tempId}.pdf`);

    try {
      // Decode base64 HTML content
      const htmlContent = Buffer.from(contents, 'base64').toString('utf-8');
      
      // Write HTML to temporary file
      fs.writeFileSync(htmlFile, htmlContent);

      // Build wkhtmltopdf command with options
      const wkhtmltopdfOptions = [
        '--page-size', options['page-size'] || 'A4',
        '--dpi', options.dpi || '72',
        '--margin-bottom', options['margin-bottom'] || '0mm',
        '--margin-top', options['margin-top'] || '0mm',
        '--margin-right', options['margin-right'] || '0mm',
        '--margin-left', options['margin-left'] || '0mm',
        '--disable-smart-shrinking',
        '--print-media-type',
        '--no-outline',
        '--encoding', 'UTF-8'
      ];

      // Add additional options if provided
      if (options.orientation) {
        wkhtmltopdfOptions.push('--orientation', options.orientation);
      }
      if (options.header) {
        wkhtmltopdfOptions.push('--header-html', options.header);
      }
      if (options.footer) {
        wkhtmltopdfOptions.push('--footer-html', options.footer);
      }

      const command = `wkhtmltopdf ${wkhtmltopdfOptions.join(' ')} "${htmlFile}" "${pdfFile}"`;

      // Execute wkhtmltopdf command
      await new Promise((resolve, reject) => {
        exec(command, (error, stdout, stderr) => {
          if (error) {
            console.error('wkhtmltopdf error:', error);
            reject(new Error(`PDF generation failed: ${error.message}`));
            return;
          }
          if (stderr && !stderr.includes('Warning')) {
            console.warn('wkhtmltopdf stderr:', stderr);
          }
          resolve();
        });
      });

      // Check if PDF was created
      if (!fs.existsSync(pdfFile)) {
        throw new Error('PDF file was not created');
      }

      // Read the generated PDF
      const pdfBuffer = fs.readFileSync(pdfFile);

      // Set response headers
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename="document.pdf"');
      res.setHeader('Content-Length', pdfBuffer.length);

      // Send PDF as response
      res.send(pdfBuffer);

    } finally {
      // Clean up temporary files
      try {
        if (fs.existsSync(htmlFile)) {
          fs.unlinkSync(htmlFile);
        }
        if (fs.existsSync(pdfFile)) {
          fs.unlinkSync(pdfFile);
        }
      } catch (cleanupError) {
        console.warn('Error cleaning up temporary files:', cleanupError);
      }
    }

  } catch (error) {
    console.error('PDF conversion error:', error);
    res.status(500).json({ 
      error: 'PDF conversion failed', 
      message: error.message 
    });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ 
    error: 'Internal server error',
    message: error.message 
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Not found',
    message: 'Endpoint not found' 
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`wkhtmltopdf service running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`PDF conversion: POST http://localhost:${PORT}/`);
});
