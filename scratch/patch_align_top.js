const fs = require('fs');
let html = fs.readFileSync('student.html', 'utf8');

// Replace state2 justify-center with justify-start pt-32 md:pt-40
html = html.replace(
    'id="state2" class="hidden flex-1 flex-col items-center justify-center p-4 relative z-10 w-full min-h-screen"',
    'id="state2" class="hidden flex-1 flex-col items-center justify-start pt-32 md:pt-48 p-4 relative z-10 w-full min-h-screen"'
);

fs.writeFileSync('student.html', html);
console.log("State2 layout adjusted to justify-start!");
