const http = require('http');
const fs = require('fs');
const path = require('path');

const server = http.createServer((req, res) => {
    let filePath = req.url === '/' ? 'index.html' : req.url.slice(1);
    
    // Remove query parameters
    filePath = filePath.split('?')[0];
    
    const ext = path.extname(filePath) || '.html';
    const mimeTypes = {
        '.html': 'text/html',
        '.js': 'text/javascript', 
        '.css': 'text/css',
        '.svg': 'image/svg+xml',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg'
    };
    
    try {
        const data = fs.readFileSync(filePath);
        res.writeHead(200, {'Content-Type': mimeTypes[ext] || 'text/plain'});
        res.end(data);
        console.log(`✅ Served: ${filePath}`);
    } catch (e) {
        res.writeHead(404);
        res.end('404 Not Found');
        console.log(`❌ 404: ${filePath}`);
    }
});

const PORT = 8080;
server.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log('📁 Serving files from:', __dirname);
});
