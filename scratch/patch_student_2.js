const fs = require('fs');
let html = fs.readFileSync('student.html', 'utf8');

// 1. Grid layout
html = html.replace('id="optionsContainer" class="flex flex-col gap-3 sm:gap-4 w-full"', 'id="optionsContainer" class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 w-full"');

// 2. Option default style
html = html.replace(
    "btn.className = 'w-full flex items-center p-4 sm:p-5 text-lg font-bold chunky-btn chunky-dark relative z-10 gap-4 text-left';",
    "btn.className = 'w-full flex items-center p-4 sm:p-5 text-lg font-bold glass-panel hover:bg-indigo-500/20 hover:border-indigo-400 border border-white/10 transition-colors shadow-md rounded-2xl bg-white/5 relative z-10 gap-4 text-left group';"
);

// 3. Option label Div
html = html.replace(
    "labelDiv.className = 'opt-label w-10 h-10 shrink-0 bg-[rgba(255,255,255,0.1)] border border-[rgba(255,255,255,0.2)] rounded-xl flex items-center justify-center font-black text-gray-300 shadow-inner text-xl';",
    "labelDiv.className = 'opt-label w-10 h-10 shrink-0 bg-white/10 border border-white/20 group-hover:bg-indigo-500/40 group-hover:text-white transition-colors rounded-xl flex items-center justify-center font-black text-gray-300 shadow-inner text-xl';"
);

// 4. Correct style
html = html.replace(
    "btnElem.classList.remove('chunky-dark');\n                btnElem.classList.add('chunky-green-outline');",
    "btnElem.className = 'w-full flex items-center p-4 sm:p-5 text-lg font-bold relative z-10 gap-4 text-left bg-emerald-500/20 border-2 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)] rounded-2xl text-white group';"
);

// 5. Correct feedback bar
html = html.replace(
    "feedbackBar.className = 'fixed bottom-0 left-0 right-0 bg-[#58cc02] p-6 pb-8 transform translate-y-0 transition-transform duration-300 z-50 rounded-t-3xl border-t-4 border-[#78e000] shadow-[0_-10px_40px_rgba(88,204,2,0.4)]';",
    "feedbackBar.className = 'fixed bottom-0 left-0 right-0 bg-emerald-600 p-6 pb-8 transform translate-y-0 transition-transform duration-300 z-50 rounded-t-3xl border-t-4 border-emerald-400 shadow-[0_-10px_40px_rgba(16,185,129,0.4)]';"
);

// 6. Correct btn
html = html.replace(
    "continueBtn.className = 'w-full font-extrabold py-4 rounded-2xl text-xl chunky-btn bg-white !text-[#58cc02] !border-[#e5e7eb] !border-b-[#d1d5db] hover:bg-gray-50 uppercase tracking-widest transition-colors mt-4 relative z-20 shadow-lg';",
    "continueBtn.className = 'w-full font-extrabold py-4 rounded-2xl text-xl chunky-btn bg-white !text-emerald-600 !border-gray-200 !border-b-gray-300 hover:bg-gray-50 uppercase tracking-widest transition-colors mt-4 relative z-20 shadow-lg';"
);

// 7. Incorrect style
html = html.replace(
    "btnElem.classList.remove('chunky-dark');\n                btnElem.classList.add('chunky-red-outline');",
    "btnElem.className = 'w-full flex items-center p-4 sm:p-5 text-lg font-bold relative z-10 gap-4 text-left bg-red-500/20 border-2 border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)] rounded-2xl text-white group';"
);

// 8. Incorrect feedback bar
html = html.replace(
    "feedbackBar.className = 'fixed bottom-0 left-0 right-0 bg-[#ff4b4b] p-6 pb-8 transform translate-y-0 transition-transform duration-300 z-50 rounded-t-3xl border-t-4 border-[#ff6b6b] shadow-[0_-10px_40px_rgba(255,75,75,0.4)]';",
    "feedbackBar.className = 'fixed bottom-0 left-0 right-0 bg-red-600 p-6 pb-8 transform translate-y-0 transition-transform duration-300 z-50 rounded-t-3xl border-t-4 border-red-400 shadow-[0_-10px_40px_rgba(239,68,68,0.4)]';"
);

// 9. Incorrect btn
html = html.replace(
    "continueBtn.className = 'w-full font-extrabold py-4 rounded-2xl text-xl chunky-btn bg-white !text-[#ff4b4b] !border-[#e5e7eb] !border-b-[#d1d5db] hover:bg-gray-50 uppercase tracking-widest transition-colors mt-4 relative z-20 shadow-lg';",
    "continueBtn.className = 'w-full font-extrabold py-4 rounded-2xl text-xl chunky-btn bg-white !text-red-600 !border-gray-200 !border-b-gray-300 hover:bg-gray-50 uppercase tracking-widest transition-colors mt-4 relative z-20 shadow-lg';"
);

// 10. Bypass logic
const oldInit = `                if (session) {
                    welcomeDesc.innerHTML = \`Welcome back, <span class="text-[#1cb0f6] font-black">\${studentName}</span>!\`;
                    loadingDiv.classList.add('hidden');
                    authContainer.classList.remove('hidden');
                    
                    document.getElementById('authContainer').innerHTML = \`
                        <button id="quickStartBtn" class="w-full py-4 font-extrabold text-xl chunky-btn bg-[#1cb0f6] !border-[#1899d6] !border-b-[#147eb1] text-white rounded-xl mb-4 hover:bg-[#14ccf9]">Start Quiz Now</button>
                        <button onclick="window.location.href='journey.html'" class="w-full py-2 font-bold text-sm text-yellow-400 hover:text-white underline text-center transition-colors mb-2">🔙 Kembali ke Perjalanan</button>
                        <button id="logoutBtn" class="w-full py-2 font-bold text-sm text-gray-400 hover:text-white underline text-center transition-colors">Ganti Akun (Logout)</button>
                    \`;
                    document.getElementById('quickStartBtn').addEventListener('click', startActualQuiz);
                    document.getElementById('logoutBtn').addEventListener('click', async () => {
                        await supabaseClient.auth.signOut();
                        window.location.href = "index.html";
                    });
                } else {`;
const newInit = `                if (session) {
                    startActualQuiz();
                } else {`;

html = html.replace(oldInit, newInit);

fs.writeFileSync('student.html', html);
console.log("Patched successfully!");
