
        window.onerror = function (msg, url, line) {
            console.error("Error: " + msg + "\nurl: " + url + "\nline: " + line);
        };
        window.onunhandledrejection = function (event) {
            console.error("PROMISE ERROR:", event.reason);
        };
        MathJax = {
            tex: { inlineMath: [['$', '$'], ['\\(', '\\)']], displayMath: [['$$', '$$'], ['\\[', '\\]']] },
            startup: { typeset: false }
        };
    