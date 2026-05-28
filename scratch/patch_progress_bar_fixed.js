const fs = require('fs');
let html = fs.readFileSync('student.html', 'utf8');

// Replace the relative wrapper with a fixed wrapper at the top of the viewport
html = html.replace(
    '<div class="w-full flex items-center justify-between gap-4 mb-20">',
    '<div class="fixed top-4 sm:top-8 left-0 right-0 w-full max-w-5xl mx-auto flex items-center justify-between gap-4 px-6 sm:px-12 z-50">'
);

fs.writeFileSync('student.html', html);
console.log("Progress bar is now fixed at the top!");
