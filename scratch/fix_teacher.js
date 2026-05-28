const fs = require('fs');
let html = fs.readFileSync('teacher.html', 'utf8');

// 1. Replace all calls to the faulty/unsupported card renderer with the working circle renderer
html = html.replace(/fetchAndRenderClassesForTeacher\(\)/g, "fetchClasses()");

// 2. Fix leaderboard queries to use the correct View 'leaderboard'
const oldLbQuery = "let query = supabaseClient.from('profiles').select('id, full_name, total_xp, class_name, avatar_url, role').eq('role', 'student').order('total_xp', { ascending: false }).limit(50);";
const newLbQuery = "let query = supabaseClient.from('leaderboard').select('user_id, full_name, total_xp, class_name').order('total_xp', { ascending: false }).limit(50);";

const oldLbQueryClass = "query = supabaseClient.from('profiles').select('id, full_name, total_xp, class_name, avatar_url, role').eq('role', 'student').not('class_name', 'is', null).order('total_xp', { ascending: false }).limit(50);";
const newLbQueryClass = "query = supabaseClient.from('leaderboard').select('user_id, full_name, total_xp, class_name').not('class_name', 'is', null).order('total_xp', { ascending: false }).limit(50);";

html = html.replace(oldLbQuery, newLbQuery);
html = html.replace(oldLbQueryClass, newLbQueryClass);

// The avatar was generated using `user.avatar_url || ...`. Since leaderboard doesn't have avatar_url, we just let it fall back:
html = html.replace("const avatar = user.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.full_name}`;", "const avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${user.full_name}`;");

fs.writeFileSync('teacher.html', html);
console.log("Patched successfully!");
