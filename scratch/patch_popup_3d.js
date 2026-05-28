const fs = require('fs');
let html = fs.readFileSync('student.html', 'utf8');

// 1. Inject CSS
const cssToInject = `
        .text-3d-correct {
            color: #4ade80;
            text-shadow:
                0 1px 0 #22c55e,
                0 2px 0 #16a34a,
                0 3px 0 #15803d,
                0 4px 0 #166534,
                0 5px 0 #14532d,
                0 6px 1px rgba(0,0,0,0.1),
                0 0 5px rgba(0,0,0,0.1),
                0 1px 3px rgba(0,0,0,0.3),
                0 3px 5px rgba(0,0,0,0.2),
                0 5px 10px rgba(0,0,0,0.25),
                0 10px 10px rgba(0,0,0,0.2),
                0 20px 20px rgba(0,0,0,0.15);
        }

        @keyframes popup-3d {
            0% { transform: scale(0.3) translateY(100px) rotateX(-30deg); opacity: 0; }
            50% { transform: scale(1.1) translateY(-20px) rotateX(15deg); opacity: 1; }
            70% { transform: scale(0.95) translateY(5px) rotateX(10deg); opacity: 1; }
            100% { transform: scale(1) translateY(0) rotateX(15deg); opacity: 1; }
        }
        
        .animate-popup-3d {
            animation: popup-3d 0.7s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
            transform-style: preserve-3d;
        }
`;

if (!html.includes('.text-3d-correct')) {
    html = html.replace('</style>', cssToInject + '\n    </style>');
}

// 2. Inject DOM element
const domToInject = `
    <!-- 3D Popup Overlay -->
    <div id="popup3DOverlay" class="fixed inset-0 flex items-center justify-center pointer-events-none z-[100] hidden perspective-[1000px]">
        <div id="popup3DText" class="text-6xl md:text-8xl font-black uppercase tracking-widest text-3d-correct drop-shadow-2xl">
            CORRECT!
        </div>
    </div>
`;
if (!html.includes('id="popup3DOverlay"')) {
    html = html.replace('<!-- STATE 3: Completion -->', domToInject + '\n    <!-- STATE 3: Completion -->');
}

// 3. Inject JS in handleAnswer
const handleAnswerHook = `playSound('correct');`;
const handleAnswerReplacement = `playSound('correct');
                
                // Trigger 3D Popup
                const popupOverlay = document.getElementById('popup3DOverlay');
                const popupText = document.getElementById('popup3DText');
                popupOverlay.classList.remove('hidden');
                popupText.classList.remove('animate-popup-3d');
                void popupText.offsetWidth; // force reflow
                popupText.classList.add('animate-popup-3d');
`;
if (!html.includes('popupOverlay.classList.remove')) {
    html = html.replace(handleAnswerHook, handleAnswerReplacement);
}

// 4. Inject JS in loadQuestion
const loadQuestionHook = `currentQuestionAnswered = false;`;
const loadQuestionReplacement = `currentQuestionAnswered = false;
            const popupOverlay = document.getElementById('popup3DOverlay');
            if(popupOverlay) popupOverlay.classList.add('hidden');
`;
if (!html.includes(`if(popupOverlay) popupOverlay.classList.add('hidden');`)) {
    html = html.replace(loadQuestionHook, loadQuestionReplacement);
}

fs.writeFileSync('student.html', html);
console.log("3D Popup injected successfully!");
