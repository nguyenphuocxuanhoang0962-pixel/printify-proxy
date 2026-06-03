const https = require('https');

module.exports = (req, res) => {
    // Cho phép CORS từ mọi nguồn (kể cả Sandbox của Canvas)
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    // Lấy URL mục tiêu cần gửi đến Printify
    let targetUrlStr = req.url.slice(1);
    
    if (targetUrlStr.startsWith('api?url=')) {
        targetUrlStr = decodeURIComponent(targetUrlStr.replace('api?url=', ''));
    }

    if (!targetUrlStr) {
        res.writeHead(400, { 'Content-Type': 'text/plain' });
        res.end("Missing target URL");
        return;
    }

    try {
        const targetUrl = new URL(targetUrlStr);
        
        // Tạo bản sao cấu hình Header
        const headers = { ...req.headers };
        headers.host = targetUrl.host; // Bắt buộc ghi đè Host để Printify không chặn kết nối

        const proxyReq = https.request(targetUrl, {
            method: req.method,
            headers: headers
        }, (proxyRes) => {
            res.writeHead(proxyRes.statusCode, proxyRes.headers);
            proxyRes.pipe(res);
        });

        req.pipe(proxyReq);
    } catch (e) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end("Invalid target URL: " + e.message);
    }
};
