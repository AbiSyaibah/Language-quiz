const fs = require('fs');

let html = fs.readFileSync('l:/Vibe Code/mbaktan/teacher.html', 'utf8');

const fetchLogic = `
        async function fetchQuizzes() {
            if (!currentTeacher) return;
            try {
                const { data, error } = await supabaseClient
                    .from('quizzes')
                    .select('id, title, created_at, questions')
                    .eq('created_by', currentTeacher.id)
                    .order('created_at', { ascending: true });
                
                if (error) throw error;
                renderQuizzes(data || []);
            } catch (err) {
                console.error("Failed to fetch quizzes:", err);
            }
        }

        function renderQuizzes(quizzes) {
            const container = document.getElementById('quizListContainer');
            const addBtn = document.getElementById('addQuizBtn');
            const template = document.getElementById('quizCardTemplate');
            
            // Clear existing checkpoints except the addBtn
            container.innerHTML = '';
            
            quizzes.forEach((quiz, index) => {
                const clone = template.content.cloneNode(true);
                const wrapper = clone.querySelector('div');
                wrapper.dataset.id = quiz.id;
                
                // Hide connecting line for the first item
                if (index === 0) {
                    const line = clone.querySelector('.absolute.-left-12');
                    if (line) line.style.display = 'none';
                }
                
                const titleEl = clone.querySelector('.quiz-title');
                if(titleEl) titleEl.textContent = quiz.title;
                
                // Attach data-id to buttons
                clone.querySelector('.edit-quiz').dataset.id = quiz.id;
                clone.querySelector('.view-results').dataset.id = quiz.id;
                clone.querySelector('.delete-quiz').dataset.id = quiz.id;
                
                // Hover effect logic
                const trigger = clone.querySelector('.dropdown-trigger');
                const menu = clone.querySelector('.absolute.top-20');
                if (trigger && menu) {
                    trigger.addEventListener('click', (e) => {
                        // Toggle menu visibility on click for mobile
                        menu.classList.toggle('opacity-100');
                        menu.classList.toggle('visible');
                        menu.classList.toggle('opacity-0');
                        menu.classList.toggle('invisible');
                    });
                }

                // Edit Button
                clone.querySelector('.edit-quiz').addEventListener('click', (e) => {
                    const id = e.target.dataset.id;
                    alert("Fitur Edit Kuis akan segera hadir untuk ID: " + id);
                    // Implement edit logic here
                });

                // Delete Button
                clone.querySelector('.delete-quiz').addEventListener('click', async (e) => {
                    if(!confirm("Yakin ingin menghapus kuis ini?")) return;
                    const id = e.target.dataset.id;
                    const { error } = await supabaseClient.from('quizzes').delete().eq('id', id);
                    if (!error) {
                        fetchQuizzes();
                    } else {
                        alert("Gagal menghapus kuis: " + error.message);
                    }
                });
                
                // View Results
                clone.querySelector('.view-results').addEventListener('click', (e) => {
                    const id = e.target.dataset.id;
                    document.getElementById('quizIdInput').value = id;
                    document.getElementById('quizIdInput').scrollIntoView({behavior: 'smooth'});
                    document.getElementById('quizIdInput').focus();
                });

                container.appendChild(clone);
            });
            
            if (addBtn) {
                // If there are no quizzes, hide the connector line on the addBtn
                const addBtnLine = document.getElementById('addQuizLine');
                if(addBtnLine) {
                    if(quizzes.length === 0) {
                        addBtnLine.style.display = 'none';
                    } else {
                        addBtnLine.style.display = 'block';
                    }
                }
                container.appendChild(addBtn);
            }
        }
`;

// Insert the logic after window.addEventListener('DOMContentLoaded'
if (!html.includes('async function fetchQuizzes()')) {
    const insertPos = html.indexOf('window.addEventListener(\'DOMContentLoaded\', async () => {');
    if (insertPos !== -1) {
        html = html.substring(0, insertPos) + fetchLogic + '\n        ' + html.substring(insertPos);
    }
}

// Call fetchQuizzes inside DOMContentLoaded when session exists
if (!html.includes('fetchQuizzes();')) {
    html = html.replace("document.getElementById('dashboardSection').classList.add('flex');", "document.getElementById('dashboardSection').classList.add('flex');\n                fetchQuizzes();");
}

fs.writeFileSync('l:/Vibe Code/mbaktan/teacher.html', html);
console.log("Quiz fetching logic appended successfully!");
