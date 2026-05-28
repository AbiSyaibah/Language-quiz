const https = require('https');
const fs = require('fs');

async function getBase64FromUrl(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        // Handle Redirect
        https.get(res.headers.location, (res2) => {
          const chunks = [];
          res2.on('data', chunk => chunks.push(chunk));
          res2.on('end', () => {
            const buffer = Buffer.concat(chunks);
            resolve('data:audio/mp3;base64,' + buffer.toString('base64'));
          });
        }).on('error', reject);
      } else {
        const chunks = [];
        res.on('data', chunk => chunks.push(chunk));
        res.on('end', () => {
          const buffer = Buffer.concat(chunks);
          resolve('data:audio/mp3;base64,' + buffer.toString('base64'));
        });
      }
    }).on('error', reject);
  });
}

async function main() {
  try {
    console.log('Downloading audioBenar...');
    const b64Benar = await getBase64FromUrl('https://drive.google.com/uc?export=download&id=18j0Lhy_6xqMH8cqRG5P85kM9by6Lb9eo');
    console.log('Downloading audioSalah...');
    const b64Salah = await getBase64FromUrl('https://drive.google.com/uc?export=download&id=1hjpFXjktmaIO0rWjbhUsxEouRX14Pvav');

    console.log('Audio downloaded. Editing student.html...');
    const htmlPath = 'student.html';
    let html = fs.readFileSync(htmlPath, 'utf8');

    // Replace audio lines
    html = html.replace(/const audioBenar = new Audio\([^)]+\);/, `const audioBenar = new Audio('${b64Benar}');`);
    html = html.replace(/const audioSalah = new Audio\([^)]+\);/, `const audioSalah = new Audio('${b64Salah}');`);

    fs.writeFileSync(htmlPath, html);
    console.log('Done! student.html has been updated with embedded Base64 audio.');
  } catch (err) {
    console.error('Error:', err);
  }
}

main();
