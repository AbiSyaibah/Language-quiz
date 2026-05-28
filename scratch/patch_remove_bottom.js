const fs = require('fs');
let html = fs.readFileSync('l:/Vibe Code/mbaktan/teacher.html', 'utf8');

// 1. Remove the bottom grid HTML
const bottomGridStart = '<!-- MANAGE CLASSES & DOWNLOADS SECTION (Bottom of main area) -->';
const bottomGridEnd = '<!-- LEADERBOARD SECTION (SPA) -->';

if (html.includes(bottomGridStart) && html.includes(bottomGridEnd)) {
    const sectionToRemove = html.substring(
        html.indexOf(bottomGridStart),
        html.indexOf(bottomGridEnd)
    );
    html = html.replace(sectionToRemove, '');
}

// 2. Remove the sectionClasses navigation logic
html = html.replace("const sectionClasses = document.querySelector('.grid.grid-cols-1.md\\\\:grid-cols-2');", "");
html = html.replace("if(sectionClasses) sectionClasses.classList.remove('hidden');", "");
html = html.replace("if(sectionClasses) sectionClasses.classList.add('hidden');", "");
// In case it used a different format
html = html.replace("const sectionClasses = document.querySelector('.grid.grid-cols-1.md\\:grid-cols-2');", "");

// 3. Update the Add Class Button behavior
html = html.replace("onclick=\"document.getElementById('newClassInput').focus()\"", "onclick=\"createNewClass()\"");

const createClassJS = `
        async function createNewClass() {
            const className = prompt("Masukkan nama kelas baru:");
            if (!className) return;
            
            const { data, error } = await supabaseClient.from('classes').insert({ name: className });
            if (error) {
                alert("Gagal menambahkan kelas: " + error.message);
            } else {
                alert("Kelas berhasil ditambahkan!");
                fetchClasses();
            }
        }
`;
html = html.replace("let selectedClassId = null;", createClassJS + "\n        let selectedClassId = null;");

// 4. Update \`.view-results\` to trigger download CSV directly
const oldViewResults = `                // View Results
                clone.querySelector('.view-results').addEventListener('click', (e) => {
                    const id = e.target.dataset.id;
                    document.getElementById('quizIdInput').value = id;
                    document.getElementById('quizIdInput').scrollIntoView({behavior: 'smooth'});
                    document.getElementById('quizIdInput').focus();
                });`;

const newViewResults = `                // View Results (Download CSV)
                clone.querySelector('.view-results').addEventListener('click', async (e) => {
                    const id = e.target.dataset.id;
                    const btn = e.target;
                    const originalText = btn.innerHTML;
                    btn.innerHTML = "⏳ Mengunduh...";
                    btn.disabled = true;

                    try {
                        const { data, error } = await supabaseClient
                            .from('quiz_attempts')
                            .select('*, profiles(full_name, email)')
                            .eq('quiz_id', id)
                            .order('created_at', { ascending: false });

                        if (error) throw error;
                        if (!data || data.length === 0) throw new Error("Belum ada respons untuk kuis ini.");

                        const headers = ["Tanggal", "Nama Siswa", "Email", "Skor", "Total Soal", "XP Didapat", "Gacha"];
                        let csvContent = headers.join(",") + "\\n";

                        data.forEach(row => {
                            const date = new Date(row.created_at).toLocaleString('id-ID').replace(/,/g, '');
                            const name = row.profiles?.full_name || "Unknown";
                            const email = row.profiles?.email || "Unknown";
                            const score = row.score;
                            const total = row.total_questions;
                            const xp = row.xp_earned;
                            const gacha = row.gacha_awarded || "-";

                            const line = \`"\${date}","\${name}","\${email}","\${score}","\${total}","\${xp}","\${gacha}"\`;
                            csvContent += line + "\\n";
                        });

                        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                        const url = URL.createObjectURL(blob);
                        const link = document.createElement("a");
                        link.setAttribute("href", url);
                        link.setAttribute("download", \`Hasil_Quiz_\${id.substring(0, 8)}.csv\`);
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);

                    } catch (err) {
                        alert(err.message);
                    } finally {
                        btn.innerHTML = originalText;
                        btn.disabled = false;
                    }
                });`;

html = html.replace(oldViewResults, newViewResults);

// Alternative oldViewResults if indent differs:
const regexOldView = /\/\/\s*View Results\s*clone\.querySelector\('\.view-results'\)[\s\S]*?focus\(\);\s*\}\);/;
html = html.replace(regexOldView, newViewResults);


// 5. Remove the old Add Class logic
const regexAddClass = /document\.getElementById\('addClassBtn'\)\.addEventListener\('click', async \(\) => \{[\s\S]*?fetchClasses\(\);\s*\}\);/;
html = html.replace(regexAddClass, "");

// 6. Remove old download CSV logic
const regexDownloadCSV = /\/\/ Download CSV Logic[\s\S]*?btnText\.innerText = "Download CSV";\s*\}\);\s*/;
html = html.replace(regexDownloadCSV, "");

fs.writeFileSync('l:/Vibe Code/mbaktan/teacher.html', html);
console.log("Teacher dashboard patched directly.");
