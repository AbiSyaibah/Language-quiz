const fs = require('fs');

let html = fs.readFileSync('l:/Vibe Code/mbaktan/teacher.html', 'utf8');

// 1. Update HTML structure of classSelectionContainer to match the checkpoint map style
const oldClassSelectionHtml = html.substring(
    html.indexOf('<div id="classSelectionContainer"'),
    html.indexOf('<!-- QUIZ MAP VIEW -->')
);

const newClassSelectionHtml = `
                <!-- CLASS SELECTION VIEW -->
                <div id="classSelectionContainer" class="w-full flex-1 flex flex-col pt-4 pb-20 items-center transition-all duration-500 transform origin-center">
                    <h3 class="text-xl font-bold text-white mb-6 text-center">Pilih Kelas untuk Dikelola</h3>
                    <div id="classLoadingIndicator" class="text-blue-400 animate-pulse font-bold">Memuat kelas...</div>
                    
                    <div id="classListContainer" class="flex flex-wrap gap-x-12 gap-y-16 items-center justify-center relative w-full z-10 hidden mt-10">
                        <!-- Dynamic class checkpoints will be inserted here -->

                        <!-- ADD CLASS BUTTON (Checkpoint Style) -->
                        <div id="addClassCheckpointBtn" class="flex flex-col items-center group cursor-pointer relative order-last" onclick="document.getElementById('newClassInput').focus()">
                            <div class="absolute -left-12 top-8 w-12 h-1 bg-green-500/30 -z-10 hidden md:block" id="addClassLine"></div>
                            <div class="w-16 h-16 rounded-full bg-green-900 border-4 border-green-500 flex items-center justify-center shadow-[0_0_20px_rgba(34,197,94,0.6)] group-hover:scale-110 group-hover:border-white transition-all">
                                <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 4v16m8-8H4"/></svg>
                            </div>
                            <span class="mt-3 font-bold text-sm text-green-300 group-hover:text-white transition-colors text-center w-24">Tambah Kelas di Bawah</span>
                        </div>
                    </div>
                </div>

`;

html = html.replace(oldClassSelectionHtml, newClassSelectionHtml);

// 2. Replace fetchQuizzes(); on load with fetchClasses();
// Be careful not to replace function definition
html = html.replace("document.getElementById('dashboardSection').classList.add('flex');\r\n                fetchQuizzes();", "document.getElementById('dashboardSection').classList.add('flex');\r\n                fetchClasses();");
html = html.replace("document.getElementById('dashboardSection').classList.add('flex');\n                fetchQuizzes();", "document.getElementById('dashboardSection').classList.add('flex');\n                fetchClasses();");

const jsLogic = `
        let selectedClassId = null;
        let selectedClassName = "";

        async function fetchClasses() {
            if (!currentTeacher) return;
            document.getElementById('classLoadingIndicator').classList.remove('hidden');
            document.getElementById('classListContainer').classList.add('hidden');
            
            try {
                const { data, error } = await supabaseClient
                    .from('classes')
                    .select('id, name')
                    .order('name', { ascending: true });
                
                if (error) throw error;
                renderClassCheckpoints(data || []);
            } catch (err) {
                console.error("Failed to fetch classes:", err);
            }
        }

        function renderClassCheckpoints(classes) {
            document.getElementById('classLoadingIndicator').classList.add('hidden');
            const container = document.getElementById('classListContainer');
            const addBtn = document.getElementById('addClassCheckpointBtn');
            const templateHTML = \`
                    <div class="flex flex-col items-center relative group class-checkpoint cursor-pointer">
                        <div class="absolute -left-12 top-8 w-12 h-1 bg-purple-500/30 -z-10 hidden md:block connecting-line"></div>
                        <div class="w-16 h-16 rounded-full bg-purple-900 border-4 border-purple-500 flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.5)] group-hover:scale-110 group-hover:border-white transition-all">
                            <span class="text-2xl">🏫</span>
                        </div>
                        <span class="mt-3 font-bold text-sm text-gray-300 text-center max-w-[120px] truncate class-title"></span>
                    </div>
            \`;
            
            container.innerHTML = '';
            
            classes.forEach((cls, index) => {
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = templateHTML.trim();
                const clone = tempDiv.firstChild;
                
                if (index === 0) {
                    const line = clone.querySelector('.connecting-line');
                    if (line) line.style.display = 'none';
                }
                
                const titleEl = clone.querySelector('.class-title');
                titleEl.textContent = cls.name;
                
                clone.addEventListener('click', () => {
                    zoomIntoClass(cls.id, cls.name);
                });

                container.appendChild(clone);
            });
            
            if (addBtn) {
                const addBtnLine = document.getElementById('addClassLine');
                if(addBtnLine) {
                    if(classes.length === 0) addBtnLine.style.display = 'none';
                    else addBtnLine.style.display = 'block';
                }
                container.appendChild(addBtn);
            }
            container.classList.remove('hidden');
            container.classList.add('flex');
        }

        function zoomIntoClass(classId, className) {
            selectedClassId = classId;
            selectedClassName = className;
            
            const classContainer = document.getElementById('classSelectionContainer');
            const quizContainer = document.getElementById('quizMapContainer');
            
            // Animate out class map
            classContainer.style.transform = 'scale(1.5)';
            classContainer.style.opacity = '0';
            
            setTimeout(() => {
                classContainer.classList.add('hidden');
                classContainer.style.transform = 'scale(1)';
                classContainer.style.opacity = '1';
                
                document.getElementById('currentClassTitle').innerText = "Kuis untuk Kelas: " + className;
                quizContainer.classList.remove('hidden');
                
                // Animate in quiz map
                setTimeout(() => {
                    quizContainer.classList.remove('scale-150', 'opacity-0');
                    quizContainer.classList.add('scale-100', 'opacity-100');
                    fetchQuizzes(classId);
                }, 50);
                
            }, 400); // match duration
        }

        document.addEventListener('DOMContentLoaded', () => {
            const backBtn = document.getElementById('backToClassesBtn');
            if(backBtn) {
                backBtn.addEventListener('click', () => {
                    const classContainer = document.getElementById('classSelectionContainer');
                    const quizContainer = document.getElementById('quizMapContainer');
                    
                    // Animate out quiz map
                    quizContainer.classList.remove('scale-100', 'opacity-100');
                    quizContainer.classList.add('scale-150', 'opacity-0');
                    
                    setTimeout(() => {
                        quizContainer.classList.add('hidden');
                        classContainer.classList.remove('hidden');
                        classContainer.style.transform = 'scale(0.5)';
                        classContainer.style.opacity = '0';
                        
                        setTimeout(() => {
                            classContainer.style.transform = 'scale(1)';
                            classContainer.style.opacity = '1';
                            fetchClasses();
                        }, 50);
                    }, 400);
                });
            }
        });

`;

html = html.replace('async function fetchQuizzes() {', jsLogic + '\n\n        async function fetchQuizzes(classId) {');

// Inside fetchQuizzes we need to replace the db call
const oldFetchDB = "const { data, error } = await supabaseClient\r\n                    .from('quizzes')\r\n                    .select('id, title, created_at, questions')\r\n                    .order('created_at', { ascending: true });";
const newFetchDB = "const { data, error } = await supabaseClient\r\n                    .from('quizzes')\r\n                    .select('id, title, created_at, questions')\r\n                    .eq('class_id', classId)\r\n                    .order('created_at', { ascending: true });";

if(html.includes(oldFetchDB)) {
    html = html.replace(oldFetchDB, newFetchDB);
} else {
    const oldFetchDB2 = "const { data, error } = await supabaseClient\n                    .from('quizzes')\n                    .select('id, title, created_at, questions')\n                    .order('created_at', { ascending: true });";
    const newFetchDB2 = "const { data, error } = await supabaseClient\n                    .from('quizzes')\n                    .select('id, title, created_at, questions')\n                    .eq('class_id', classId)\n                    .order('created_at', { ascending: true });";
    html = html.replace(oldFetchDB2, newFetchDB2);
}

// Ensure the spinner logic uses selectedClassId
html = html.replace(/fetchQuizzes\(\);/g, "if(typeof fetchQuizzes === 'function') fetchQuizzes(selectedClassId);");
// Re-fix the initial fetchClasses call since it matched the regex above
html = html.replace("if(typeof fetchQuizzes === 'function') fetchQuizzes(selectedClassId);", "fetchClasses();");
html = html.replace("if(typeof fetchQuizzes === 'function') fetchQuizzes(selectedClassId);", "fetchClasses();");

html = html.replace(
    "status.innerText = `Kelas '${className}' berhasil ditambahkan!`;\r\n                document.getElementById('newClassInput').value = '';",
    "status.innerText = `Kelas '${className}' berhasil ditambahkan!`;\r\n                document.getElementById('newClassInput').value = '';\r\n                fetchClasses();"
);
html = html.replace(
    "status.innerText = `Kelas '${className}' berhasil ditambahkan!`;\n                document.getElementById('newClassInput').value = '';",
    "status.innerText = `Kelas '${className}' berhasil ditambahkan!`;\n                document.getElementById('newClassInput').value = '';\n                fetchClasses();"
);

// Update saving quiz to insert class_id
html = html.replace(
    "gacha_config: gachaConfig,\r\n                        created_by: currentTeacher ? currentTeacher.id : null",
    "gacha_config: gachaConfig,\r\n                        created_by: currentTeacher ? currentTeacher.id : null,\r\n                        class_id: selectedClassId"
);
html = html.replace(
    "gacha_config: gachaConfig,\n                        created_by: currentTeacher ? currentTeacher.id : null",
    "gacha_config: gachaConfig,\n                        created_by: currentTeacher ? currentTeacher.id : null,\n                        class_id: selectedClassId"
);

// Ensure the nav menu resets to class view
html = html.replace(
    "sectionQuizzes.classList.remove('hidden');",
    "sectionQuizzes.classList.remove('hidden'); document.getElementById('quizMapContainer').classList.add('hidden', 'scale-150', 'opacity-0'); document.getElementById('classSelectionContainer').classList.remove('hidden'); document.getElementById('classSelectionContainer').style.transform = 'scale(1)'; document.getElementById('classSelectionContainer').style.opacity = '1'; fetchClasses();"
);

fs.writeFileSync('l:/Vibe Code/mbaktan/scratch/implement_zoom.js', html);
console.log("Teacher dashboard patch script generated.");
