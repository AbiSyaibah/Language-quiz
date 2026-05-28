const fs = require('fs');
let html = fs.readFileSync('student.html', 'utf8');

// Replace the mb-4 margin on the progress bar wrapper with mb-20 to push it significantly higher from the question title
html = html.replace(
    '<div class="w-full flex items-center justify-between gap-4 mb-4">',
    '<div class="w-full flex items-center justify-between gap-4 mb-20">'
);

fs.writeFileSync('student.html', html);
console.log("Progress bar moved up!");
