const fs = require('fs');
let html = fs.readFileSync('teacher.html', 'utf8');

const regex = /\/\/ Download CSV Logic[\s\S]*?document\.getElementById\('downloadCsvBtn'\)[\s\S]*?btnText\.innerText = "Download CSV";\s*\}\s*\n\s*\}/;
if (regex.test(html)) {
    html = html.replace(regex, '');
    fs.writeFileSync('teacher.html', html);
    console.log("Removed download CSV logic.");
} else {
    console.log("Could not find download CSV logic regex.");
    // Fallback: search manually
    const startIdx = html.indexOf('// Download CSV Logic');
    if (startIdx !== -1) {
        let endIdx = html.indexOf('btnText.innerText = "Download CSV";', startIdx);
        if (endIdx !== -1) {
            endIdx = html.indexOf('});', endIdx) + 3;
            html = html.substring(0, startIdx) + html.substring(endIdx);
            fs.writeFileSync('teacher.html', html);
            console.log("Removed using fallback method.");
        }
    }
}
