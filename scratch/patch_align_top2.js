const fs = require('fs');
let html = fs.readFileSync('student.html', 'utf8');

// Reduce the top padding to make it sit higher.
html = html.replace(
    'id="state2" class="hidden flex-1 flex-col items-center justify-start pt-32 md:pt-48 p-4 relative z-10 w-full min-h-screen"',
    'id="state2" class="hidden flex-1 flex-col items-center justify-start pt-20 sm:pt-28 p-4 relative z-10 w-full min-h-screen"'
);

// We should also check if there is any other margin that pushes it down.
// progressText has mb-6.
// questionTitle has mb-12.
html = html.replace('id="questionTitle" class="text-3xl md:text-5xl font-black text-white mb-12 drop-shadow-lg leading-tight"', 'id="questionTitle" class="text-2xl md:text-4xl font-black text-white mb-8 drop-shadow-lg leading-tight"');

fs.writeFileSync('student.html', html);
console.log("State2 layout adjusted to be much higher!");
