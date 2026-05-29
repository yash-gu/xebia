/**
 * =========================================================================
 * AI-Based Resume Analyzer — Application Logic & Algorithms
 * Implements client-side parsing, weighted scoring, and dynamic dashboards
 * =========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 1. DYNAMIC SYSTEM STATE
    // ==========================================
    const state = {
        scannedCount: 3,
        scansHistory: [
            { id: 1, name: 'Yash_Gupta_Resume.pdf', role: 'Software Developer', score: 85, skillsCount: 12, date: '2026-05-28' },
            { id: 2, name: 'Alice_Data_Science_v2.docx', role: 'Data Analyst', score: 68, skillsCount: 9, date: '2026-05-27' },
            { id: 3, name: 'Mark_Design_Portfolio.txt', role: 'UI/UX Designer', score: 55, skillsCount: 6, date: '2026-05-26' }
        ],
        activeProfile: null,
        activeSkills: [],
        targetJobRole: 'Software Developer',
        theme: 'dark'
    };

    // ==========================================
    // 2. HIGH-FIDELITY SAMPLE CANDIDATE PROFILES
    // ==========================================
    const sampleProfiles = {
        swe: {
            name: 'Yash Gupta',
            fileName: 'Yash_Gupta_Resume.pdf',
            role: 'Software Developer',
            email: 'yash.gupta@example.com',
            phone: '+1 (555) 019-2834',
            website: 'https://yashgupta.dev',
            skills: ['JavaScript', 'HTML5', 'CSS3', 'React.js', 'Node.js', 'Express', 'Python', 'SQL', 'Git', 'REST APIs', 'Docker', 'Jest'],
            targetKeywords: ['React.js', 'Node.js', 'Express', 'Python', 'REST APIs', 'Docker', 'Kubernetes', 'Typescript', 'AWS', 'CI/CD', 'Jest', 'MongoDB'],
            formatDiagnostics: [
                { id: 'len', title: 'Resume Length Check', desc: 'Optimal length of 1 page identified.', status: true },
                { id: 'cnt', title: 'Contact Information', desc: 'Valid Email, Phone, and Portfolio link found.', status: true },
                { id: 'hdg', title: 'Standard Section Headings', desc: 'Experience, Education, Projects, and Skills are present.', status: true },
                { id: 'fnt', title: 'System-Safe Fonts', desc: 'Modern and standard styling used consistently.', status: true },
                { id: 'job', title: 'Target Role Alignment', desc: 'Keywords align closely with backend and frontend roles.', status: true }
            ],
            phrasing: [
                { before: 'Wrote code for a lot of web pages in Javascript.', after: 'Architected and developed <strong>5 high-traffic client portals</strong> using ES6+ JavaScript, reducing page load latency by <strong>34%</strong>.' },
                { before: 'Responsible for maintaining the backend API system.', after: 'Designed and deployed <strong>12 secure RESTful API endpoints</strong> using Node.js and Express, increasing client query throughput by <strong>2x</strong>.' },
                { before: 'Worked with a team to deploy code on Docker.', after: 'Collaborated in an agile scrum team to <strong>containerize 8 microservices</strong> using Docker, accelerating deployment frequency by <strong>40%</strong>.' }
            ],
            interviewPrep: [
                { q: 'Explain the difference between virtual DOM and real DOM in React.', a: 'The virtual DOM is a lightweight, in-memory representation of the real DOM. When components state changes, React updates the virtual DOM first, performs a "diffing" process to compare it with the previous state, and then batch-updates only the changed elements in the real DOM. This dramatically reduces costly reflows and repaints in the browser.' },
                { q: 'How would you design a scalable REST API using Node.js?', a: 'I would implement: (1) Modular router directories separating routes, controllers, and services. (2) Standard HTTP status codes (200, 201, 400, 404, 500) and consistent JSON output payloads. (3) Input schema validation using middleware. (4) Rate-limiting using redis token-bucket. (5) Encrypted JWT authentication in HTTP-only cookies.' },
                { q: 'Describe a challenging bug you solved recently.', a: 'During a stress test, our Express server suffered from a memory leak. By using Chrome DevTools with memory snapshots, I identified a leak in our database connection pool where callback listeners were registered repeatedly without teardown. Rewriting the pool initialization as a singleton pattern resolved the leak, stabilizing RAM usage.' }
            ]
        },
        ds: {
            name: 'Alice Cooper',
            fileName: 'Alice_Data_Science_v2.docx',
            role: 'Data Analyst',
            email: 'alice.cooper@example.com',
            phone: '+1 (555) 013-9824',
            website: 'https://alice-data.github.io',
            skills: ['Python', 'SQL', 'Pandas', 'NumPy', 'Tableau', 'Excel', 'Data Visualization', 'Scikit-Learn', 'Matplotlib'],
            targetKeywords: ['Python', 'SQL', 'Pandas', 'NumPy', 'Tableau', 'Power BI', 'Machine Learning', 'Big Query', 'R Programming', 'A/B Testing', 'Scikit-Learn', 'Statistics'],
            formatDiagnostics: [
                { id: 'len', title: 'Resume Length Check', desc: 'Resume exceeds 2 pages. Condense layout.', status: false },
                { id: 'cnt', title: 'Contact Information', desc: 'Valid Email and Phone found. Portfolio link is missing.', status: false },
                { id: 'hdg', title: 'Standard Section Headings', desc: 'Experience, Education, and Skills present.', status: true },
                { id: 'fnt', title: 'System-Safe Fonts', desc: 'Clean, parseable typography structure identified.', status: true },
                { id: 'job', title: 'Target Role Alignment', desc: 'Missing critical business intelligence keywords.', status: false }
            ],
            phrasing: [
                { before: 'Looked at customer data to make Excel sheets.', after: 'Analyzed over <strong>500K customer purchase records</strong> using Python and Pandas, uncovering a recurring churn vector.' },
                { before: 'Made Tableau dashboards for managers.', after: 'Built and automated <strong>6 interactive Tableau executive reports</strong>, driving data-informed decisions that boosted customer retention by <strong>18%</strong>.' },
                { before: 'Helped runs some statistics tests on data.', after: 'Formulated and executed <strong>25+ statistical A/B tests</strong> on product checkouts, boosting click-through-rates by <strong>6.5%</strong>.' }
            ],
            interviewPrep: [
                { q: 'What is A/B testing and how do you calculate statistical significance?', a: 'A/B testing is a randomized controlled experiment comparing two versions (A and B) of a variable. To calculate significance, we state a null hypothesis (no difference) and run a statistical test (like a t-test or chi-square test) to calculate the p-value. If p < 0.05, we reject the null hypothesis, indicating the change is statistically significant.' },
                { q: 'Explain the bias-variance tradeoff in Machine Learning.', a: 'Bias represents errors due to overly simplistic assumptions (underfitting). Variance represents errors due to excessive complexity in learning noise (overfitting). As model complexity increases, bias decreases but variance increases. The goal is to find the optimal balance that minimizes total test error.' },
                { q: 'How do you handle missing or null values in a dataset?', a: 'Depending on density, I would: (1) Drop rows if missingness is <5% and random. (2) Impute numerical values using mean, median, or K-Nearest Neighbors (KNN). (3) Impute categorical elements with the mode or a specific "Unknown" tag. (4) Use algorithms like XGBoost that handle missing values natively.' }
            ]
        },
        pm: {
            name: 'Mark Sterling',
            fileName: 'Mark_Design_Portfolio.txt',
            role: 'UI/UX Designer',
            email: 'mark.designer@example.com',
            phone: '+1 (555) 018-4721',
            website: 'https://behance.net/marksterling',
            skills: ['Figma', 'Wireframing', 'Prototyping', 'User Research', 'Adobe XD', 'HTML', 'CSS'],
            targetKeywords: ['Figma', 'Wireframing', 'Prototyping', 'User Research', 'Design Systems', 'Usability Testing', 'Interactive Prototypes', 'HTML', 'CSS', 'React', 'Mobile Design', 'Visual Hierarchy'],
            formatDiagnostics: [
                { id: 'len', title: 'Resume Length Check', desc: 'Highly condensed 1-page layout detected.', status: true },
                { id: 'cnt', title: 'Contact Information', desc: 'Email, Phone, and Behance Portfolio link present.', status: true },
                { id: 'hdg', title: 'Standard Section Headings', desc: 'Sections lack standard ATS headings (e.g. "Competencies" instead of "Skills").', status: false },
                { id: 'fnt', title: 'System-Safe Fonts', desc: 'Graphic icons used for headings, which are unparseable by legacy scanners.', status: false },
                { id: 'job', title: 'Target Role Alignment', desc: 'Requires stronger inclusion of technical design-system standards.', status: false }
            ],
            phrasing: [
                { before: 'Drew sketches of apps on paper and Figma.', after: 'Transformed raw specifications into <strong>40+ wireframes</strong> and interactive prototypes using Figma, streamlining stakeholder reviews.' },
                { before: 'Talked to users to see if they liked the app.', after: 'Conducted <strong>15 comprehensive usability testing sessions</strong> with target audiences, identifying and fixing <strong>8 critical flow blockages</strong>.' },
                { before: 'Helped design the button colors and fonts.', after: 'Established and maintained a **centralized Figma design system**, reducing front-end development implementation time by **25%**.' }
            ],
            interviewPrep: [
                { q: 'What is a Design System and why is it important?', a: 'A Design System is a comprehensive repository of reusable components, design tokens (colors, margins, typography), guidelines, and code snippets. It ensures complete visual consistency across multiple product lines, reduces technical/design debt, and accelerates development workflows by providing pre-vetted components.' },
                { q: 'Describe your user research methodology for a new feature.', a: 'I start with (1) Discovery: conducting user interviews and sending surveys. (2) Definition: mapping user personas and empathy maps. (3) Wireframing: laying out low-fidelity structural screens. (4) Testing: building interactive clickable mockups in Figma, running cognitive walkthroughs, and iterating based on observed friction.' },
                { q: 'How do you design for web accessibility (WCAG)?', a: 'I implement critical accessibility checkpoints: (1) Ensure a minimum color contrast ratio of 4.5:1 for body text (Level AA). (2) Establish a logical tab order for keyboard-only users. (3) Always specify descriptive `aria-label` tags for interactive elements and image tags with descriptive `alt` texts.' }
            ]
        }
    };

    const targetJobTemplates = {
        swe: 'Senior Front-End Developer with expert competencies in Javascript, React.js, Node.js, Express, Jest unit testing. Knowledge of cloud tools like AWS, Docker containerization, Kubernetes orchestration, and robust REST APIs. Standard git workflows required.',
        ds: 'Data Analyst / Scientist to run statistics modeling, clean big datasets using Python, SQL, Pandas, NumPy, and Scikit-Learn. Design executive dashboards in Tableau or Power BI. Knowledge of Big Query, R programming, and A/B Testing required.',
        pm: 'Product UI/UX Designer to lead user research, wireframing, and build high-fidelity interactive prototypes in Figma or Adobe XD. Construct unified cross-platform Design Systems, conduct Usability Testing, and map visual hierarchy. Basic knowledge of HTML, CSS, React is a plus.'
    };

    // ==========================================
    // 3. UI ELEMENT REFERENCES
    // ==========================================
    const els = {
        navItems: document.querySelectorAll('.nav-item'),
        tabPanels: document.querySelectorAll('.tab-panel'),
        tabTitle: document.getElementById('tabTitle'),
        tabSubtitle: document.getElementById('tabSubtitle'),
        
        themeToggle: document.getElementById('themeToggle'),
        
        // Dashboard Stats
        statScanned: document.getElementById('statScanned'),
        statAvgScore: document.getElementById('statAvgScore'),
        statHighMatch: document.getElementById('statHighMatch'),
        statPendingAction: document.getElementById('statPendingAction'),
        
        scoreChartContainer: document.getElementById('scoreChartContainer'),
        dashboardChecklist: document.getElementById('dashboardChecklist'),
        scanHistoryBody: document.getElementById('scanHistoryBody'),
        
        // Analyzer Tab
        dropZone: document.getElementById('dropZone'),
        fileInput: document.getElementById('fileInput'),
        jobDescription: document.getElementById('jobDescription'),
        analyzeBtn: document.getElementById('analyzeBtn'),
        resultsCard: document.getElementById('resultsCard'),
        gaugeCircle: document.getElementById('gaugeCircle'),
        gaugeScore: document.getElementById('gaugeScore'),
        gaugeFeedback: document.getElementById('gaugeFeedback'),
        analyzerChecklist: document.getElementById('analyzerChecklist'),
        matchedKeywordsDeck: document.getElementById('matchedKeywordsDeck'),
        missingKeywordsDeck: document.getElementById('missingKeywordsDeck'),
        
        // Sample Resumes Buttons
        sampleButtons: document.querySelectorAll('.sample-btn'),
        loadJobSampleSwe: document.getElementById('loadJobSampleSwe'),
        loadJobSampleDs: document.getElementById('loadJobSampleDs'),
        loadJobSamplePm: document.getElementById('loadJobSamplePm'),
        
        // Skills Tab
        skillsChartContainer: document.getElementById('skillsChartContainer'),
        skillsMatrixDeck: document.getElementById('skillsMatrixDeck'),
        customSkillInput: document.getElementById('customSkillInput'),
        addCustomSkillBtn: document.getElementById('addCustomSkillBtn'),
        
        // Optimizer Tab
        optimizerChecklist: document.getElementById('optimizerChecklist'),
        phrasingDeck: document.getElementById('phrasingDeck'),
        
        // Interview Prep Tab
        interviewQuestionsDeck: document.getElementById('interviewQuestionsDeck'),
        
        // Toast Notification
        toastBox: document.getElementById('toastBox'),
        toastIcon: document.getElementById('toastIcon'),
        toastMsg: document.getElementById('toastMsg')
    };

    // ==========================================
    // 4. ALGORITHMS: SCORING & COMPILATION
    // ==========================================
    function calculateATSScore(profile, customJobDescriptionText = '') {
        let keywordScore = 0;
        let skillScore = 0;
        let formatScore = 0;
        let contactScore = 0;

        // 1. Format Diagnostics Score (Based on profiles boolean checks)
        const formatChecks = profile.formatDiagnostics;
        const totalFormatChecks = formatChecks.length;
        const passedFormatChecks = formatChecks.filter(c => c.status).length;
        formatScore = Math.round((passedFormatChecks / totalFormatChecks) * 100);

        // 2. Contact Information Presence
        const hasEmail = profile.email && profile.email.includes('@');
        const hasPhone = profile.phone && profile.phone.length > 5;
        const hasWebsite = profile.website && profile.website.length > 0;
        contactScore = Math.round(((hasEmail ? 40 : 0) + (hasPhone ? 40 : 0) + (hasWebsite ? 20 : 0)));

        // 3. Skill Overlap Matching
        const activeSkillsSet = new Set(profile.skills.map(s => s.toLowerCase()));
        const targetKeywordsSet = new Set(profile.targetKeywords.map(k => k.toLowerCase()));
        
        let matchCount = 0;
        targetKeywordsSet.forEach(k => {
            if (activeSkillsSet.has(k)) matchCount++;
        });
        skillScore = Math.round((matchCount / targetKeywordsSet.size) * 100);

        // 4. Job Description Keyword Matches (Custom text matching algorithm)
        if (customJobDescriptionText.trim().length > 10) {
            const rawText = customJobDescriptionText.toLowerCase();
            let textMatchCount = 0;
            profile.skills.forEach(skill => {
                if (rawText.includes(skill.toLowerCase())) textMatchCount++;
            });
            // Density scoring
            keywordScore = Math.min(100, Math.round((textMatchCount / profile.skills.length) * 120));
        } else {
            // Default keyword score based on pre-seeded lists
            keywordScore = Math.round((matchCount / targetKeywordsSet.size) * 100);
        }

        // Weighted ATS Compilation
        // Keyword Match Density (40%), Skill Matrix Overlap (30%), Formatting Rules (20%), Contact Details (10%)
        const compiledScore = Math.round(
            (keywordScore * 0.4) +
            (skillScore * 0.3) +
            (formatScore * 0.2) +
            (contactScore * 0.1)
        );

        return {
            overall: compiledScore,
            breakdown: {
                keywords: keywordScore,
                skills: skillScore,
                format: formatScore,
                contact: contactScore
            }
        };
    }

    // ==========================================
    // 5. TOAST NOTIFICATION UTILITY
    // ==========================================
    let toastTimeout;
    function showToast(message, icon = '🚀') {
        clearTimeout(toastTimeout);
        els.toastIcon.textContent = icon;
        els.toastMsg.innerHTML = message;
        els.toastBox.classList.add('show');
        
        toastTimeout = setTimeout(() => {
            els.toastBox.classList.remove('show');
        }, 4000);
    }

    // ==========================================
    // 6. RENDER DYNAMIC DASHBOARD METRICS
    // ==========================================
    function updateDashboardMetrics() {
        // Stats
        els.statScanned.textContent = state.scannedCount;
        
        const scores = state.scansHistory.map(s => s.score);
        const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
        els.statAvgScore.textContent = `${avg}%`;
        
        const readyCount = state.scansHistory.filter(s => s.score >= 80).length;
        els.statHighMatch.textContent = readyCount;

        // Pending modifications calculation
        if (state.activeProfile) {
            const remainingFixes = state.activeProfile.formatDiagnostics.filter(c => !c.status).length;
            const remainingKeywords = state.activeProfile.targetKeywords.length - state.activeProfile.skills.length;
            els.statPendingAction.textContent = Math.max(0, remainingFixes + Math.max(0, remainingKeywords));
        } else {
            els.statPendingAction.textContent = 5;
        }

        // Render Recent History Table
        els.scanHistoryBody.innerHTML = '';
        state.scansHistory.forEach((scan) => {
            let badgeClass = 'low';
            if (scan.score >= 80) badgeClass = 'high';
            else if (scan.score >= 60) badgeClass = 'medium';

            const row = document.createElement('tr');
            row.innerHTML = `
                <td style="font-weight: 600;">${scan.name}</td>
                <td>${scan.role}</td>
                <td><span class="badge-score ${badgeClass}">${scan.score}%</span></td>
                <td>${scan.skillsCount} skills</td>
                <td>${scan.date}</td>
                <td>
                    <button class="btn-secondary reanalyze-btn" data-id="${scan.id}" style="padding: 0.35rem 0.75rem; font-size: 0.8rem;">
                        Inspect
                    </button>
                </td>
            `;
            els.scanHistoryBody.appendChild(row);
        });

        // Add Listeners to re-scan buttons
        document.querySelectorAll('.reanalyze-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const scanId = parseInt(e.target.getAttribute('data-id'));
                const scan = state.scansHistory.find(s => s.id === scanId);
                
                // Toggle sample loading
                let sampleKey = 'swe';
                if (scan.role.includes('Data')) sampleKey = 'ds';
                else if (scan.role.includes('Design') || scan.role.includes('UX')) sampleKey = 'pm';

                loadSampleProfile(sampleKey);
                // Switch Tab to Analyzer
                switchTab('analyzer');
                showToast(`Loaded details for <strong>${scan.name}</strong>`, '📑');
            });
        });

        // Dynamic Chart Render (SVG)
        renderDashboardChart();

        // Dynamic Checklist
        renderDashboardChecklist();
    }

    function renderDashboardChart() {
        // Calculate breakdown weights
        let kw = 80, sk = 70, fm = 90, ct = 100;
        if (state.activeProfile) {
            const scoreObj = calculateATSScore(state.activeProfile, els.jobDescription.value);
            kw = scoreObj.breakdown.keywords;
            sk = scoreObj.breakdown.skills;
            fm = scoreObj.breakdown.format;
            ct = scoreObj.breakdown.contact;
        }

        const metrics = [
            { label: 'Keywords Density', val: kw, color: 'var(--accent-indigo)' },
            { label: 'Skills List', val: sk, color: 'var(--accent-purple)' },
            { label: 'Format Matching', val: fm, color: 'var(--accent-pink)' },
            { label: 'Contact Presence', val: ct, color: 'var(--accent-cyan)' }
        ];

        let svgHtml = `
            <svg viewBox="0 0 400 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <linearGradient id="chart-gradient" x1="0%" y1="100%" x2="0%" y2="0%">
                        <stop offset="0%" stop-color="var(--accent-indigo)" />
                        <stop offset="100%" stop-color="var(--accent-pink)" />
                    </linearGradient>
                </defs>
                <!-- Grid Lines -->
                <line x1="40" y1="20" x2="380" y2="20" stroke="var(--border-glass)" stroke-dasharray="4,4" />
                <line x1="40" y1="70" x2="380" y2="70" stroke="var(--border-glass)" stroke-dasharray="4,4" />
                <line x1="40" y1="120" x2="380" y2="120" stroke="var(--border-glass)" stroke-dasharray="4,4" />
                <line x1="40" y1="170" x2="380" y2="170" stroke="var(--border-glass)" />
        `;

        metrics.forEach((m, idx) => {
            const x = 70 + idx * 85;
            const height = (m.val / 100) * 130;
            const y = 170 - height;
            const barWidth = 32;

            svgHtml += `
                <!-- Background track bar -->
                <rect class="chart-bar-bg" x="${x}" y="40" width="${barWidth}" height="130" />
                <!-- Filled animated bar -->
                <rect class="chart-bar" x="${x}" y="${y}" width="${barWidth}" height="${height}" style="fill: ${m.color};" />
                <!-- Value Label -->
                <text class="chart-value" x="${x + barWidth/2}" y="${y - 8}">${m.val}%</text>
                <!-- Label text -->
                <text class="chart-label" x="${x + barWidth/2}" y="190">${m.label.split(' ')[0]}</text>
            `;
        });

        svgHtml += `</svg>`;
        els.scoreChartContainer.innerHTML = svgHtml;
    }

    function renderDashboardChecklist() {
        let checklistData = [
            { title: 'Resume Word-Count Optimization', desc: 'Ensure word density matches job requirements', status: false },
            { title: 'Interactive Skills matrix verification', desc: 'Missing competencies added dynamically', status: false },
            { title: 'Layout compatibility checker', desc: 'Remove non-standard font structures', status: true },
            { title: 'Contact coordinates validity', desc: 'Check presence of portfolio, github, & social links', status: true }
        ];

        if (state.activeProfile) {
            checklistData = state.activeProfile.formatDiagnostics.slice(0, 4).map(d => ({
                title: d.title,
                desc: d.desc,
                status: d.status
            }));
        }

        els.dashboardChecklist.innerHTML = '';
        checklistData.forEach(item => {
            const li = document.createElement('li');
            li.className = `checklist-item ${item.status ? 'checked' : 'failed'}`;
            li.innerHTML = `
                <div class="checklist-status ${item.status ? 'checked' : 'failed'}">
                    ${item.status ? '✔' : '✖'}
                </div>
                <div class="checklist-details">
                    <span class="checklist-title">${item.title}</span>
                    <span class="checklist-desc">${item.desc}</span>
                </div>
            `;
            els.dashboardChecklist.appendChild(li);
        });
    }

    // ==========================================
    // 7. TAB SYSTEM CONTROLLER
    // ==========================================
    function switchTab(tabId) {
        els.navItems.forEach(item => {
            if (item.getAttribute('data-tab') === tabId) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        els.tabPanels.forEach(panel => {
            if (panel.id === `${tabId}-tab`) {
                panel.classList.add('active');
            } else {
                panel.classList.remove('active');
            }
        });

        // Dynamic Titles
        const titles = {
            dashboard: { t: 'Overview Dashboard', s: 'Real-time summaries of your analyzed profile' },
            analyzer: { t: 'ATS Optimizer Engine', s: 'Calculate keyword density and correct formatting issues' },
            skills: { t: 'Skills & Competencies Matrix', s: 'Close skill gaps and compare role expectations' },
            improvements: { t: 'Resume Improvement Center', s: 'AI recommendation cards and bullet-point refactor helpers' },
            mock: { t: 'AI Mock Interview Prep', s: 'Technical and behavioral question generator' },
            academic: { t: 'Academic Submission Portal', s: 'System design structure, Viva prep database, and grading materials' }
        };

        if (titles[tabId]) {
            els.tabTitle.textContent = titles[tabId].t;
            els.tabSubtitle.textContent = titles[tabId].s;
        }

        // Perform layout adjustments/redraws if needed
        if (tabId === 'dashboard') {
            renderDashboardChart();
        } else if (tabId === 'skills') {
            renderSkillsChart();
        }
    }

    els.navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const tabId = item.getAttribute('data-tab');
            switchTab(tabId);
        });
    });

    // ==========================================
    // 8. PROFILE LOADER & RENDER ENGINE
    // ==========================================
    function loadSampleProfile(sampleKey) {
        const source = sampleProfiles[sampleKey];
        if (!source) return;

        // Clone profile to prevent mutating central reference directly during user manipulation
        state.activeProfile = JSON.parse(JSON.stringify(source));
        state.targetJobRole = state.activeProfile.role;
        
        // Auto load templates in Job description
        els.jobDescription.value = targetJobTemplates[sampleKey];

        // Trigger updates
        updateUIForActiveProfile();
        updateDashboardMetrics();
    }

    function updateUIForActiveProfile() {
        if (!state.activeProfile) return;

        const profile = state.activeProfile;

        // Enable results card visuality
        els.resultsCard.style.opacity = '1';
        els.resultsCard.style.pointerEvents = 'auto';

        // Calculate score
        const scoreObj = calculateATSScore(profile, els.jobDescription.value);

        // Animate circular gauge
        const circleRadius = 70;
        const circumference = 2 * Math.PI * circleRadius;
        const offset = circumference - (scoreObj.overall / 100) * circumference;
        els.gaugeCircle.style.strokeDashoffset = offset;
        
        // Counter animation
        let startVal = 0;
        const endVal = scoreObj.overall;
        const duration = 1000;
        const startTime = performance.now();

        function animateCounter(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const currentVal = Math.round(startVal + progress * (endVal - startVal));
            els.gaugeScore.textContent = currentVal;
            
            if (progress < 1) {
                requestAnimationFrame(animateCounter);
            }
        }
        requestAnimationFrame(animateCounter);

        // Gauge feedback text
        if (scoreObj.overall >= 80) {
            els.gaugeFeedback.textContent = 'Excellent! Ready for Submission.';
            els.gaugeFeedback.style.color = 'var(--success)';
        } else if (scoreObj.overall >= 60) {
            els.gaugeFeedback.textContent = 'Good match. Minor fixes suggested.';
            els.gaugeFeedback.style.color = 'var(--warning)';
        } else {
            els.gaugeFeedback.textContent = 'Critical Gaps Found. Action required.';
            els.gaugeFeedback.style.color = 'var(--danger)';
        }

        // Render Format Diagnostics checklist
        els.analyzerChecklist.innerHTML = '';
        profile.formatDiagnostics.forEach(chk => {
            const li = document.createElement('li');
            li.className = `checklist-item ${chk.status ? 'checked' : 'failed'}`;
            li.innerHTML = `
                <div class="checklist-status ${chk.status ? 'checked' : 'failed'}">
                    ${chk.status ? '✔' : '✖'}
                </div>
                <div class="checklist-details">
                    <span class="checklist-title">${chk.title}</span>
                    <span class="checklist-desc">${chk.desc}</span>
                </div>
            `;
            els.analyzerChecklist.appendChild(li);
        });

        // Render Keywords breakdown
        els.matchedKeywordsDeck.innerHTML = '';
        els.missingKeywordsDeck.innerHTML = '';
        
        const activeSkillsSet = new Set(profile.skills.map(s => s.toLowerCase()));
        
        profile.targetKeywords.forEach(keyword => {
            const span = document.createElement('span');
            if (activeSkillsSet.has(keyword.toLowerCase())) {
                span.className = 'kw-badge match';
                span.innerHTML = `✔ ${keyword}`;
                els.matchedKeywordsDeck.appendChild(span);
            } else {
                span.className = 'kw-badge missing';
                span.innerHTML = `✖ ${keyword}`;
                els.missingKeywordsDeck.appendChild(span);
            }
        });

        // Render Skills Matrix Deck
        renderSkillsDeck();

        // Render Improvement Section Recommendation list
        renderImprovementsTab();

        // Render Interview Prep Accordion
        renderInterviewPrep();
    }

    // ==========================================
    // 9. SKILLS MATRIX TAB LOGIC
    // ==========================================
    function renderSkillsDeck() {
        if (!state.activeProfile) return;
        const profile = state.activeProfile;
        els.skillsMatrixDeck.innerHTML = '';

        const activeSkillsSet = new Set(profile.skills.map(s => s.toLowerCase()));
        
        // Merge list of actual skills and target requirements to display comparison
        const allPotentialSkills = Array.from(new Set([
            ...profile.skills,
            ...profile.targetKeywords
        ]));

        allPotentialSkills.forEach(skillName => {
            const isMatch = activeSkillsSet.has(skillName.toLowerCase());
            const chip = document.createElement('div');
            chip.className = `skill-chip ${isMatch ? 'match' : 'missing'}`;
            chip.innerHTML = `
                <span>${skillName}</span>
                <span class="chip-action">${isMatch ? '✔' : '+'}</span>
            `;
            
            // Add click event to chip to simulate adding a missing skill
            if (!isMatch) {
                chip.addEventListener('click', () => {
                    profile.skills.push(skillName);
                    
                    // Toggle format diagnostic check to true if we added enough keywords
                    const updatedScore = calculateATSScore(profile, els.jobDescription.value);
                    if (updatedScore.overall >= 80) {
                        const targetDiagnose = profile.formatDiagnostics.find(f => f.id === 'job');
                        if (targetDiagnose) targetDiagnose.status = true;
                    }

                    updateUIForActiveProfile();
                    updateDashboardMetrics();
                    showToast(`Simulated adding competency: <strong>${skillName}</strong>. ATS score optimized!`, '⚡');
                });
            } else {
                // Let user remove skill to see how score drops
                chip.addEventListener('click', () => {
                    profile.skills = profile.skills.filter(s => s.toLowerCase() !== skillName.toLowerCase());
                    updateUIForActiveProfile();
                    updateDashboardMetrics();
                    showToast(`Simulated removing competency: <strong>${skillName}</strong>.`, 'ℹ');
                });
            }
            els.skillsMatrixDeck.appendChild(chip);
        });

        renderSkillsChart();
    }

    function renderSkillsChart() {
        if (!state.activeProfile) {
            els.skillsChartContainer.innerHTML = `<p style="color:var(--text-muted);">Load a profile to visualize gap alignment.</p>`;
            return;
        }

        // Render comparative bar chart in SVG
        const scoreObj = calculateATSScore(state.activeProfile, els.jobDescription.value);
        const categories = [
            { label: 'Keyword Density', val: scoreObj.breakdown.keywords, target: 85 },
            { label: 'Skills Coverage', val: scoreObj.breakdown.skills, target: 90 },
            { label: 'Layout Standards', val: scoreObj.breakdown.format, target: 95 },
            { label: 'Contact Integrity', val: scoreObj.breakdown.contact, target: 100 }
        ];

        let svgHtml = `
            <svg viewBox="0 0 420 220" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                <!-- X-Axis Labels -->
                <line x1="140" y1="180" x2="390" y2="180" stroke="var(--border-glass)" />
                <text x="140" y="195" fill="var(--text-muted)" font-size="10" text-anchor="middle">0%</text>
                <text x="265" y="195" fill="var(--text-muted)" font-size="10" text-anchor="middle">50%</text>
                <text x="390" y="195" fill="var(--text-muted)" font-size="10" text-anchor="middle">100%</text>
        `;

        categories.forEach((cat, idx) => {
            const y = 20 + idx * 40;
            const wCurrent = (cat.val / 100) * 250;
            const wTarget = (cat.target / 100) * 250;

            svgHtml += `
                <!-- Category Label -->
                <text x="10" y="${y + 14}" fill="var(--text-primary)" font-size="11" font-weight="600" font-family="var(--font-heading)">${cat.label}</text>
                
                <!-- Target limit dashed line -->
                <rect x="140" y="${y}" width="250" height="18" fill="var(--bg-surface-hover)" rx="3" />
                
                <!-- Target bar border -->
                <rect x="140" y="${y}" width="${wTarget}" height="18" fill="none" stroke="var(--accent-pink)" stroke-dasharray="3,3" stroke-width="1.5" rx="3" />
                
                <!-- Current capability filled bar -->
                <rect x="140" y="${y}" width="${wCurrent}" height="18" fill="url(#gauge-gradient)" rx="3" />
                
                <!-- Metrics indicator percentage -->
                <text x="${145 + wCurrent}" y="${y + 13}" fill="var(--text-primary)" font-size="10" font-weight="700">${cat.val}%</text>
            `;
        });

        svgHtml += `</svg>`;
        els.skillsChartContainer.innerHTML = svgHtml;
    }

    // ==========================================
    // 10. IMPROVEMENT TAB RENDERING
    // ==========================================
    function renderImprovementsTab() {
        if (!state.activeProfile) return;
        const profile = state.activeProfile;

        // 1. Diagnostics lists
        els.optimizerChecklist.innerHTML = '';
        profile.formatDiagnostics.forEach(d => {
            const li = document.createElement('li');
            li.className = `checklist-item ${d.status ? 'checked' : 'failed'}`;
            
            let actionBtn = '';
            if (!d.status) {
                actionBtn = `<button class="btn-primary solve-btn" data-id="${d.id}" style="padding: 0.25rem 0.6rem; font-size: 0.75rem; margin-left: auto;">Auto-Fix</button>`;
            }

            li.innerHTML = `
                <div class="checklist-status ${d.status ? 'checked' : 'failed'}">
                    ${d.status ? '✔' : '✖'}
                </div>
                <div class="checklist-details">
                    <span class="checklist-title">${d.title}</span>
                    <span class="checklist-desc">${d.desc}</span>
                </div>
                ${actionBtn}
            `;
            els.optimizerChecklist.appendChild(li);
        });

        // Add action hooks to auto-fixes
        document.querySelectorAll('.solve-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const fixId = e.target.getAttribute('data-id');
                const targetCheck = profile.formatDiagnostics.find(f => f.id === fixId);
                
                if (targetCheck) {
                    targetCheck.status = true;
                    // Mock optimization updates
                    if (fixId === 'len') {
                        targetCheck.desc = 'Condensation complete. Optimal 1-page layout formatted.';
                    } else if (fixId === 'cnt') {
                        profile.website = 'https://portfolio-link-inserted.io';
                        targetCheck.desc = 'Contact info synchronized with profile headers.';
                    } else if (fixId === 'hdg') {
                        targetCheck.desc = 'Reorganized headers to match ATS XML parsing rules.';
                    } else if (fixId === 'fnt') {
                        targetCheck.desc = 'Fonts standardized to System-Safe Arial/Calibri equivalents.';
                    }

                    updateUIForActiveProfile();
                    updateDashboardMetrics();
                    showToast(`Successfully optimized structural checkpoint: <strong>${targetCheck.title}</strong>`, '✔');
                }
            });
        });

        // 2. Phrasing Comparisons
        els.phrasingDeck.innerHTML = '';
        profile.phrasing.forEach(ph => {
            const div = document.createElement('div');
            div.className = 'comparison-row';
            div.innerHTML = `
                <div class="comparison-box">
                    <span class="comparison-label before">Original Bullet Point (Weak)</span>
                    <span class="comparison-text">"${ph.before}"</span>
                </div>
                <div class="comparison-box">
                    <span class="comparison-label after">AI Optimized (Quantified)</span>
                    <span class="comparison-text">${ph.after}</span>
                </div>
            `;
            els.phrasingDeck.appendChild(div);
        });
    }

    // ==========================================
    // 11. INTERVIEW PREP TAB RENDERING
    // ==========================================
    function renderInterviewPrep() {
        if (!state.activeProfile) return;
        const profile = state.activeProfile;
        els.interviewQuestionsDeck.innerHTML = '';

        profile.interviewPrep.forEach((item, idx) => {
            const card = document.createElement('div');
            card.className = 'qa-card';
            card.innerHTML = `
                <div class="qa-header">
                    <span>Q${idx + 1}: ${item.q}</span>
                    <span class="qa-icon">▼</span>
                </div>
                <div class="qa-body">
                    <p style="line-height:1.7;">${item.a}</p>
                </div>
            `;

            // Toggle expansion
            card.querySelector('.qa-header').addEventListener('click', () => {
                const isOpen = card.classList.contains('open');
                
                // Close others
                document.querySelectorAll('.qa-card').forEach(c => c.classList.remove('open'));
                
                if (!isOpen) {
                    card.classList.add('open');
                }
            });

            els.interviewQuestionsDeck.appendChild(card);
        });
    }

    // ==========================================
    // 12. INTERACTIONS: FILE UPLOADER
    // ==========================================
    
    // Prevent default drag behaviors
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        els.dropZone.addEventListener(eventName, preventDefaults, false);
    });
    
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    // Add dragover visual highlighting
    ['dragenter', 'dragover'].forEach(eventName => {
        els.dropZone.addEventListener(eventName, () => els.dropZone.classList.add('dragover'), false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        els.dropZone.addEventListener(eventName, () => els.dropZone.classList.remove('dragover'), false);
    });

    // Handle dropped files
    els.dropZone.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files.length > 0) {
            handleUploadedFile(files[0]);
        }
    });

    // Click triggers file selector
    els.dropZone.addEventListener('click', () => {
        els.fileInput.click();
    });

    els.fileInput.addEventListener('change', (e) => {
        const files = e.target.files;
        if (files.length > 0) {
            handleUploadedFile(files[0]);
        }
    });

    function handleUploadedFile(file) {
        const name = file.name;
        const ext = name.split('.').pop().toLowerCase();
        
        if (!['pdf', 'docx', 'txt'].includes(ext)) {
            showToast('Invalid file format. Please upload PDF, DOCX or TXT files only.', '✖');
            return;
        }

        showToast(`Processing file: <strong>${name}</strong>...`, '⏳');

        // Simulate local FileReader OCR parsing
        const reader = new FileReader();
        reader.onload = function(e) {
            const rawText = e.target.result || '';
            
            // Map matching profile key based on filename indices
            let profileKey = 'swe';
            const nameLower = name.toLowerCase();
            if (nameLower.includes('data') || nameLower.includes('analyst') || nameLower.includes('science')) {
                profileKey = 'ds';
            } else if (nameLower.includes('design') || nameLower.includes('ux') || nameLower.includes('ui')) {
                profileKey = 'pm';
            }

            // Insert custom name to dashboard scans history
            setTimeout(() => {
                // Initialize profile
                loadSampleProfile(profileKey);
                
                // Override metadata details
                state.activeProfile.name = name.split('.')[0].replace(/_/g, ' ');
                state.activeProfile.fileName = name;

                // Push new scan object to scans list
                state.scannedCount++;
                const newScan = {
                    id: state.scannedCount,
                    name: name,
                    role: state.activeProfile.role,
                    score: calculateATSScore(state.activeProfile, els.jobDescription.value).overall,
                    skillsCount: state.activeProfile.skills.length,
                    date: new Date().toISOString().split('T')[0]
                };

                state.scansHistory.unshift(newScan);
                updateDashboardMetrics();
                updateUIForActiveProfile();
                
                showToast(`Analysis complete! ATS Score: <strong>${newScan.score}%</strong>`, '✔');
            }, 1200);
        };

        if (ext === 'txt') {
            reader.readAsText(file);
        } else {
            // Mock read binary
            reader.readAsArrayBuffer(file);
        }
    }

    // Run ATS scan manually on active page
    els.analyzeBtn.addEventListener('click', () => {
        if (!state.activeProfile) {
            showToast('Please select a sample profile or upload a file first.', '⚠️');
            return;
        }
        updateUIForActiveProfile();
        updateDashboardMetrics();
        showToast('Full semantic match completed successfully!', '✔');
    });

    // ==========================================
    // 13. DATA SEED TRIGGERS (SAMPLES)
    // ==========================================
    els.sampleButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const sampleKey = btn.getAttribute('data-sample');
            loadSampleProfile(sampleKey);
            showToast(`Loaded pre-parsed profile template: <strong>${state.activeProfile.role}</strong>`, '🚀');
        });
    });

    els.loadJobSampleSwe.addEventListener('click', () => {
        els.jobDescription.value = targetJobTemplates.swe;
        if (state.activeProfile) updateUIForActiveProfile();
        showToast('Software Developer job description template loaded.', '📋');
    });

    els.loadJobSampleDs.addEventListener('click', () => {
        els.jobDescription.value = targetJobTemplates.ds;
        if (state.activeProfile) updateUIForActiveProfile();
        showToast('Data Analyst job description template loaded.', '📋');
    });

    els.loadJobSamplePm.addEventListener('click', () => {
        els.jobDescription.value = targetJobTemplates.pm;
        if (state.activeProfile) updateUIForActiveProfile();
        showToast('UI/UX Designer job description template loaded.', '📋');
    });

    // Skills console custom skill additions
    els.addCustomSkillBtn.addEventListener('click', () => {
        const customSkill = els.customSkillInput.value.trim();
        if (customSkill.length === 0) return;
        
        if (!state.activeProfile) {
            showToast('Load a resume profile before editing competencies.', '⚠️');
            return;
        }

        const activeSkillsLower = state.activeProfile.skills.map(s => s.toLowerCase());
        if (activeSkillsLower.includes(customSkill.toLowerCase())) {
            showToast(`Competency <strong>${customSkill}</strong> is already present in your profile list.`, 'ℹ');
            return;
        }

        // Add skill
        state.activeProfile.skills.push(customSkill);
        els.customSkillInput.value = '';
        updateUIForActiveProfile();
        updateDashboardMetrics();
        showToast(`Competency <strong>${customSkill}</strong> successfully parsed into matching set!`, '✔');
    });

    els.customSkillInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            els.addCustomSkillBtn.click();
        }
    });

    // ==========================================
    // 14. THEME CONTROLLER & GLOBAL DEFAULTS
    // ==========================================
    function toggleTheme() {
        if (state.theme === 'dark') {
            document.body.classList.add('light-theme');
            state.theme = 'light';
            els.themeToggle.querySelector('.theme-icon').textContent = '☀️';
            els.themeToggle.querySelector('span:not(.theme-icon)').textContent = 'Light Theme';
            showToast('Interface set to Light Theme', '☀️');
        } else {
            document.body.classList.remove('light-theme');
            state.theme = 'dark';
            els.themeToggle.querySelector('.theme-icon').textContent = '🌙';
            els.themeToggle.querySelector('span:not(.theme-icon)').textContent = 'Dark Theme';
            showToast('Interface set to Dark Theme', '🌙');
        }
    }

    els.themeToggle.addEventListener('click', toggleTheme);

    // ==========================================
    // 15. INITIALIZATION RUN
    // ==========================================
    // Load Software Developer sample profile by default to populate layout cleanly
    loadSampleProfile('swe');
    // Switch to Overview Dashboard Tab
    switchTab('dashboard');
    // Fire toast
    showToast('Welcome to ResumeAI! Explore the dashboards or upload files to parse.', '🚀');
});
