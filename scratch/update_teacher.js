const fs = require('fs');

let html = fs.readFileSync('l:/Vibe Code/mbaktan/teacher.html', 'utf8');

// Update Body tags
html = html.replace(
    '<body class="min-h-screen flex flex-col items-center justify-center space-bg text-white">',
    '<body class="flex h-screen w-full space-bg text-white overflow-hidden">'
);

// Update auth section to be an overlay
html = html.replace(
    '<div id="authSection"\r\n        class="glass-panel p-8 rounded-2xl w-full max-w-md text-center border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.5)]">',
    '<div id="authSection" class="fixed inset-0 z-[100] flex flex-col items-center justify-center space-bg">\n        <div class="glass-panel p-8 rounded-2xl w-full max-w-md text-center border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.5)]">'
);
// In Windows line endings, authSection might have different newlines. Let's do a regex.
html = html.replace(/<div id="authSection"\s*class="glass-panel/g, '<div id="authSection" class="fixed inset-0 z-[100] flex flex-col items-center justify-center space-bg"><div class="glass-panel');
html = html.replace(/<p id="tAuthSuccess"([^>]+)><\/p>\s*<\/div>/, '<p id="tAuthSuccess"$1></p></div></div>');

// Find Dashboard section start and end
const startTag = '<!-- DASHBOARD SECTION -->';
const endTag = '<script src="supabase_config.js">';
const startIdx = html.indexOf(startTag);
const endIdx = html.indexOf(endTag);

if (startIdx !== -1 && endIdx !== -1) {
    const newDashboard = `<!-- DASHBOARD SECTION -->
    <div id="dashboardSection" class="hidden flex-1 flex w-full h-full relative">
        
        <!-- SIDEBAR -->
        <aside class="w-64 flex-shrink-0 glass-panel border-r border-white/10 flex flex-col justify-between hidden md:flex z-50">
            <div>
                <!-- Logo -->
                <div class="p-6 flex items-center gap-3">
                    <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.5)]">
                        <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path></svg>
                    </div>
                    <h1 class="text-xl font-extrabold tracking-wide">Santri Quest</h1>
                </div>

                <!-- Menu -->
                <nav class="px-3 mt-4 space-y-1">
                    <a href="#" class="sidebar-item active flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm text-white bg-white/5 border-l-4 border-blue-500">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"></path></svg>
                        Kelola Kuis
                    </a>
                    <a href="leaderboard.html" target="_blank" class="sidebar-item flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm text-yellow-400 hover:text-yellow-300 hover:bg-white/5">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
                        Leaderboard
                    </a>
                    <a href="customize.html" target="_blank" class="sidebar-item flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm text-purple-400 hover:text-purple-300 hover:bg-white/5">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"></path></svg>
                        Customize Theme
                    </a>
                </nav>
            </div>
            
            <!-- Bottom Sidebar -->
            <div class="px-3 mb-6">
                <!-- User profile in sidebar -->
                <div class="glass-panel p-4 rounded-xl mb-4 flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full border-2 border-indigo-400 bg-indigo-900 overflow-hidden shadow-[0_0_10px_rgba(99,102,241,0.4)]">
                        <img src="https://api.dicebear.com/7.x/bottts/svg?seed=Teacher" alt="Avatar" class="w-full h-full object-cover">
                    </div>
                    <div class="flex flex-col flex-1">
                        <span class="text-sm font-bold text-white truncate" id="teacherNameDisplay">Guru</span>
                        <span class="text-[10px] text-gray-400">Teacher</span>
                    </div>
                    <!-- Settings Button (Gear) inside profile -->
                    <button id="settingsBtn" class="text-gray-400 hover:text-white transition-colors" title="Pengaturan">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" /></svg>
                    </button>
                </div>

                <a id="tLogoutBtn" href="#" class="sidebar-item flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm text-red-400 hover:text-red-300 hover:bg-white/5 transition-colors">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                    Keluar Sesi
                </a>
            </div>
        </aside>

        <!-- MAIN AREA -->
        <main class="flex-1 flex flex-col relative w-full h-full overflow-y-auto bg-black/20">
            <!-- TOPBAR -->
            <header class="h-20 px-6 sm:px-10 flex items-center justify-between z-40 border-b border-white/10 bg-black/10 backdrop-blur-md">
                <div>
                    <h2 class="text-2xl font-bold tracking-tight">Kelola Kuis</h2>
                    <p class="text-xs text-gray-400 mt-1">Buat, edit, dan pantau kuis siswa Anda.</p>
                </div>
            </header>

            <!-- CONTENT: QUIZZES (Visual Checkpoints) -->
            <div id="sectionQuizzes" class="p-6 sm:p-10 flex-1 flex flex-col w-full relative">
                
                <!-- CHECKPOINT MAP VISUALIZATION -->
                <div class="relative w-full py-10 flex flex-wrap gap-8 items-center justify-center">
                    
                    <div id="quizListContainer" class="flex flex-wrap gap-x-12 gap-y-16 items-center justify-center relative w-full z-10">
                        <!-- Dynamic checkpoints will be inserted here by JS -->

                        <!-- ADD QUIZ BUTTON (Always at the end) -->
                        <div id="addQuizBtn" class="flex flex-col items-center group cursor-pointer relative order-last">
                            <div class="absolute -left-12 top-8 w-12 h-1 bg-indigo-500/30 -z-10 hidden md:block" id="addQuizLine"></div>
                            <div class="w-16 h-16 rounded-full bg-indigo-900 border-4 border-indigo-500 flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.6)] group-hover:scale-110 group-hover:border-white transition-all">
                                <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 4v16m8-8H4"/></svg>
                            </div>
                            <span class="mt-3 font-bold text-sm text-blue-300 group-hover:text-white transition-colors">Buat Kuis Baru</span>
                        </div>
                    </div>
                </div>

                <!-- Template for dynamic quiz checkpoint -->
                <template id="quizCardTemplate">
                    <div class="flex flex-col items-center relative group">
                        <!-- Connecting line (pseudo-element style) -->
                        <div class="absolute -left-12 top-8 w-12 h-1 bg-indigo-500/30 -z-10 hidden md:block"></div>
                        
                        <!-- Checkpoint Node -->
                        <div class="w-16 h-16 rounded-full bg-indigo-900 border-4 border-indigo-500 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.5)] hover:scale-110 hover:border-white transition-all cursor-pointer dropdown-trigger">
                            <svg class="w-6 h-6 text-indigo-300" fill="currentColor" viewBox="0 0 20 20"><path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"></path><path fill-rule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clip-rule="evenodd"></path></svg>
                        </div>
                        <span class="mt-3 font-bold text-sm text-gray-300 text-center max-w-[120px] quiz-title truncate">Quiz Title</span>
                        
                        <!-- Action Menu (Hover) -->
                        <div class="absolute top-20 bg-black/95 border border-white/20 rounded-xl p-2 shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all flex flex-col gap-1 w-36 z-50">
                            <button class="edit-quiz text-xs text-left px-3 py-2 rounded hover:bg-white/10 text-indigo-300 font-bold" data-id="">✏️ Edit Kuis</button>
                            <button class="view-results text-xs text-left px-3 py-2 rounded hover:bg-white/10 text-green-300 font-bold" data-id="">📊 Lihat Hasil</button>
                            <button class="delete-quiz text-xs text-left px-3 py-2 rounded hover:bg-red-500/20 text-red-400 font-bold" data-id="">🗑️ Hapus Kuis</button>
                        </div>
                    </div>
                </template>

            </div>

            <!-- MANAGE CLASSES & DOWNLOADS SECTION (Bottom of main area) -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 sm:p-10 border-t border-white/10 bg-black/40">
                <!-- MANAGE CLASSES -->
                <div class="glass-panel p-6 rounded-2xl border border-white/10 relative">
                    <h2 class="text-lg font-extrabold text-white mb-1">📚 Kelola Kelas</h2>
                    <p class="text-gray-400 mb-4 text-xs">Tambahkan kelas agar murid bisa memilih saat mendaftar.</p>
                    <div class="flex gap-2">
                        <input type="text" id="newClassInput" class="flex-1 p-3 rounded-xl dark-input text-sm" placeholder="Contoh: X IPA 1">
                        <button id="addClassBtn" class="bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-extrabold px-4 py-3 rounded-xl shadow-lg hover:shadow-purple-500/25 transition-all text-sm">Tambah</button>
                    </div>
                    <p id="classStatus" class="text-xs mt-2 hidden font-bold"></p>
                </div>

                <!-- DOWNLOAD RESULTS -->
                <div class="glass-panel p-6 rounded-2xl border border-white/10 relative">
                    <h2 class="text-lg font-extrabold text-white mb-1">📊 Download Results CSV</h2>
                    <p class="text-gray-400 mb-4 text-xs">Masukkan Quiz ID untuk mengunduh nilai siswa.</p>
                    <div class="flex gap-2">
                        <input type="text" id="quizIdInput" class="flex-1 p-3 rounded-xl dark-input text-sm" placeholder="Paste Quiz ID here...">
                        <button id="downloadCsvBtn" class="bg-gradient-to-r from-green-500 to-emerald-600 text-white font-extrabold px-4 py-3 rounded-xl shadow-lg hover:shadow-green-500/25 transition-all flex items-center justify-center gap-2 text-sm shrink-0">
                            <span id="dlBtnText">Download</span>
                        </button>
                    </div>
                    <p id="dlError" class="text-red-400 text-xs mt-2 hidden font-bold"></p>
                </div>
            </div>
            
        </main>
    </div> <!-- END DASHBOARD SECTION -->

    <!-- QUIZ MODAL -->
    <div id="quizModal" class="hidden fixed inset-0 bg-black/80 flex items-center justify-center z-[200] p-4 overflow-y-auto">
        <div class="glass-panel p-8 rounded-2xl w-full max-w-2xl relative my-8 border border-indigo-500/30 shadow-[0_0_50px_rgba(99,102,241,0.2)] max-h-[90vh] overflow-y-auto">
            <button id="closeQuizModal" class="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-red-500/80 transition-colors">&times;</button>
            <h2 class="text-2xl font-extrabold text-white mb-2">Tambah / Edit Kuis</h2>
            <p class="text-gray-400 text-sm mb-6">Isi data di bawah ini untuk menyimpan kuis ke database.</p>
            
            <div class="mb-4">
                <label class="block text-sm font-bold text-indigo-300 mb-2 uppercase tracking-wide">Quiz Title</label>
                <input type="text" id="quizTitleInput" class="w-full p-4 rounded-xl dark-input bg-black/40 border-indigo-500/30 focus:border-indigo-500" placeholder="E.g. Math Midterm 2026">
            </div>
            
            <div class="mb-6">
                <label class="block text-sm font-bold text-indigo-300 mb-2 uppercase tracking-wide">Quiz JSON Data</label>
                <textarea id="jsonInput" class="w-full h-64 p-5 rounded-xl dark-input font-mono text-sm bg-black/40 border-indigo-500/30 focus:border-indigo-500" placeholder='[
  {
    "title": "What is 1+1?",
    "options": ["1", "2", "3", "4"],
    "answer": "2"
  }
]'></textarea>
            </div>

            <!-- GACHA SETTINGS (INSIDE MODAL) -->
            <div class="mb-6 p-5 border border-white/10 rounded-2xl bg-black/40">
                <h3 class="text-lg font-bold text-white mb-1">🎁 Gacha Rewards (Optional)</h3>
                <p class="text-xs text-gray-400 mb-4">Paste image URLs (one per line) for each tier.</p>
                <div class="space-y-3">
                    <div><label class="block text-[10px] font-bold text-yellow-400 uppercase mb-1">Super Rare (Only 1 student >= 90%)</label><textarea id="gachaSuperRare" class="w-full h-12 p-2 rounded-lg dark-input text-xs border-yellow-500/20"></textarea></div>
                    <div><label class="block text-[10px] font-bold text-purple-400 uppercase mb-1">Rare (Score >= 90%)</label><textarea id="gachaRare" class="w-full h-12 p-2 rounded-lg dark-input text-xs border-purple-500/20"></textarea></div>
                    <div><label class="block text-[10px] font-bold text-blue-400 uppercase mb-1">Mid (Score 70% - 89%)</label><textarea id="gachaMid" class="w-full h-12 p-2 rounded-lg dark-input text-xs border-blue-500/20"></textarea></div>
                    <div><label class="block text-[10px] font-bold text-gray-400 uppercase mb-1">Trash (Score &lt; 70%)</label><textarea id="gachaTrash" class="w-full h-12 p-2 rounded-lg dark-input text-xs"></textarea></div>
                </div>
            </div>

            <div id="errorAlert" class="hidden mb-6 p-4 bg-red-500/10 text-red-400 rounded-xl border border-red-500/20 font-medium flex items-center gap-3 text-sm">
                <svg class="w-5 h-5 text-red-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                <span id="errorMessage">Error message here.</span>
            </div>

            <div id="successContainer" class="hidden mb-6 p-5 bg-green-500/10 text-green-300 rounded-xl border border-green-500/20 flex flex-col items-center gap-4 text-center">
                <svg class="w-12 h-12 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                <div>
                    <h2 class="text-xl font-bold mb-1 text-white">Quiz Created!</h2>
                    <p class="text-green-400 text-sm mb-3">Kuis berhasil disimpan. Bagikan link ini ke siswa:</p>
                    <div class="flex gap-2 w-full max-w-sm mx-auto">
                        <input type="text" id="shareLinkInput" readonly class="w-full p-2 rounded-lg dark-input font-mono text-xs text-center text-white bg-black/50">
                        <button id="copyLinkBtn" class="bg-white/10 text-white font-bold px-3 py-2 rounded-lg hover:bg-white/20 transition-colors text-xs border border-white/10">Copy</button>
                    </div>
                </div>
            </div>

            <button id="saveBtn" class="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-extrabold text-lg py-4 rounded-xl shadow-lg hover:shadow-blue-500/25 transition-all flex justify-center items-center gap-2">
                <span id="btnText">Simpan Kuis</span>
                <svg id="loadingSpinner" class="hidden animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            </button>
        </div>
    </div>

    <!-- SETTINGS MODAL -->
    <div id="settingsModal" class="hidden fixed inset-0 bg-black/80 flex items-center justify-center z-[200] p-4">
        <div class="glass-panel p-8 rounded-2xl w-full max-w-md relative border border-gray-500/30">
            <button id="closeSettingsModal" class="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-colors">&times;</button>
            <h2 class="text-xl font-extrabold text-white mb-2">⚙️ Pengaturan AppScript</h2>
            <p class="text-gray-400 text-xs mb-6">Konfigurasi integrasi dengan Google Apps Script.</p>
            <div class="mb-6">
                <label class="block text-xs font-bold text-gray-300 mb-2 uppercase tracking-wider">GAS Web App URL (Optional)</label>
                <input type="text" id="gasUrlInput" class="w-full p-3 rounded-xl dark-input bg-black/40 text-sm" placeholder="https://script.google.com/macros/s/.../exec">
            </div>
            <button id="saveSettingsBtn" class="w-full bg-white/10 text-white font-bold py-3 rounded-xl hover:bg-white/20 transition-all border border-white/10">Simpan Pengaturan</button>
        </div>
    </div>
\n`;
    
    html = html.substring(0, startIdx) + newDashboard + "\n    " + html.substring(endIdx);
}

// Ensure JS listens to addQuizBtn and modals
if (!html.includes("document.getElementById('addQuizBtn').addEventListener('click'")) {
    const jsInsertPos = html.indexOf("document.getElementById('saveBtn').addEventListener('click'");
    if (jsInsertPos !== -1) {
        const modalJS = `
        const quizModal = document.getElementById('quizModal');
        const settingsModal = document.getElementById('settingsModal');
        
        document.getElementById('addQuizBtn').addEventListener('click', () => {
            document.getElementById('quizTitleInput').value = '';
            document.getElementById('jsonInput').value = '';
            document.getElementById('successContainer').classList.add('hidden');
            quizModal.classList.remove('hidden');
        });
        
        document.getElementById('closeQuizModal').addEventListener('click', () => {
            quizModal.classList.add('hidden');
        });
        
        document.getElementById('settingsBtn').addEventListener('click', () => {
            settingsModal.classList.remove('hidden');
        });
        
        document.getElementById('closeSettingsModal').addEventListener('click', () => {
            settingsModal.classList.add('hidden');
        });
        
        document.getElementById('saveSettingsBtn').addEventListener('click', () => {
            const url = document.getElementById('gasUrlInput').value.trim();
            if(url) localStorage.setItem('gasUrl', url);
            settingsModal.classList.add('hidden');
            alert('Pengaturan disimpan!');
        });
        \n`;
        html = html.substring(0, jsInsertPos) + modalJS + html.substring(jsInsertPos);
    }
}

// Change auth Section login logic so it doesn't try to hide dashboard immediately but properly handles classes
html = html.replace("dashboardSection.classList.remove('hidden');", "dashboardSection.classList.remove('hidden'); document.getElementById('authSection').classList.add('hidden');");

// Ensure renderQuizzes puts elements correctly BEFORE the addQuizBtn
// Find renderQuizzes
if(html.includes("function renderQuizzes(quizzes) {")) {
    // We need to modify renderQuizzes to preserve addQuizBtn
    html = html.replace(/container\.innerHTML\s*=\s*['"]['"];/, 'const addBtn = document.getElementById("addQuizBtn"); container.innerHTML = ""; if(addBtn) container.appendChild(addBtn);');
    html = html.replace(/container\.appendChild\(clone\);/g, 'container.insertBefore(clone, document.getElementById("addQuizBtn"));');
}

fs.writeFileSync('l:/Vibe Code/mbaktan/teacher.html', html);
console.log("Teacher dashboard updated successfully!");
