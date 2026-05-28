const fs = require('fs');
const html = fs.readFileSync('student.html', 'utf8');
const s1 = html.indexOf('id="state1"');
const s2 = html.indexOf('id="state2"');
console.log(html.substring(s1, s2));
