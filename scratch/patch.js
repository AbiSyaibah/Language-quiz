const fs = require('fs');
let html = fs.readFileSync('l:/Vibe Code/mbaktan/teacher.html', 'utf8');
html = html.replace("document.getElementById('setupContainer').classList.add('hidden');", "// setupContainer removed");

// Also let's make sure the saveBtn successfully hides the modal and refreshes quizzes!
// We can append fetchQuizzes() to the finally block of the save function
html = html.replace("spinner.classList.add('hidden');", "spinner.classList.add('hidden'); fetchQuizzes();");

fs.writeFileSync('l:/Vibe Code/mbaktan/teacher.html', html);
console.log("Patched successfully");
