const fs = require('fs');
let html = fs.readFileSync('student.html', 'utf8');

// Reduce the top padding even further
html = html.replace(
    'id="state2" class="hidden flex-1 flex-col items-center justify-start pt-20 sm:pt-28 p-4 relative z-10 w-full min-h-screen"',
    'id="state2" class="hidden flex-1 flex-col items-center justify-start pt-12 sm:pt-20 p-4 relative z-10 w-full min-h-screen"'
);

fs.writeFileSync('student.html', html);
console.log("State2 layout adjusted to be very close to top!");
