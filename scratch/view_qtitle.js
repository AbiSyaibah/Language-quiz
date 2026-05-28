const fs = require('fs');
const html = fs.readFileSync('student.html', 'utf8');
const start = html.lastIndexOf('id="questionTitle"');
console.log(html.substring(start - 100, start + 200));
