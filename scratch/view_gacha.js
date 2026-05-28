const fs = require('fs');
const html = fs.readFileSync('student.html', 'utf8');
const start = html.indexOf('id="gachaContainer"');
console.log(html.substring(start, start + 1000));
