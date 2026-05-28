const fs = require('fs');
let html = fs.readFileSync('l:/Vibe Code/mbaktan/teacher.html', 'utf8');

const oldFetchClasses = `        async function fetchClasses() {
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
        }`;

const newFetchClasses = `        async function fetchClasses() {
            if (!currentTeacher) return;
            const loadingInd = document.getElementById('classLoadingIndicator');
            loadingInd.classList.remove('hidden');
            loadingInd.innerText = "Memuat kelas...";
            loadingInd.className = "text-blue-400 animate-pulse font-bold";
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
                loadingInd.innerText = "Error memuat kelas: " + err.message;
                loadingInd.className = "text-red-500 font-bold";
                loadingInd.classList.remove('animate-pulse');
            }
        }`;

// Replace using string replacement
if (html.includes(oldFetchClasses)) {
    html = html.replace(oldFetchClasses, newFetchClasses);
    fs.writeFileSync('l:/Vibe Code/mbaktan/teacher.html', html);
    console.log("Patched fetchClasses to show error on UI.");
} else {
    // If exact match fails, use regex
    const regex = /async function fetchClasses\(\) \{[\s\S]*?console\.error\("Failed to fetch classes:", err\);\s*\}\s*\}/;
    if (regex.test(html)) {
        html = html.replace(regex, newFetchClasses);
        fs.writeFileSync('l:/Vibe Code/mbaktan/teacher.html', html);
        console.log("Patched fetchClasses via regex.");
    } else {
        console.log("Could not find fetchClasses to patch.");
    }
}
