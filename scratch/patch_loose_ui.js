const fs = require('fs');
let html = fs.readFileSync('student.html', 'utf8');

// State 1 (Even though bypassed, we fix the class)
html = html.replace('class="quiz-card p-8 w-full max-w-md text-center relative z-10 transition-colors duration-300"', 'class="p-8 w-full max-w-4xl text-center relative z-10"');

// State 2 (Active quiz - the most important part)
html = html.replace('class="quiz-card w-full max-w-md mx-auto p-6 sm:p-8 relative"', 'class="w-full max-w-5xl mx-auto p-6 sm:p-12 relative"');

// State 3 (End of quiz screen)
html = html.replace('class="quiz-card w-full max-w-md text-center p-8 relative z-10"', 'class="w-full max-w-4xl text-center p-8 relative z-10 mx-auto"');

// Increase question title font size a bit since we have more space
html = html.replace('id="questionTitle" class="text-2xl md:text-3xl font-extrabold text-white mb-8 drop-shadow-md"', 'id="questionTitle" class="text-3xl md:text-5xl font-black text-white mb-12 drop-shadow-lg leading-tight"');

// Make the options grid gap bigger for the wide layout
html = html.replace('id="optionsContainer" class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 w-full"', 'id="optionsContainer" class="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full"');

fs.writeFileSync('student.html', html);
console.log("Loose UI patch applied!");
