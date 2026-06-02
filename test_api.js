const http = require('http');

const data = JSON.stringify({ amount: 1000, receiver: "Rahul Verma" });

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/intent/create',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

const req = http.request(options, res => {
    let body = '';
    res.on('data', d => body += d);
    res.on('end', () => console.log(body));
});

req.on('error', error => console.error(error));
req.write(data);
req.end();
