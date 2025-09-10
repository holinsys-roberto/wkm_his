# wkhtmltopdf Docker Service

A Docker service that converts HTML to PDF using wkhtmltopdf. This service accepts HTTP requests with base64-encoded HTML content and returns the generated PDF.

## Features

- Converts HTML to PDF using wkhtmltopdf
- Accepts base64-encoded HTML content via HTTP POST
- Configurable PDF options (page size, margins, DPI, etc.)
- Docker containerized for easy deployment
- Health check endpoint
- Automatic cleanup of temporary files

## Quick Start

### Using Docker Compose (Recommended)

1. Clone or download this project
2. Run the service:
   ```bash
   docker-compose up -d
   ```

The service will be available at `http://localhost:3000`

### Using Docker directly

**Option 1: Ubuntu-based (Recommended - more reliable)**
```bash
docker build -f Dockerfile.ubuntu -t wkhtmltopdf-service .
docker run -p 3000:3000 wkhtmltopdf-service
```

**Option 2: Alpine-based (smaller image)**
```bash
docker build -f Dockerfile -t wkhtmltopdf-service .
docker run -p 3000:3000 wkhtmltopdf-service
```

**Note:** If you encounter issues with the Alpine version, use the Ubuntu-based Dockerfile which is more reliable for wkhtmltopdf installation.

## API Usage

### Health Check

```bash
GET http://localhost:3000/health
```

Response:
```json
{
  "status": "OK",
  "service": "wkhtmltopdf-service"
}
```

### PDF Conversion

```bash
POST http://localhost:3000/
Content-Type: application/json
```

Request body:
```json
{
  "contents": "base64-encoded-html-content",
  "options": {
    "dpi": 72,
    "margin-bottom": "0mm",
    "margin-top": "0mm",
    "margin-right": "0mm",
    "margin-left": "0mm",
    "page-size": "A4",
    "orientation": "Portrait"
  }
}
```

### Example with JavaScript/Node.js

```javascript
const axios = require('axios');

// Your HTML template
const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Test Document</title>
</head>
<body>
    <h1>Hello World!</h1>
    <p>This is a test PDF document.</p>
</body>
</html>
`;

// Convert to base64
const base64Content = Buffer.from(htmlContent).toString('base64');

// Request data
const data = {
  "contents": base64Content,
  "options": {
    "dpi": 72,
    "margin-bottom": "0mm",
    "margin-top": "0mm",
    "margin-right": "0mm",
    "margin-left": "0mm",
    "page-size": "A4"
  }
};

// Make request
axios.post('http://localhost:3000/', data, {
  responseType: 'arraybuffer',
  headers: {
    'Content-Type': 'application/json'
  }
})
.then(response => {
  // Save PDF
  const fs = require('fs');
  fs.writeFileSync('output.pdf', response.data);
  console.log('PDF saved as output.pdf');
})
.catch(error => {
  console.error('Error:', error.response?.data || error.message);
});
```

## Available Options

The following options can be included in the `options` object:

| Option | Description | Default | Values |
|--------|-------------|---------|---------|
| `page-size` | Page size | A4 | A4, A3, A2, A1, A0, Letter, Legal, etc. |
| `orientation` | Page orientation | Portrait | Portrait, Landscape |
| `dpi` | Dots per inch | 72 | Any positive number |
| `margin-top` | Top margin | 0mm | Any CSS unit (mm, cm, in, px) |
| `margin-bottom` | Bottom margin | 0mm | Any CSS unit (mm, cm, in, px) |
| `margin-left` | Left margin | 0mm | Any CSS unit (mm, cm, in, px) |
| `margin-right` | Right margin | 0mm | Any CSS unit (mm, cm, in, px) |
| `header` | Header HTML file URL | - | URL to HTML file |
| `footer` | Footer HTML file URL | - | URL to HTML file |

## Error Handling

The service returns appropriate HTTP status codes:

- `200`: PDF generated successfully
- `400`: Bad request (missing contents field)
- `500`: Internal server error (PDF generation failed)

Error response format:
```json
{
  "error": "Error type",
  "message": "Detailed error message"
}
```

## Development

### Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the server:
   ```bash
   npm start
   ```

3. For development with auto-restart:
   ```bash
   npm run dev
   ```

### Requirements

- Node.js 18+
- Docker (for containerized deployment)
- wkhtmltopdf (installed in Docker container)

## Security Notes

- The service accepts base64-encoded HTML content
- Temporary files are automatically cleaned up after each request
- Consider implementing authentication/authorization for production use
- The service runs on all interfaces (0.0.0.0) - configure firewall rules as needed

## License

MIT
