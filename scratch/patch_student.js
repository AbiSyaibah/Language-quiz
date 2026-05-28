const fs = require('fs');
let html = fs.readFileSync('student.html', 'utf8');

// 1. Remove background divs
html = html.replace('<div class="bg-jungle" id="bgImageLayer"></div>', '');
html = html.replace('<div class="bg-overlay"></div>', '');

// 2. Add space-bg class and space-bg CSS
html = html.replace('class="min-h-screen text-gray-100 flex flex-col selection:bg-blue-500 overflow-x-hidden relative"', 'class="min-h-screen text-gray-100 flex flex-col selection:bg-blue-500 overflow-x-hidden relative space-bg"');

// Inject the space-bg CSS before closing style tag if it doesn't exist
if (!html.includes('.space-bg {')) {
    html = html.replace('</style>', `
        .space-bg {
            background: radial-gradient(circle at 50% 0%, #1e1b4b, #0f172a 40%, #000000 100%);
            background-attachment: fixed;
        }
    </style>`);
}

// 3. Change Font
html = html.replace(/<link[^>]*href="[^"]*Nunito[^"]*"[^>]*>/g, '');
html = html.replace("font-family: 'Nunito', sans-serif;", "font-family: 'Inter', system-ui, sans-serif;");

// 4. Add 'Return to Dashboard' button
const oldEnd = `                </div>
            </div>
        </div>
    </div>

    <script>`;

const newEnd = `                </div>
            </div>
            
            <button onclick="window.location.href='journey.html'" class="w-full mt-6 font-extrabold py-4 rounded-2xl text-xl chunky-btn bg-gray-700 !border-gray-900 !border-b-black hover:bg-gray-600 uppercase tracking-widest text-white shadow-lg transform transition-transform hover:scale-105">
                🏠 Kembali ke Dasbor
            </button>
        </div>
    </div>

    <script>`;

html = html.replace(oldEnd, newEnd);

fs.writeFileSync('student.html', html);
console.log("Patched student.html successfully.");
