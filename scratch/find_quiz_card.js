const fs = require('fs');
const html = fs.readFileSync('student.html', 'utf8');
const lines = html.split('\n');
lines.forEach((l, i) => {
    if(l.includes('quiz-card')) console.log(`${i}: ${l}`);
});
