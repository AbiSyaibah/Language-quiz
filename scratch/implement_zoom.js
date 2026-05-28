<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Santri Quest - Teacher Dashboard</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        rel="stylesheet">
    <style>
        body {
            font-family: 'Plus Jakarta Sans', sans-serif;
            background-color: #060b14;
            color: #fff;
        }

        .space-bg {
            background-image:
                radial-gradient(circle at 15% 50%, rgba(28, 78, 128, 0.15), transparent 25%),
                radial-gradient(circle at 85% 30%, rgba(139, 92, 246, 0.15), transparent 25%),
                url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='10' cy='10' r='1' fill='%23ffffff' opacity='0.2'/%3E%3Ccircle cx='45' cy='75' r='1.5' fill='%23ffffff' opacity='0.3'/%3E%3Ccircle cx='80' cy='30' r='0.5' fill='%23ffffff' opacity='0.5'/%3E%3C/svg%3E");
            background-size: 100% 100%, 100% 100%, 300px 300px;
        }

        .glass-panel {
            background: rgba(13, 20, 36, 0.6);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .sidebar-item {
            transition: all 0.2s;
            color: #8b9bb4;
            border-left: 3px solid transparent;
        }

        .sidebar-item:hover {
            color: #fff;
            background: rgba(255, 255, 255, 0.05);
        }

        .sidebar-item.active {
            color: #fff;
            background: linear-gradient(90deg, rgba(59, 130, 246, 0.15) 0%, transparent 100%);
        }

        .dark-input {
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
            color: #fff;
            transition: all 0.2s;
        }

        .dark-input:focus {
            border-color: rgba(59, 130, 246, 0.5);
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
            outline: none;
        }

        .dark-input::placeholder {
            color: #4b5563;
        }

        ::-webkit-scrollbar {
            width: 6px;
        }

        ::-webkit-scrollbar-track {
            background: transparent;
        }

        ::-webkit-scrollbar-thumb {
            background: rgba(255, 255, 255, 0.1);
            border-radius: 10px;
        }
    </style>

    <style>
        .animate-zoom-in-fade {
            animation: zoomInFade 0.6s ease-in forwards;
        }
        @keyframes zoomInFade {
            0% { transform: scale(1); opacity: 1; }
            100% { transform: scale(3); opacity: 0; }
        }
        .animate-fade-scale-in {
            animation: fadeScaleIn 0.5s ease-out forwards;
        }
        @keyframes fadeScaleIn {
            0% { transform: scale(0.8); opacity: 0; }
            100% { transform: scale(1); opacity: 1; }
        }
    </style>

</head>

<body class="flex h-screen w-full space-bg text-white overflow-hidden">

    <!-- AUTH SECTION -->
    <div id="authSection" class="fixed inset-0 z-[100] flex flex-col items-center justify-center space-bg"><div class="glass-panel p-8 rounded-2xl w-full max-w-md text-center border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.5)]">
        <div
            class="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center mx-auto mb-4 shadow-[0_0_15px_rgba(59,130,246,0.5)]">
            <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4">
                </path>
            </svg>
        </div>
        <h2 class="text-2xl font-extrabold text-white mb-1">Teacher Portal</h2>
        <p class="text-gray-400 mb-6 text-sm">Masuk atau daftar untuk mengelola kuis.</p>

        <div class="flex rounded-xl bg-white/5 p-1 mb-6 border border-white/10">
            <button id="tTabLogin"
                class="flex-1 py-2 font-bold text-sm bg-white/15 rounded-lg text-white shadow-sm transition-all">Login</button>
            <button id="tTabRegister"
                class="flex-1 py-2 font-bold text-sm text-gray-500 hover:text-gray-300 rounded-lg transition-all">Daftar</button>
        </div>

        <!-- LOGIN FORM -->
        <div id="tLoginForm">
            <input type="email" id="tLoginEmail" class="w-full p-4 mb-3 rounded-xl dark-input" placeholder="Email">
            <input type="password" id="tLoginPass" class="w-full p-4 mb-3 rounded-xl dark-input" placeholder="Password">
            <button id="tLoginBtn"
                class="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-extrabold text-lg py-4 rounded-xl shadow-lg hover:shadow-blue-500/25 transition-all">Masuk</button>
        </div>

        <!-- REGISTER FORM -->
        <div id="tRegisterForm" class="hidden">
            <input type="text" id="tRegName" class="w-full p-4 mb-3 rounded-xl dark-input"
                placeholder="Nama Lengkap Guru">
            <input type="email" id="tRegEmail" class="w-full p-4 mb-3 rounded-xl dark-input"
                placeholder="Email (Wajib)">
            <input type="password" id="tRegPass" class="w-full p-4 mb-3 rounded-xl dark-input"
                placeholder="Password (Min. 6 karakter)">
            <button id="tRegisterBtn"
                class="w-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-extrabold text-lg py-4 rounded-xl shadow-lg hover:shadow-purple-500/25 transition-all">Buat
                Akun Guru</button>
        </div>

        <p id="tAuthError"
            class="text-red-400 text-sm mt-4 hidden font-bold bg-red-500/10 p-3 rounded-lg border border-red-500/20">
        </p>
        <p id="tAuthSuccess"
            class="text-green-400 text-sm mt-4 hidden font-bold bg-green-500/10 p-3 rounded-lg border border-green-500/20">
        </p>
    </div>
</div>

    <!-- DASHBOARD SECTION -->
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
                    <a href="#" id="navDeskQuiz" class="sidebar-item active flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm text-white bg-white/5 border-l-4 border-blue-500 transition-all">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"></path></svg>
                        Kelola Kuis
                    </a>
                    <a href="#" id="navDeskRank" class="sidebar-item flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm text-gray-500 hover:text-gray-300 hover:bg-white/5 transition-all">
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
                    
                    <!-- Edit Profile Button -->
                    <button id="editProfileBtn" class="text-blue-400 hover:text-blue-300 transition-colors ml-1" title="Edit Profile">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                    </button>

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
                
                <!-- CLASS SELECTION VIEW -->
                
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

<!-- QUIZ MAP VIEW -->
                <div id="quizMapContainer" class="hidden w-full flex-1 flex-col transition-all duration-500 opacity-0 transform scale-150">
                    <div class="w-full px-4 mb-4 mt-2">
                        <button id="backToClassesBtn" class="bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-bold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
                            Kembali ke Daftar Kelas
                        </button>
                    </div>
                    <h3 id="currentClassTitle" class="text-xl font-bold text-yellow-400 text-center w-full mb-4">Kelas ...</h3>
                    
                    <div class="relative w-full py-2 flex flex-wrap gap-8 items-center justify-center">

                    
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

<!-- LEADERBOARD SECTION (SPA) -->
        <div id="leaderboardSection" class="flex-1 w-full h-full overflow-y-auto hidden pb-24 pt-10 px-4 sm:px-10 z-30 bg-black/40">
            <div class="max-w-3xl mx-auto w-full flex flex-col items-center">
                <div class="text-center mb-8 animate-float mt-4">
                    <h1 class="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-yellow-200 to-yellow-500 drop-shadow-[0_0_15px_rgba(250,204,21,0.4)] mb-2">
                        👑 Papan Peringkat
                    </h1>
                    <p class="text-lg text-blue-200 font-bold" id="seasonNameDisplay">Memuat Data Season...</p>
                </div>
                <!-- TABS -->
                <div class="flex justify-center mb-8 w-full">
                    <div class="flex bg-black/40 p-1 rounded-[32px] border border-white/10 w-full max-w-md">
                        <button id="tabGlobal" class="flex-1 py-3 font-black text-sm bg-white/20 text-white shadow-sm rounded-[28px] transition-all">🌍 Peringkat Sekolah</button>
                        <button id="tabClass" class="flex-1 py-3 font-black text-sm text-gray-400 hover:text-white rounded-[28px] transition-all">🏫 Peringkat Kelas</button>
                    </div>
                </div>
                <!-- Leaderboard Container -->
                <div class="w-full mb-10 max-w-2xl">
                    <div id="loadingIndicatorLB" class="flex flex-col items-center justify-center py-10 text-blue-400">
                        <p class="font-bold animate-pulse">Mengambil data klasemen...</p>
                    </div>
                    <div id="leaderboardList" class="flex flex-col gap-4 hidden w-full"></div>
                    <div id="emptyStateLB" class="hidden text-center py-10 w-full">
                        <div class="text-5xl mb-4 opacity-50">🏜️</div>
                        <h3 class="text-xl font-bold text-gray-400">Belum ada data skor</h3>
                    </div>
                </div>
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


    <script src="supabase_config.js"></script>
    <script>
        let currentTeacher = null;

        // TABS LOGIC
        const tTabLogin = document.getElementById('tTabLogin');
        const tTabRegister = document.getElementById('tTabRegister');
        const tLoginForm = document.getElementById('tLoginForm');
        const tRegisterForm = document.getElementById('tRegisterForm');
        const tAuthError = document.getElementById('tAuthError');
        const tAuthSuccess = document.getElementById('tAuthSuccess');

        tTabLogin.addEventListener('click', () => {
            tTabLogin.className = "flex-1 py-2 font-bold text-sm bg-white/15 rounded-lg text-white shadow-sm transition-all";
            tTabRegister.className = "flex-1 py-2 font-bold text-sm text-gray-500 hover:text-gray-300 rounded-lg transition-all";
            tLoginForm.classList.remove('hidden');
            tRegisterForm.classList.add('hidden');
            tAuthError.classList.add('hidden');
            tAuthSuccess.classList.add('hidden');
        });

        tTabRegister.addEventListener('click', () => {
            tTabRegister.className = "flex-1 py-2 font-bold text-sm bg-white/15 rounded-lg text-white shadow-sm transition-all";
            tTabLogin.className = "flex-1 py-2 font-bold text-sm text-gray-500 hover:text-gray-300 rounded-lg transition-all";
            tRegisterForm.classList.remove('hidden');
            tLoginForm.classList.add('hidden');
            tAuthError.classList.add('hidden');
            tAuthSuccess.classList.add('hidden');
        });

        const showError = (msg) => {
            tAuthSuccess.classList.add('hidden');
            tAuthError.innerText = msg;
            tAuthError.classList.remove('hidden');
        };

        const showSuccess = (msg) => {
            tAuthError.classList.add('hidden');
            tAuthSuccess.innerText = msg;
            tAuthSuccess.classList.remove('hidden');
        };

        // AUTH LOGIC
        
        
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
            const templateHTML = `
                    <div class="flex flex-col items-center relative group class-checkpoint cursor-pointer">
                        <div class="absolute -left-12 top-8 w-12 h-1 bg-purple-500/30 -z-10 hidden md:block connecting-line"></div>
                        <div class="w-16 h-16 rounded-full bg-purple-900 border-4 border-purple-500 flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.5)] group-hover:scale-110 group-hover:border-white transition-all">
                            <span class="text-2xl">🏫</span>
                        </div>
                        <span class="mt-3 font-bold text-sm text-gray-300 text-center max-w-[120px] truncate class-title"></span>
                    </div>
            `;
            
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



        async function fetchQuizzes(classId) {
            if (!currentTeacher) return;
            try {
                const { data, error } = await supabaseClient
                    .from('quizzes')
                    .select('id, title, created_at, questions')
                    .eq('class_id', classId)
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
                        fetchAndRenderClassesForTeacher();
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

        window.addEventListener('DOMContentLoaded', async () => {
            const { data: { session } } = await supabaseClient.auth.getSession();
            if (session) {
                // Check if role is teacher? For simplicity, we just assume they are or enforce it later.
                currentTeacher = session.user;
                document.getElementById('authSection').classList.add('hidden');
                document.getElementById('dashboardSection').classList.remove('hidden');
                document.getElementById('dashboardSection').classList.add('flex');
                fetchAndRenderClassesForTeacher();
            }
        });

        // LOGIN SUBMIT
        document.getElementById('tLoginBtn').addEventListener('click', async () => {
            const email = document.getElementById('tLoginEmail').value.trim();
            const password = document.getElementById('tLoginPass').value.trim();

            if (!email || !password) return showError("Email dan password wajib diisi!");

            document.getElementById('tLoginBtn').innerText = "Loading...";

            const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });

            if (error) {
                showError(error.message);
                document.getElementById('tLoginBtn').innerText = "Masuk";
            } else if (data.user) {
                currentTeacher = data.user;
                document.getElementById('authSection').classList.add('hidden');
                document.getElementById('dashboardSection').classList.remove('hidden');
                document.getElementById('dashboardSection').classList.add('flex');
                fetchAndRenderClassesForTeacher();
            }
        });

        // REGISTER SUBMIT
        document.getElementById('tRegisterBtn').addEventListener('click', async () => {
            const name = document.getElementById('tRegName').value.trim();
            const email = document.getElementById('tRegEmail').value.trim();
            const password = document.getElementById('tRegPass').value.trim();

            if (!name || !email || !password) return showError("Semua kolom wajib diisi!");

            document.getElementById('tRegisterBtn').innerText = "Loading...";

            const { data, error } = await supabaseClient.auth.signUp({ email, password });

            if (error) {
                showError(error.message);
                document.getElementById('tRegisterBtn').innerText = "Buat Akun Guru";
                return;
            }

            if (data.user) {
                // Set role as 'teacher' in profiles table
                const { error: profileError } = await supabaseClient.from('profiles').update({
                    full_name: name,
                    role: 'teacher'
                }).eq('id', data.user.id);

                if (profileError) console.error(profileError);

                showSuccess("Akun guru berhasil dibuat! Mengalihkan...");
                setTimeout(() => {
                    window.location.reload();
                }, 1000);
            }
        });

        document.getElementById('addClassBtn').addEventListener('click', async () => {
            const className = document.getElementById('newClassInput').value.trim();
            const status = document.getElementById('classStatus');

            if (!className) return;

            status.classList.remove('hidden');
            status.className = "text-sm mt-3 font-bold text-gray-500";
            status.innerText = "Menambahkan...";

            const { data, error } = await supabaseClient.from('classes').insert({ name: className });

            if (error) {
                status.className = "text-sm mt-3 font-bold text-red-500";
                status.innerText = error.message;
            } else {
                status.className = "text-sm mt-3 font-bold text-green-600";
                status.innerText = `Kelas '${className}' berhasil ditambahkan!`;
                document.getElementById('newClassInput').value = '';
                fetchClasses();
            }
        });

        document.getElementById('tLogoutBtn').addEventListener('click', async () => {
            await supabaseClient.auth.signOut();
            window.location.reload();
        });

        // Load saved GAS URL
        const savedUrl = localStorage.getItem('gasUrl');
        if (savedUrl) document.getElementById('gasUrlInput').value = savedUrl;

        // Load saved Gacha
        const savedGacha = localStorage.getItem('gachaConfig');
        if (savedGacha) {
            try {
                const g = JSON.parse(savedGacha);
                if (g.superRare) document.getElementById('gachaSuperRare').value = g.superRare.join('\n');
                if (g.rare) document.getElementById('gachaRare').value = g.rare.join('\n');
                if (g.mid) document.getElementById('gachaMid').value = g.mid.join('\n');
                if (g.trash) document.getElementById('gachaTrash').value = g.trash.join('\n');
            } catch (e) { }
        }

        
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
        
document.getElementById('saveBtn').addEventListener('click', async () => {
            const gasUrl = document.getElementById('gasUrlInput').value.trim();
            const quizTitle = document.getElementById('quizTitleInput').value.trim() || 'Untitled Quiz';
            const jsonText = document.getElementById('jsonInput').value.trim();

            const errorAlert = document.getElementById('errorAlert');
            const errorMessage = document.getElementById('errorMessage');
            const saveBtn = document.getElementById('saveBtn');
            const btnText = document.getElementById('btnText');
            const spinner = document.getElementById('loadingSpinner');

            errorAlert.classList.add('hidden');

            if (!jsonText) {
                errorMessage.textContent = "Please enter some JSON first.";
                errorAlert.classList.remove('hidden');
                return;
            }

            let parsed;
            try {
                parsed = JSON.parse(jsonText);
                if (!Array.isArray(parsed)) throw new Error("Root element must be a JSON array '[...]'");
                if (parsed.length === 0) throw new Error("Array is empty.");
                for (let i = 0; i < parsed.length; i++) {
                    const q = parsed[i];
                    if (!q.title) throw new Error(`Question ${i + 1} is missing a 'title' property.`);
                    if (!Array.isArray(q.options)) throw new Error(`Question ${i + 1} is missing an 'options' array.`);
                    if (q.options.length < 2) throw new Error(`Question ${i + 1} must have at least 2 options.`);
                    if (!q.answer) throw new Error(`Question ${i + 1} is missing an 'answer' property.`);
                    if (!q.options.includes(q.answer)) throw new Error(`Question ${i + 1} answer '${q.answer}' is not found in options.`);
                }
            } catch (e) {
                errorMessage.textContent = "Invalid JSON: " + e.message;
                errorAlert.classList.remove('hidden');
                return;
            }

            if (gasUrl) localStorage.setItem('gasUrl', gasUrl);

            // Parse and save Gacha Config
            const gachaConfig = {
                superRare: document.getElementById('gachaSuperRare').value.split('\n').map(l => l.trim()).filter(l => l),
                rare: document.getElementById('gachaRare').value.split('\n').map(l => l.trim()).filter(l => l),
                mid: document.getElementById('gachaMid').value.split('\n').map(l => l.trim()).filter(l => l),
                trash: document.getElementById('gachaTrash').value.split('\n').map(l => l.trim()).filter(l => l),
            };
            localStorage.setItem('gachaConfig', JSON.stringify(gachaConfig));

            // Set loading state
            saveBtn.disabled = true;
            saveBtn.classList.add('opacity-75', 'cursor-not-allowed');
            btnText.textContent = "Saving to Database...";
            spinner.classList.remove('hidden');

            try {
                let sheetIdToSave = null;

                // 1. Create Google Sheet if GAS URL is provided
                if (gasUrl) {
                    btnText.textContent = "Generating Google Sheet...";
                    const response = await fetch(gasUrl, {
                        method: 'POST',
                        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                        body: JSON.stringify({
                            action: 'create',
                            quizTitle: quizTitle,
                            quizData: parsed,
                            gachaConfig: gachaConfig,
                            masterDbId: '' // unused anymore
                        })
                    });
                    const gasData = await response.json();
                    if (gasData.success) {
                        sheetIdToSave = gasData.sheetId;
                        gachaConfig.gasUrl = gasUrl;
                        gachaConfig.sheetId = sheetIdToSave;
                    } else {
                        throw new Error("Failed to create Google Sheet: " + gasData.error);
                    }
                }

                btnText.textContent = "Saving to Supabase...";

                // 2. Save to Supabase
                const { data, error } = await supabaseClient
                    .from('quizzes')
                    .insert([{
                        title: quizTitle,
                        questions: parsed,
                        gacha_config: gachaConfig,
                        created_by: currentTeacher ? currentTeacher.id : null,
                        class_id: selectedClassId
                    }])
                    .select('id')
                    .single();

                if (error) throw error;

                // setupContainer removed
                document.getElementById('successContainer').classList.remove('hidden');

                // Generate student share link
                const baseUrl = window.location.href.split('teacher.html')[0];
                const shareUrl = `${baseUrl}student.html?id=${data.id}`;
                document.getElementById('shareLinkInput').value = shareUrl;

            } catch (err) {
                errorMessage.textContent = "Error: " + err.message;
                errorAlert.classList.remove('hidden');
            } finally {
                saveBtn.disabled = false;
                saveBtn.classList.remove('opacity-75', 'cursor-not-allowed');
                btnText.textContent = "Save & Generate Quiz Link";
                spinner.classList.add('hidden'); fetchAndRenderClassesForTeacher();
            }
        });

        document.getElementById('copyLinkBtn').addEventListener('click', () => {
            const input = document.getElementById('shareLinkInput');
            input.select();
            document.execCommand('copy');
            const btn = document.getElementById('copyLinkBtn');
            btn.textContent = "Copied!";
            btn.classList.add('bg-green-500/20', 'text-green-400', 'border-green-500/30');
            setTimeout(() => {
                btn.textContent = "Copy";
                btn.classList.remove('bg-green-500/20', 'text-green-400', 'border-green-500/30');
            }, 2000);
        });

        // Download CSV Logic
        document.getElementById('downloadCsvBtn').addEventListener('click', async () => {
            let quizId = document.getElementById('quizIdInput').value.trim();
            const dlError = document.getElementById('dlError');
            const btnText = document.getElementById('dlBtnText');

            dlError.classList.add('hidden');
            if (!quizId) {
                dlError.innerText = "Please enter a valid Quiz ID or Link.";
                dlError.classList.remove('hidden');
                return;
            }

            // Extract UUID if they pasted a link
            if (quizId.includes('?id=')) {
                quizId = quizId.split('?id=')[1].split('&')[0];
            }

            btnText.innerText = "Downloading...";

            try {
                const { data, error } = await supabaseClient
                    .from('quiz_attempts')
                    .select('*, profiles(full_name, email)')
                    .eq('quiz_id', quizId)
                    .order('created_at', { ascending: false });

                if (error) throw error;
                if (!data || data.length === 0) throw new Error("No responses found for this Quiz ID.");

                // Create CSV
                const headers = ["Tanggal", "Nama Siswa", "Email", "Skor", "Total Soal", "XP Didapat", "Gacha"];
                let csvContent = headers.join(",") + "\n";

                data.forEach(row => {
                    const date = new Date(row.created_at).toLocaleString('id-ID').replace(/,/g, '');
                    const name = row.profiles?.full_name || "Unknown";
                    const email = row.profiles?.email || "Unknown";
                    const score = row.score;
                    const total = row.total_questions;
                    const xp = row.xp_earned;
                    const gacha = row.gacha_awarded || "-";

                    const line = `"${date}","${name}","${email}","${score}","${total}","${xp}","${gacha}"`;
                    csvContent += line + "\n";
                });

                // Trigger Download
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.setAttribute("href", url);
                link.setAttribute("download", `Hasil_Quiz_${quizId.substring(0, 8)}.csv`);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);

            } catch (err) {
                dlError.innerText = err.message;
                dlError.classList.remove('hidden');
            } finally {
                btnText.innerText = "Download CSV";
            }
        });
    
        // --- NAVIGATION TOGGLE LOGIC ---
        const navDeskQuiz = document.getElementById('navDeskQuiz');
        const navDeskRank = document.getElementById('navDeskRank');
        const sectionQuizzes = document.getElementById('sectionQuizzes');
        const sectionClasses = document.querySelector('.grid.grid-cols-1.md\\:grid-cols-2');
        const leaderboardSection = document.getElementById('leaderboardSection');
        const mapHeader = document.querySelector('header h2');
        const mapHeaderSub = document.querySelector('header p');

        navDeskQuiz.addEventListener('click', (e) => {
            e.preventDefault();
            navDeskQuiz.className = "sidebar-item active flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm text-white bg-white/5 border-l-4 border-blue-500 transition-all";
            navDeskRank.className = "sidebar-item flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm text-gray-500 hover:text-gray-300 hover:bg-white/5 transition-all";
            
            sectionQuizzes.classList.remove('hidden'); document.getElementById('quizMapContainer').classList.add('hidden', 'scale-150', 'opacity-0'); document.getElementById('classSelectionContainer').classList.remove('hidden'); document.getElementById('classSelectionContainer').style.transform = 'scale(1)'; document.getElementById('classSelectionContainer').style.opacity = '1'; fetchClasses();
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
            const avatarUrl = `https://api.dicebear.com/7.x/bottts/svg?seed=${seed}`;
            
            await supabaseClient.from('profiles').update({ full_name: name, avatar_url: avatarUrl }).eq('id', currentTeacher.id);
            
            document.getElementById('teacherNameDisplay').innerText = name;
            document.querySelector('#teacherNameDisplay').parentElement.previousElementSibling.querySelector('img').src = avatarUrl;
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

        
        // --- CLASS SELECTION & ZOOM LOGIC ---
        const classSelectionContainer = document.getElementById('classSelectionContainer');
        const quizMapContainer = document.getElementById('quizMapContainer');
        const classLoadingIndicator = document.getElementById('classLoadingIndicator');
        const classCardsGrid = document.getElementById('classCardsGrid');
        const noClassesEmptyState = document.getElementById('noClassesEmptyState');
        const currentClassTitle = document.getElementById('currentClassTitle');
        const backToClassesBtn = document.getElementById('backToClassesBtn');

        let isQuizMapOpen = false;

        async function fetchAndRenderClassesForTeacher() {
            try {
                classLoadingIndicator.classList.remove('hidden');
                classCardsGrid.classList.add('hidden');
                noClassesEmptyState.classList.add('hidden');

                const { data, error } = await supabaseClient.from('classes').select('*').order('created_at', { ascending: true });
                if (error) throw error;

                classLoadingIndicator.classList.add('hidden');

                if (!data || data.length === 0) {
                    noClassesEmptyState.classList.remove('hidden');
                    return;
                }

                classCardsGrid.innerHTML = '';
                classCardsGrid.classList.remove('hidden');

                data.forEach((cls) => {
                    const card = document.createElement('div');
                    card.className = "glass-panel p-6 rounded-2xl cursor-pointer hover:bg-white/10 hover:-translate-y-2 transition-all border border-indigo-500/30 hover:border-indigo-400 group relative overflow-hidden shadow-lg hover:shadow-indigo-500/30 flex flex-col items-center justify-center text-center min-h-[160px]";
                    card.innerHTML = `
                        <div class="absolute -right-10 -bottom-10 opacity-10 group-hover:opacity-20 transition-opacity">
                            <span class="text-9xl">🏫</span>
                        </div>
                        <h4 class="text-2xl font-black text-white relative z-10">${cls.name}</h4>
                        <p class="text-sm text-indigo-300 font-bold relative z-10 mt-2 flex items-center gap-1 group-hover:text-yellow-400 transition-colors">
                            Masuk Kelas <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
                        </p>
                    `;

                    card.addEventListener('click', () => {
                        enterClassFlow(cls.name);
                    });

                    classCardsGrid.appendChild(card);
                });
            } catch (err) {
                console.error("Failed to load classes:", err);
            }
        }

        function enterClassFlow(className) {
            isQuizMapOpen = true;
            // 1. Start Zoom Animation on Classes
            classSelectionContainer.classList.add('animate-zoom-in-fade');
            
            setTimeout(() => {
                // 2. Hide Classes, Show Map
                classSelectionContainer.classList.add('hidden');
                classSelectionContainer.classList.remove('animate-zoom-in-fade');
                
                currentClassTitle.innerText = "Mengelola Kuis: " + className;
                quizMapContainer.classList.remove('hidden');
                
                // Trigger Map Animation
                // Need small timeout for display:block to apply before animating transform
                setTimeout(() => {
                    quizMapContainer.classList.remove('opacity-0', 'scale-150');
                    quizMapContainer.classList.add('animate-fade-scale-in');
                }, 50);

                // Re-fetch quizzes so they pop up
                fetchAndRenderClassesForTeacher();
                
            }, 550); // wait for animation end
        }

        backToClassesBtn.addEventListener('click', () => {
            isQuizMapOpen = false;
            
            // Zoom out Map
            quizMapContainer.classList.remove('animate-fade-scale-in');
            quizMapContainer.classList.add('opacity-0', 'scale-150');
            
            setTimeout(() => {
                quizMapContainer.classList.add('hidden');
                
                // Show Classes
                classSelectionContainer.classList.remove('hidden');
                // Simulate zoom out from screen
                classSelectionContainer.style.transform = 'scale(0.5)';
                classSelectionContainer.style.opacity = '0';
                
                setTimeout(() => {
                    classSelectionContainer.style.transform = 'scale(1)';
                    classSelectionContainer.style.opacity = '1';
                }, 50);
            }, 300);
        });

        // We need to override the initial fetchQuizzes call to fetchClassesAndRender instead!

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
                    let rankIcon = `<span class="font-black text-lg">${rank}</span>`;

                    if (rank === 1) { rankClass = "rank-1 transform hover:scale-[1.02] transition-transform"; rankBadge = "rank-badge-1"; rankIcon = "👑"; }
                    else if (rank === 2) { rankClass = "rank-2"; rankBadge = "rank-badge-2"; rankIcon = "🥈"; }
                    else if (rank === 3) { rankClass = "rank-3"; rankBadge = "rank-badge-3"; rankIcon = "🥉"; }

                    const avatar = user.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.full_name}`;

                    listEl.innerHTML += `
                        <div class="flex items-center justify-between p-4 rounded-2xl ${rankClass} shadow-lg backdrop-blur-sm">
                            <div class="flex items-center gap-4">
                                <div class="w-10 h-10 rounded-full flex items-center justify-center ${rankBadge} shadow-inner">
                                    ${rankIcon}
                                </div>
                                <div class="relative">
                                    <div class="w-14 h-14 rounded-full border-2 border-indigo-400 bg-indigo-900 overflow-hidden shadow-[0_0_10px_rgba(99,102,241,0.3)]">
                                        <img src="${avatar}" class="w-full h-full object-cover">
                                    </div>
                                </div>
                                <div>
                                    <h3 class="font-bold text-white text-lg">${user.full_name}</h3>
                                    <p class="text-xs text-indigo-300 font-bold">${user.class_name || 'Tidak ada kelas'}</p>
                                </div>
                            </div>
                            <div class="text-right">
                                <p class="text-xs text-yellow-500 font-bold uppercase tracking-wider mb-1">Total XP</p>
                                <p class="text-2xl font-black text-yellow-400 drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]">${user.total_xp || 0}</p>
                            </div>
                        </div>
                    `;
                });

            } catch(e) {
                console.error(e);
                document.getElementById('loadingIndicatorLB').innerHTML = `<p class="text-red-500">Error: ${e.message}</p>`;
            }
        }

</script>
</body>

</html>