const fs = require('fs');
let html = fs.readFileSync('teacher.html', 'utf8');

// Fix 1: Add profile upsert on DOMContentLoaded
const oldDomLoad = `        window.addEventListener('DOMContentLoaded', async () => {
            const { data: { session } } = await supabaseClient.auth.getSession();
            if (session) {
                // Check if role is teacher? For simplicity, we just assume they are or enforce it later.
                currentTeacher = session.user;
                document.getElementById('authSection').classList.add('hidden');`;

const newDomLoad = `        window.addEventListener('DOMContentLoaded', async () => {
            const { data: { session } } = await supabaseClient.auth.getSession();
            if (session) {
                currentTeacher = session.user;
                // Auto-fix missing profile for existing accounts
                await supabaseClient.from('profiles').upsert({
                    id: session.user.id,
                    email: session.user.email,
                    full_name: session.user.user_metadata?.full_name || session.user.email.split('@')[0],
                    role: 'teacher'
                }, { onConflict: 'id', ignoreDuplicates: true });
                
                document.getElementById('authSection').classList.add('hidden');`;

html = html.replace(oldDomLoad, newDomLoad);

// Fix 2: Change update() to upsert() in register
const oldReg = `                const { error: profileError } = await supabaseClient.from('profiles').update({
                    full_name: name,
                    role: 'teacher'
                }).eq('id', data.user.id);`;

const newReg = `                const { error: profileError } = await supabaseClient.from('profiles').upsert({
                    id: data.user.id,
                    email: email,
                    full_name: name,
                    role: 'teacher'
                });`;

html = html.replace(oldReg, newReg);

fs.writeFileSync('teacher.html', html);
console.log("Patched teacher.html foreign key issue.");
