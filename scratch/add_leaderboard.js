const fs = require('fs');

let teacherHtml = fs.readFileSync('l:/Vibe Code/mbaktan/teacher.html', 'utf8');
let journeyHtml = fs.readFileSync('l:/Vibe Code/mbaktan/journey.html', 'utf8');

// --- 1. EXTRACT LEADERBOARD HTML FROM JOURNEY ---
const lbHtmlStart = journeyHtml.indexOf('<!-- LEADERBOARD SECTION (SPA) -->');
const lbHtmlEnd = journeyHtml.indexOf('<!-- MOBILE BOTTOM NAV -->');
const leaderboardHtml = journeyHtml.substring(lbHtmlStart, lbHtmlEnd);

// Inject into teacher.html right after the classes and downloads section inside MAIN AREA
const insertTarget = '</div>\r\n            \r\n        </main>';
if(teacherHtml.includes(insertTarget)) {
    teacherHtml = teacherHtml.replace(insertTarget, '</div>\n\n' + leaderboardHtml + '\n        </main>');
} else {
    // try different newline match
    const altTarget = '</div>\n            \n        </main>';
    teacherHtml = teacherHtml.replace(altTarget, '</div>\n\n' + leaderboardHtml + '\n        </main>');
}

// Ensure the leaderboard starts hidden
teacherHtml = teacherHtml.replace('<div id="leaderboardSection" class="flex-1 w-full h-full overflow-y-auto hidden pb-24 pt-24 px-4 sm:px-10 z-30 bg-[#0b1021]">', '<div id="leaderboardSection" class="flex-1 w-full h-full overflow-y-auto hidden pb-24 pt-10 px-4 sm:px-10 z-30 bg-black/40">');


// --- 2. ADD TOGGLE TABS TO SIDEBAR ---
// In teacher.html, "Kelola Kuis" tab
teacherHtml = teacherHtml.replace(
    '<a href="#" class="sidebar-item active flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm text-white bg-white/5 border-l-4 border-blue-500">',
    '<a href="#" id="navDeskQuiz" class="sidebar-item active flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm text-white bg-white/5 border-l-4 border-blue-500 transition-all">'
);

// In teacher.html, "Leaderboard" tab (remove target="_blank" and href)
teacherHtml = teacherHtml.replace(
    '<a href="leaderboard.html" target="_blank" class="sidebar-item flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm text-yellow-400 hover:text-yellow-300 hover:bg-white/5">',
    '<a href="#" id="navDeskRank" class="sidebar-item flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm text-gray-500 hover:text-gray-300 hover:bg-white/5 transition-all">'
);


// --- 3. ADD PROFILE EDIT MODAL & BUTTON ---
const profileBtnHtml = `
                    <!-- Edit Profile Button -->
                    <button id="editProfileBtn" class="text-blue-400 hover:text-blue-300 transition-colors ml-1" title="Edit Profile">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                    </button>
`;
teacherHtml = teacherHtml.replace(
    '<button id="settingsBtn" class="text-gray-400 hover:text-white transition-colors" title="Pengaturan">',
    profileBtnHtml + '\n                    <button id="settingsBtn" class="text-gray-400 hover:text-white transition-colors" title="Pengaturan">'
);

const profileModalHtml = `
    <!-- EDIT PROFILE MODAL -->
    <div id="profileModal" class="hidden fixed inset-0 bg-black/80 flex items-center justify-center z-[200] p-4">
        <div class="glass-panel p-8 rounded-2xl w-full max-w-md relative border border-blue-500/30">
            <button id="closeProfileModal" class="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-colors">&times;</button>
            <h2 class="text-xl font-extrabold text-white mb-2">👤 Edit Profil</h2>
            <div class="mb-4">
                <label class="block text-xs font-bold text-gray-300 mb-2 uppercase">Nama Lengkap</label>
                <input type="text" id="profNameInput" class="w-full p-3 rounded-xl dark-input bg-black/40 text-sm">
            </div>
            <div class="mb-6">
                <label class="block text-xs font-bold text-gray-300 mb-2 uppercase">Gaya Avatar (DiceBear Seed)</label>
                <input type="text" id="profAvatarInput" class="w-full p-3 rounded-xl dark-input bg-black/40 text-sm" placeholder="Ketik kata apapun...">
                <p class="text-[10px] text-gray-400 mt-1">Mengubah nama seed akan mengubah gambar avatar.</p>
            </div>
            <button id="saveProfileBtn" class="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg">Simpan Profil</button>
        </div>
    </div>
`;
teacherHtml = teacherHtml.replace('<!-- SETTINGS MODAL -->', profileModalHtml + '\n    <!-- SETTINGS MODAL -->');


// --- 4. EXTRACT & INJECT LEADERBOARD JAVASCRIPT ---
const jsStart = journeyHtml.indexOf('// =========================================='); // Start of Leaderboard Logic
const jsEnd = journeyHtml.indexOf('// RENDER LEADERBOARD UI');
// It's easier to just append a customized JS block for Leaderboard and UI toggling to the end of teacher.html
const customScript = `
        // --- NAVIGATION TOGGLE LOGIC ---
        const navDeskQuiz = document.getElementById('navDeskQuiz');
        const navDeskRank = document.getElementById('navDeskRank');
        const sectionQuizzes = document.getElementById('sectionQuizzes');
        const sectionClasses = document.querySelector('.grid.grid-cols-1.md\\\\:grid-cols-2');
        const leaderboardSection = document.getElementById('leaderboardSection');
        const mapHeader = document.querySelector('header h2');
        const mapHeaderSub = document.querySelector('header p');

        navDeskQuiz.addEventListener('click', (e) => {
            e.preventDefault();
            navDeskQuiz.className = "sidebar-item active flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm text-white bg-white/5 border-l-4 border-blue-500 transition-all";
            navDeskRank.className = "sidebar-item flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm text-gray-500 hover:text-gray-300 hover:bg-white/5 transition-all";
            
            sectionQuizzes.classList.remove('hidden');
            if(sectionClasses) sectionClasses.classList.remove('hidden');
            leaderboardSection.classList.add('hidden');
            
            mapHeader.innerText = "Kelola Kuis";
            mapHeaderSub.innerText = "Buat, edit, dan pantau kuis siswa Anda.";
        });

        navDeskRank.addEventListener('click', (e) => {
            e.preventDefault();
            navDeskRank.className = "sidebar-item active flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm text-yellow-400 bg-white/5 border-l-4 border-yellow-500 transition-all";
            navDeskQuiz.className = "sidebar-item flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm text-gray-500 hover:text-gray-300 hover:bg-white/5 transition-all";
            
            sectionQuizzes.classList.add('hidden');
            if(sectionClasses) sectionClasses.classList.add('hidden');
            leaderboardSection.classList.remove('hidden');
            
            mapHeader.innerText = "Papan Peringkat";
            mapHeaderSub.innerText = "Pantau pencapaian dan kompetisi siswa Anda.";
            loadLeaderboardData(); // trigger fetch
        });

        // --- EDIT PROFILE LOGIC ---
        const profileModal = document.getElementById('profileModal');
        document.getElementById('editProfileBtn').addEventListener('click', async () => {
            if(!currentTeacher) return;
            const { data } = await supabaseClient.from('profiles').select('full_name, avatar_url').eq('id', currentTeacher.id).single();
            if(data) {
                document.getElementById('profNameInput').value = data.full_name || '';
                const seedMatch = (data.avatar_url || '').match(/seed=([^&]*)/);
                document.getElementById('profAvatarInput').value = seedMatch ? seedMatch[1] : 'Teacher';
            }
            profileModal.classList.remove('hidden');
        });
        document.getElementById('closeProfileModal').addEventListener('click', () => profileModal.classList.add('hidden'));
        document.getElementById('saveProfileBtn').addEventListener('click', async () => {
            const name = document.getElementById('profNameInput').value;
            const seed = document.getElementById('profAvatarInput').value || name;
            const avatarUrl = \`https://api.dicebear.com/7.x/bottts/svg?seed=\${seed}\`;
            
            await supabaseClient.from('profiles').update({ full_name: name, avatar_url: avatarUrl }).eq('id', currentTeacher.id);
            
            document.getElementById('teacherNameDisplay').innerText = name;
            document.querySelector('#teacherNameDisplay').previousElementSibling.querySelector('img').src = avatarUrl;
            profileModal.classList.add('hidden');
        });

        // Load profile on start
        window.addEventListener('DOMContentLoaded', async () => {
            const { data: { session } } = await supabaseClient.auth.getSession();
            if (session) {
                const { data } = await supabaseClient.from('profiles').select('full_name, avatar_url').eq('id', session.user.id).single();
                if(data) {
                    if(data.full_name) document.getElementById('teacherNameDisplay').innerText = data.full_name;
                    if(data.avatar_url) {
                        const imgs = document.querySelectorAll('img[alt="Avatar"]');
                        imgs.forEach(i => i.src = data.avatar_url);
                    }
                }
            }
        });

        // --- LEADERBOARD LOGIC ---
        let currentLeaderboardTab = 'global';
        document.getElementById('tabGlobal').addEventListener('click', () => { currentLeaderboardTab = 'global'; updateLBToggles(); loadLeaderboardData(); });
        document.getElementById('tabClass').addEventListener('click', () => { currentLeaderboardTab = 'class'; updateLBToggles(); loadLeaderboardData(); });
        
        function updateLBToggles() {
            const tGlobal = document.getElementById('tabGlobal');
            const tClass = document.getElementById('tabClass');
            if (currentLeaderboardTab === 'global') {
                tGlobal.className = "flex-1 py-3 font-black text-sm bg-white/20 text-white shadow-sm rounded-[28px] transition-all";
                tClass.className = "flex-1 py-3 font-black text-sm text-gray-400 hover:text-white rounded-[28px] transition-all";
            } else {
                tClass.className = "flex-1 py-3 font-black text-sm bg-white/20 text-white shadow-sm rounded-[28px] transition-all";
                tGlobal.className = "flex-1 py-3 font-black text-sm text-gray-400 hover:text-white rounded-[28px] transition-all";
            }
        }

        async function loadLeaderboardData() {
            document.getElementById('loadingIndicatorLB').classList.remove('hidden');
            document.getElementById('leaderboardList').classList.add('hidden');
            document.getElementById('emptyStateLB').classList.add('hidden');

            try {
                let query = supabaseClient.from('profiles').select('id, full_name, total_xp, class_name, avatar_url, role').eq('role', 'student').order('total_xp', { ascending: false }).limit(50);
                
                // If teacher wants to see specific class, we'd add filter. 
                // For now, tabClass can just show top 50 in general or mock.
                // Assuming 'class' tab just shows people with non-null class.
                if (currentLeaderboardTab === 'class') {
                    query = supabaseClient.from('profiles').select('id, full_name, total_xp, class_name, avatar_url, role').eq('role', 'student').not('class_name', 'is', null).order('total_xp', { ascending: false }).limit(50);
                }

                const { data, error } = await query;
                if (error) throw error;

                document.getElementById('loadingIndicatorLB').classList.add('hidden');
                
                if (!data || data.length === 0) {
                    document.getElementById('emptyStateLB').classList.remove('hidden');
                    return;
                }

                const listEl = document.getElementById('leaderboardList');
                listEl.innerHTML = '';
                listEl.classList.remove('hidden');

                data.forEach((user, index) => {
                    const rank = index + 1;
                    let rankClass = "bg-white/5 border border-white/10";
                    let rankBadge = "rank-badge-default";
                    let rankIcon = \`<span class="font-black text-lg">\${rank}</span>\`;

                    if (rank === 1) { rankClass = "rank-1 transform hover:scale-[1.02] transition-transform"; rankBadge = "rank-badge-1"; rankIcon = "👑"; }
                    else if (rank === 2) { rankClass = "rank-2"; rankBadge = "rank-badge-2"; rankIcon = "🥈"; }
                    else if (rank === 3) { rankClass = "rank-3"; rankBadge = "rank-badge-3"; rankIcon = "🥉"; }

                    const avatar = user.avatar_url || \`https://api.dicebear.com/7.x/bottts/svg?seed=\${user.full_name}\`;

                    listEl.innerHTML += \`
                        <div class="flex items-center justify-between p-4 rounded-2xl \${rankClass} shadow-lg backdrop-blur-sm">
                            <div class="flex items-center gap-4">
                                <div class="w-10 h-10 rounded-full flex items-center justify-center \${rankBadge} shadow-inner">
                                    \${rankIcon}
                                </div>
                                <div class="relative">
                                    <div class="w-14 h-14 rounded-full border-2 border-indigo-400 bg-indigo-900 overflow-hidden shadow-[0_0_10px_rgba(99,102,241,0.3)]">
                                        <img src="\${avatar}" class="w-full h-full object-cover">
                                    </div>
                                </div>
                                <div>
                                    <h3 class="font-bold text-white text-lg">\${user.full_name}</h3>
                                    <p class="text-xs text-indigo-300 font-bold">\${user.class_name || 'Tidak ada kelas'}</p>
                                </div>
                            </div>
                            <div class="text-right">
                                <p class="text-xs text-yellow-500 font-bold uppercase tracking-wider mb-1">Total XP</p>
                                <p class="text-2xl font-black text-yellow-400 drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]">\${user.total_xp || 0}</p>
                            </div>
                        </div>
                    \`;
                });

            } catch(e) {
                console.error(e);
                document.getElementById('loadingIndicatorLB').innerHTML = \`<p class="text-red-500">Error: \${e.message}</p>\`;
            }
        }
`;

teacherHtml = teacherHtml.replace('</script>\n</body>', customScript + '\n</script>\n</body>');

fs.writeFileSync('l:/Vibe Code/mbaktan/teacher.html', teacherHtml);
console.log("Leaderboard and Profile Edit successfully injected!");
