/**
 * PhysicsHub Main Application
 * Handles all UI interactions and business logic
 */

class PhysicsApp {
    constructor() {
        this.currentPage = 'dashboard';
        this.currentLesson = null;
        this.quizAttempt = null;
        this.previousView = 'topicDashboard'; // Track where user came from
        this.init();
    }

    async init() {
        console.log('Initializing PhysicsHub...');
        
        // Load data
        await loadLessonsData();
        await loadQuizzesData();

        // Validate and fix video URLs
        let lessons = getLessons();
        lessons = YouTubeHandler.validateAndFixLessonVideos(lessons);

        // Setup event listeners
        this.setupEventListeners();
        this.setupTheme();
        
        // Load initial page
        this.loadPage('dashboard');
        this.loadTopicDashboard();

        console.log('PhysicsHub initialized successfully');
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', () => this.handleNavigation(btn));
        });

        document.querySelectorAll('.sidebar-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.dataset.page;
                this.loadPage(page);
            });
        });

        // Search functionality
        const searchBtn = document.getElementById('searchBtn');
        const searchInput = document.getElementById('searchInput');
        const clearSearchBtn = document.getElementById('clearSearchBtn');
        
        searchBtn.addEventListener('click', () => this.handleSearch());
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleSearch();
        });

        // Show/hide clear button based on input
        searchInput.addEventListener('input', () => {
            if (searchInput.value.trim()) {
                clearSearchBtn.classList.remove('hidden');
            } else {
                clearSearchBtn.classList.add('hidden');
            }
        });

        // Clear search
        clearSearchBtn.addEventListener('click', () => {
            searchInput.value = '';
            clearSearchBtn.classList.add('hidden');
            document.getElementById('searchResults').classList.add('hidden');
            document.querySelectorAll('.topic-card').forEach(card => {
                card.classList.remove('highlighted');
            });
        });

        // Level filter
        document.querySelectorAll('.level-btn').forEach(btn => {
            btn.addEventListener('click', () => this.handleLevelFilter(btn));
        });

        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());

        // Lessons filter
        const lessonsSearchInput = document.getElementById('lessonsSearchInput');
        if (lessonsSearchInput) {
            lessonsSearchInput.addEventListener('keyup', () => this.filterLessonsList());
        }

        // Back to topics button
        const backToTopicsBtn = document.getElementById('backToTopicsBtn');
        if (backToTopicsBtn) {
            backToTopicsBtn.addEventListener('click', () => this.backToTopics());
        }

        // YouTube button
        const youtubeBtn = document.getElementById('watchOnYouTubeBtn');
        if (youtubeBtn) {
            youtubeBtn.addEventListener('click', () => this.openYouTube());
        }
    }

    setupTheme() {
        const savedTheme = localStorage.getItem('physicsHub_theme');
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-theme');
            document.getElementById('themeToggle').textContent = '☀️';
        }
    }

    toggleTheme() {
        const isDark = document.body.classList.toggle('dark-theme');
        localStorage.setItem('physicsHub_theme', isDark ? 'dark' : 'light');
        document.getElementById('themeToggle').textContent = isDark ? '☀️' : '🌙';
    }

    // ============== Topic Dashboard ==============

    loadTopicDashboard() {
        const lessons = getLessons();
        const topics = this.extractTopics(lessons);
        this.renderTopics(topics);
    }

    extractTopics(lessons) {
        const topicsMap = {};
        
        lessons.forEach(lesson => {
            const topic = lesson.category;
            if (!topicsMap[topic]) {
                topicsMap[topic] = {
                    name: topic,
                    icon: this.getTopicIcon(topic),
                    lessons: [],
                    // Create a subtopics array derived from lessons for backward compatibility.
                    subtopics: []
                };
            }
            topicsMap[topic].lessons.push(lesson);
            // Derive a subtopic entry from the lesson (keeps existing data model unchanged)
            topicsMap[topic].subtopics.push({
                id: `sub-${lesson.id}`,
                title: lesson.title,
                notes: lesson.notes,
                videoUrl: lesson.videoUrl
            });
        });

        return Object.values(topicsMap);
    }

    getTopicIcon(topic) {
        const iconMap = {
            'Kinematics': '🎯',
            'Dynamics': '⚡',
            'Energy': '⚡',
            'Waves': '〰️',
            'Optics': '💡',
            'Electricity': '🔌',
            'Electromagnetism': '🧲',
            'Modern Physics': '⚛️',
            'Thermodynamics': '🔥',
            'Forces': '🎪'
        };
        return iconMap[topic] || '📚';
    }

    renderTopics(topics) {
        const container = document.getElementById('topicsGrid');
        container.innerHTML = '';

        topics.forEach(topic => {
            const card = document.createElement('div');
            card.className = 'topic-card';
            card.innerHTML = `
                <div class="topic-card-icon">${topic.icon}</div>
                <div class="topic-card-title">${topic.name}</div>
                <div class="topic-card-count">${topic.lessons.length} lessons</div>
                <div class="topic-card-actions"><button class="btn btn-secondary topic-full-btn">Full Lesson</button></div>
            `;

            // Click on card opens topic lessons
            card.addEventListener('click', (e) => {
                // If user clicked the Full Lesson button, ignore (handler below)
                if (e.target && e.target.classList && e.target.classList.contains('topic-full-btn')) return;
                this.openTopic(topic);
            });

            // Full Lesson button - opens subtopics view
            card.querySelector('.topic-full-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                this.openFullLesson(topic);
            });

            container.appendChild(card);
        });
    }

    openTopic(topic) {
        // Remember we came from topic dashboard
        this.previousView = 'topicDashboard';
        this.currentTopic = topic;
        
        // Hide topics view
        document.getElementById('topicDashboard').classList.add('hidden');
        
        // Show topic detail view
        document.getElementById('topicDetailView').classList.remove('hidden');
        document.getElementById('topicDetailTitle').textContent = topic.name;

        // Render lessons for this topic
        this.renderLessonGrid('topicLessons', topic.lessons);

        // Hide subtopics and subtopic detail when opening normally
        document.getElementById('topicSubtopics').classList.add('hidden');
        document.getElementById('subtopicDetail').classList.add('hidden');

        // Wire up Full Lesson button in header to open subtopics for this topic
        const fullBtn = document.getElementById('fullLessonBtn');
        if (fullBtn) {
            fullBtn.onclick = (e) => {
                e.stopPropagation();
                this.openFullLesson(topic);
            };
        }
    }

    backToTopics() {
        // Show topics view
        document.getElementById('topicDashboard').classList.remove('hidden');
        
        // Hide topic detail view
        document.getElementById('topicDetailView').classList.add('hidden');
    }

    // Open the Full Lesson (show subtopics for a given topic)
    openFullLesson(topic) {
        this.previousView = 'topicDashboard';
        this.currentTopic = topic;

        // Ensure topicDetailView is visible
        document.getElementById('topicDashboard').classList.add('hidden');
        document.getElementById('topicDetailView').classList.remove('hidden');
        document.getElementById('topicDetailTitle').textContent = topic.name;

        // Render subtopics
        const subtopicsContainer = document.getElementById('topicSubtopics');
        subtopicsContainer.innerHTML = '';
        this.renderSubtopics(topic.subtopics || []);
        subtopicsContainer.classList.remove('hidden');

        // Hide lessons grid and subtopic detail initially
        document.getElementById('topicLessons').classList.add('hidden');
        document.getElementById('subtopicDetail').classList.add('hidden');
    }

    renderSubtopics(subtopics) {
        const container = document.getElementById('topicSubtopics');
        container.innerHTML = '';

        if (!subtopics || subtopics.length === 0) {
            container.innerHTML = '<p class="text-center">No subtopics available for this topic.</p>';
            return;
        }

        subtopics.forEach(sub => {
            const card = this.createSubtopicCard(sub);
            container.appendChild(card);
        });
    }

    createSubtopicCard(subtopic) {
        const div = document.createElement('div');
        div.className = 'subtopic-card';
        div.innerHTML = `
            <h3 class="subtopic-title">${subtopic.title}</h3>
            <p class="subtopic-excerpt">${(subtopic.notes || '').substring(0, 140)}...</p>
        `;

        div.addEventListener('click', () => this.showSubtopicDetail(subtopic));
        return div;
    }

    showSubtopicDetail(subtopic) {
        const detail = document.getElementById('subtopicDetail');
        detail.innerHTML = '';

        // Notes (scrollable)
        const notesSection = document.createElement('div');
        notesSection.className = 'subtopic-notes';
        notesSection.innerHTML = `<h3>${subtopic.title}</h3>` + this.formatMarkdown(subtopic.notes || 'No notes available.');

        // Video (use YouTubeHandler) — validate ID and embeddability before inserting iframe
        const videoSection = document.createElement('div');
        videoSection.className = 'subtopic-video';

        (async () => {
            const videoId = YouTubeHandler.extractVideoId(subtopic.videoUrl);
            if (!videoId) {
                videoSection.innerHTML = `<div class="video-error-container"><div class="video-error-message"><p>Invalid YouTube link.</p></div></div>`;
                detail.appendChild(notesSection);
                detail.appendChild(videoSection);
                detail.classList.remove('hidden');
                return;
            }

            const embeddable = await YouTubeHandler.checkEmbeddable(videoId);
            if (!embeddable) {
                videoSection.innerHTML = `
                    <div class="video-error-container">
                        <div class="video-error-message">
                            <p>📹 This video cannot be embedded on this site.</p>
                            <a href="${YouTubeHandler.getWatchUrl(subtopic.videoUrl)}" target="_blank" class="youtube-fallback-link">Watch on YouTube →</a>
                        </div>
                    </div>`;
                detail.appendChild(notesSection);
                detail.appendChild(videoSection);
                detail.classList.remove('hidden');
                return;
            }

            const wrapper = document.createElement('div');
            wrapper.className = 'responsive-video-wrapper';
            const container = document.createElement('div');
            container.className = 'responsive-video-container';
            const iframe = document.createElement('iframe');
            iframe.src = YouTubeHandler.getEmbedUrl(subtopic.videoUrl);
            iframe.className = 'responsive-video-iframe';
            iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
            iframe.allowFullscreen = true;
            container.appendChild(iframe);
            wrapper.appendChild(container);
            videoSection.appendChild(wrapper);

            // YouTube link
            const watchUrl = YouTubeHandler.getWatchUrl(subtopic.videoUrl);
            if (watchUrl) {
                const a = document.createElement('a');
                a.href = watchUrl;
                a.target = '_blank';
                a.className = 'youtube-fallback-link';
                a.textContent = '🎥 Watch on YouTube';
                videoSection.appendChild(a);
            }

            detail.appendChild(notesSection);
            detail.appendChild(videoSection);
            detail.classList.remove('hidden');
        })();

        detail.appendChild(notesSection);
        detail.appendChild(videoSection);
        detail.classList.remove('hidden');

        // Ensure topicSubtopics remains visible and lessons grid hidden
        document.getElementById('topicSubtopics').classList.remove('hidden');
        document.getElementById('topicLessons').classList.add('hidden');
        // Scroll into view on small screens
        detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    openYouTube() {
        if (!this.currentLesson) return;
        
        // Use YouTubeHandler to get the watch URL
        const watchUrl = YouTubeHandler.getWatchUrl(this.currentLesson.videoUrl);
        
        if (watchUrl) {
            window.open(watchUrl, '_blank');
        } else {
            console.error('Could not extract video ID from:', this.currentLesson.videoUrl);
            this.showToast('Unable to open YouTube video', 'error');
        }
    }

    handleNavigation(btn) {
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const page = btn.dataset.page;
        this.loadPage(page);
    }

    loadPage(pageName) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
        
        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-page="${pageName}"]`)?.classList.add('active');

        // Update sidebar
        document.querySelectorAll('.sidebar-link').forEach(link => link.classList.remove('active'));
        document.querySelector(`.sidebar-link[data-page="${pageName}"]`)?.classList.add('active');

        // Show page
        const page = document.getElementById(pageName);
        if (page) {
            page.classList.add('active');

            // Load page-specific content
            switch(pageName) {
                case 'dashboard':
                    this.loadDashboard();
                    break;
                case 'lessons':
                    this.loadLessonsPage();
                    break;
                case 'progress':
                    this.loadProgressPage();
                    break;
                case 'about':
                    // About page is static, nothing to load
                    break;
            }
        }

        this.currentPage = pageName;
    }

    // ============== Dashboard ==============

    async loadDashboard() {
        this.updateSidebar();
        await this.loadFeaturedLessons();
        await this.loadRecommendedLessons();
        await this.loadLessonsByLevel();
    }

    async loadFeaturedLessons() {
        const lessons = getLessons();
        const featured = lessons.slice(0, 3);
        this.renderLessonGrid('featuredLessons', featured);
    }

    async loadRecommendedLessons() {
        const lessons = getLessons();
        const recommended = db.getRecommendedNextLesson(lessons);
        
        if (recommended) {
            this.renderLessonGrid('recommendedLessons', [recommended]);
        } else {
            document.getElementById('recommendedLessons').innerHTML = 
                '<p class="text-center">All lessons completed! Great job!</p>';
        }
    }

    async loadLessonsByLevel() {
        const lessons = getLessons();
        const allLessons = lessons;
        this.renderLessonGrid('lessonsByLevel', allLessons);
    }

    renderLessonGrid(containerId, lessons) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';

        lessons.forEach(lesson => {
            const progress = db.getLessonProgress(lesson.id);
            const card = this.createLessonCard(lesson, progress);
            container.appendChild(card);
        });

        if (lessons.length === 0) {
            container.innerHTML = '<p class="text-center">No lessons found.</p>';
        }
    }

    createLessonCard(lesson, progress) {
        const div = document.createElement('div');
        div.className = `lesson-card ${progress.completed ? 'completed' : ''}`;

        const statusIcon = progress.completed ? '✅' : '○';
        const statusText = progress.completed ? 'Completed' : 'Not Started';
        const uniqueId = `lesson-content-${lesson.id}`;
        const embedUrl = YouTubeHandler.getEmbedUrl(lesson.videoUrl);

        div.innerHTML = `
            <div class="lesson-card-header">
                <span class="lesson-card-icon">📚</span>
                <span class="lesson-level-badge">${lesson.level}</span>
                ${progress.completed ? '<span class="lesson-completion-badge">✓ Completed</span>' : ''}
            </div>
            <div class="lesson-card-body">
                <h3 class="lesson-card-title">${lesson.title}</h3>
                <span class="lesson-card-category">${lesson.category}</span>
                <p class="lesson-card-description">${lesson.description}</p>
                <div class="lesson-card-footer">
                    <span class="lesson-card-status">${statusIcon} ${statusText}</span>
                    <div class="lesson-card-buttons">
                        <button class="lesson-card-btn lesson-view-btn" data-lesson-id="${lesson.id}">📖 View Videos & Notes</button>
                        <button class="lesson-card-btn lesson-full-btn">→ Full Lesson</button>
                    </div>
                </div>
            </div>
            <div id="${uniqueId}" class="lesson-card-content hidden">
                <div class="lesson-card-video-section">
                    <h4>📺 Video Lesson</h4>
                    <div class="lesson-card-video-container" id="video-container-${lesson.id}">
                        <iframe class="lesson-card-video" data-video-url="${lesson.videoUrl}" width="100%" height="250" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
                    </div>
                    <button class="youtube-link-btn" data-video-url="${lesson.videoUrl}">🎥 Watch on YouTube</button>
                </div>
                <div class="lesson-card-notes-section">
                    <h4>📝 Lesson Notes</h4>
                    <div class="lesson-card-notes-text">${this.formatMarkdown(lesson.notes)}</div>
                </div>
                <button class="lesson-close-btn" data-lesson-id="${lesson.id}">Hide Notes & Video</button>
            </div>
        `;

        // View Videos and Notes button
        div.querySelector('.lesson-view-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            const contentDiv = div.querySelector(`#${uniqueId}`);
            contentDiv.classList.toggle('hidden');
        });

        // Full Lesson button
        div.querySelector('.lesson-full-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            this.loadLessonDetail(lesson.id);
        });

        // YouTube link button
        div.querySelector('.youtube-link-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            const videoUrl = e.target.dataset.videoUrl;
            const watchUrl = YouTubeHandler.getWatchUrl(videoUrl);
            if (watchUrl) {
                window.open(watchUrl, '_blank');
            }
        });

        // Close button
        div.querySelector('.lesson-close-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            const contentDiv = div.querySelector(`#${uniqueId}`);
            contentDiv.classList.add('hidden');
        });

        // After rendering, validate and set iframe src for the lesson card
        (async () => {
            try {
                const iframe = div.querySelector('.lesson-card-video');
                const dataUrl = iframe?.dataset?.videoUrl;
                const videoId = YouTubeHandler.extractVideoId(dataUrl);

                if (!videoId) {
                    const container = div.querySelector(`#video-container-${lesson.id}`);
                    container.innerHTML = `<div class="video-error-container"><div class="video-error-message"><p>Invalid YouTube link. Please try another.</p></div></div>`;
                    return;
                }

                const embeddable = await YouTubeHandler.checkEmbeddable(videoId);
                if (embeddable) {
                    iframe.src = YouTubeHandler.getEmbedUrl(dataUrl);
                } else {
                    const container = div.querySelector(`#video-container-${lesson.id}`);
                    container.innerHTML = `\n                        <div class="video-error-container">\n                            <div class="video-error-message">\n                                <p>This video cannot be embedded. Please choose another YouTube video.</p>\n                                <a href="${YouTubeHandler.getWatchUrl(dataUrl)}" target="_blank" class="youtube-fallback-link">Watch on YouTube →</a>\n                            </div>\n                        </div>`;
                }
            } catch (err) {
                console.error('Error setting lesson card video:', err);
            }
        })();

        return div;
    }

    handleLevelFilter(btn) {
        document.querySelectorAll('.level-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const level = btn.dataset.level;
        const lessons = getLessonsByLevel(level);
        this.renderLessonGrid('lessonsByLevel', lessons);
    }

    handleSearch() {
        const query = document.getElementById('searchInput').value.trim();
        if (!query) {
            document.getElementById('searchResults').classList.add('hidden');
            // Remove highlighting
            document.querySelectorAll('.topic-card').forEach(card => {
                card.classList.remove('highlighted');
            });
            return;
        }

        // Clear previous results
        const resultsContainer = document.getElementById('searchResults');
        resultsContainer.innerHTML = '';

        const results = searchLessons(query);
        const matchingTopics = new Set();

        results.forEach(lesson => {
            matchingTopics.add(lesson.category);
        });

        // Highlight matching topics on dashboard
        document.querySelectorAll('.topic-card').forEach(card => {
            const title = card.querySelector('.topic-card-title').textContent;
            if (matchingTopics.has(title)) {
                card.classList.add('highlighted');
            } else {
                card.classList.remove('highlighted');
            }
        });

        // Render search results or show "No topics found" message
        this.renderSearchResults(results, query);
    }

    renderSearchResults(results, query) {
        const container = document.getElementById('searchResults');
        container.innerHTML = '';

        if (results.length === 0) {
            // Display "No topics found" message
            const noResultsDiv = document.createElement('div');
            noResultsDiv.className = 'search-no-results';
            noResultsDiv.innerHTML = `
                <p class="search-no-results-text">No topics found for "<strong>${this.escapeHtml(query)}</strong>"</p>
                <p class="search-no-results-hint">Try searching for other topics like: Kinematics, Newton's Laws, Energy, Waves, Optics, etc.</p>
            `;
            container.appendChild(noResultsDiv);
        } else {
            // Add search results header
            const header = document.createElement('div');
            header.className = 'search-results-header';
            header.innerHTML = `<p>🔍 Found ${results.length} result${results.length !== 1 ? 's' : ''} for "<strong>${this.escapeHtml(query)}</strong>"</p>`;
            container.appendChild(header);

            // Create a grid for search results
            const resultsGrid = document.createElement('div');
            resultsGrid.className = 'search-results-grid';

            // Render each result as a lesson card
            results.forEach((lesson, index) => {
                const progress = db.getLessonProgress(lesson.id);
                const card = this.createLessonCard(lesson, progress);
                resultsGrid.appendChild(card);
            });

            container.appendChild(resultsGrid);
        }

        container.classList.remove('hidden');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ============== Lessons Page ==============

    async loadLessonsPage() {
        const lessons = getLessons();
        this.renderLessonGrid('allLessonsList', lessons);
    }

    filterLessonsList() {
        const query = document.getElementById('lessonsSearchInput').value.toLowerCase();
        const lessons = getLessons();
        const filtered = lessons.filter(lesson => 
            lesson.title.toLowerCase().includes(query) ||
            lesson.description.toLowerCase().includes(query) ||
            lesson.category.toLowerCase().includes(query)
        );
        this.renderLessonGrid('allLessonsList', filtered);
    }

    // ============== Lesson Detail ==============

    async loadLessonDetail(lessonId) {
        const lesson = getLessonById(lessonId);
        if (!lesson) {
            this.showToast('Lesson not found', 'error');
            return;
        }

        this.currentLesson = lesson;
        
        // Hide current page and show lesson detail
        document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
        document.getElementById('lessonDetail').classList.add('active');

        // Remember current views state for back button
        this.previousView = document.getElementById('searchResults').classList.contains('hidden') ? 'topicDashboard' : 'searchResults';

        // Hide topic views
        document.getElementById('topicDashboard').classList.add('hidden');
        document.getElementById('topicDetailView').classList.add('hidden');
        document.getElementById('searchResults').classList.add('hidden');

        // Update lesson content
        document.getElementById('lessonTitle').textContent = lesson.title;
        document.getElementById('lessonLevel').textContent = lesson.level;

        // Load video using YouTube handler (validate ID and embeddability)
        const videoContainer = document.getElementById('videoContainer');
        videoContainer.innerHTML = ''; // Clear previous content

        (async () => {
            const videoId = YouTubeHandler.extractVideoId(lesson.videoUrl);
            if (!videoId) {
                videoContainer.innerHTML = `<div class="video-error-container"><div class="video-error-message"><p>Invalid YouTube link. Please try another.</p></div></div>`;
                return;
            }

            const embeddable = await YouTubeHandler.checkEmbeddable(videoId);
            if (!embeddable) {
                videoContainer.innerHTML = `
                    <div class="video-error-container">
                        <div class="video-error-message">
                            <p>This video cannot be embedded. Please choose another YouTube video.</p>
                            <a href="${YouTubeHandler.getWatchUrl(lesson.videoUrl)}" target="_blank" class="youtube-fallback-link">Watch on YouTube →</a>
                        </div>
                    </div>`;
                return;
            }

            // Create responsive wrapper + iframe and set embed src
            const wrapper = document.createElement('div');
            wrapper.className = 'responsive-video-wrapper';
            const container = document.createElement('div');
            container.className = 'responsive-video-container';
            const iframe = document.createElement('iframe');
            iframe.id = 'lessonVideo';
            iframe.src = YouTubeHandler.getEmbedUrl(lesson.videoUrl);
            iframe.className = 'responsive-video-iframe';
            iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
            iframe.allowFullscreen = true;
            container.appendChild(iframe);
            wrapper.appendChild(container);
            videoContainer.appendChild(wrapper);
        })();

        // Load notes
        const notesDiv = document.getElementById('lessonNotes');
        notesDiv.innerHTML = this.formatMarkdown(lesson.notes);

        // Load formulas
        const formulasDiv = document.getElementById('formulasList');
        formulasDiv.innerHTML = '';
        lesson.formulas.forEach(formula => {
            const div = document.createElement('div');
            div.className = 'formula-card';
            div.textContent = formula;
            formulasDiv.appendChild(div);
        });

        // Load examples
        const examplesDiv = document.getElementById('examplesList');
        examplesDiv.innerHTML = '';
        lesson.examples.forEach(example => {
            const div = document.createElement('div');
            div.className = 'example-card';
            div.innerHTML = `<strong>Example:</strong> ${example}`;
            examplesDiv.appendChild(div);
        });

        // Load quiz
        await this.loadQuiz(lessonId);

        // Update button states
        const progress = db.getLessonProgress(lessonId);
        const completeBtn = document.getElementById('markCompleteBtn');
        if (progress.completed) {
            completeBtn.textContent = '✓ Completed';
            completeBtn.disabled = true;
        } else {
            completeBtn.textContent = 'Mark as Complete';
            completeBtn.disabled = false;
        }

        // Setup back button
        document.querySelector('.back-btn').onclick = () => {
            document.getElementById('lessonDetail').classList.remove('active');
            
            // Return to appropriate previous view
            if (this.previousView === 'searchResults') {
                document.getElementById('searchResults').classList.remove('hidden');
            } else {
                document.getElementById('topicDashboard').classList.remove('hidden');
            }
        };

        // Setup mark complete button
        completeBtn.onclick = () => this.markLessonComplete(lessonId);

        // Setup next lesson button
        document.getElementById('nextLessonBtn').onclick = () => this.loadNextLesson();

        // Setup download notes
        document.getElementById('downloadNotesBtn').onclick = () => this.downloadNotes(lesson);
    }

    formatMarkdown(text) {
        // Convert markdown-like syntax to HTML
        return text
            .split('\n')
            .map(line => {
                // Bold text
                line = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                // Italic
                line = line.replace(/\*(.*?)\*/g, '<em>$1</em>');
                // Headers
                if (line.startsWith('###')) return '<h3>' + line.substring(3) + '</h3>';
                if (line.startsWith('##')) return '<h2>' + line.substring(2) + '</h2>';
                if (line.startsWith('#')) return '<h1>' + line.substring(1) + '</h1>';
                // Inline code
                line = line.replace(/`(.*?)`/g, '<code style="background-color: var(--bg-secondary); padding: 2px 4px; border-radius: 3px;">$1</code>');
                return line;
            })
            .join('<br>');
    }

    async loadQuiz(lessonId) {
        const quiz = getQuizByLessonId(lessonId);
        const container = document.getElementById('quizContainer');
        const statusDiv = document.getElementById('quizStatus');

        if (!quiz) {
            container.innerHTML = '<p>No quiz available for this lesson.</p>';
            return;
        }

        const progress = db.getLessonProgress(lessonId);
        
        if (progress.quizTaken) {
            statusDiv.textContent = `Score: ${progress.quizScore}/${quiz.questions.length}`;
        }

        container.innerHTML = '';
        this.quizAttempt = {
            quizId: quiz.id,
            lessonId,
            answers: {},
            questions: quiz.questions
        };

        // Render questions
        quiz.questions.forEach((question, index) => {
            const div = document.createElement('div');
            div.className = 'quiz-question';

            let optionsHTML = '';

            if (question.type === 'multiple-choice') {
                optionsHTML = question.options.map((option, optIdx) => `
                    <label class="quiz-option">
                        <input type="radio" name="question_${question.id}" value="${optIdx}" data-question="${question.id}">
                        <span class="quiz-answer-text">${option}</span>
                    </label>
                `).join('');
            } else if (question.type === 'true-false') {
                optionsHTML = `
                    <label class="quiz-option">
                        <input type="radio" name="question_${question.id}" value="true" data-question="${question.id}">
                        <span class="quiz-answer-text">True</span>
                    </label>
                    <label class="quiz-option">
                        <input type="radio" name="question_${question.id}" value="false" data-question="${question.id}">
                        <span class="quiz-answer-text">False</span>
                    </label>
                `;
            }

            div.innerHTML = `
                <div class="quiz-question-number">Question ${index + 1} of ${quiz.questions.length}</div>
                <div class="quiz-question-text">${question.question}</div>
                <div class="quiz-options">
                    ${optionsHTML}
                </div>
            `;

            // Add change event listeners
            div.querySelectorAll('input[type="radio"]').forEach(radio => {
                radio.addEventListener('change', (e) => {
                    const qId = parseInt(e.target.dataset.question);
                    this.quizAttempt.answers[qId] = parseInt(e.target.value);
                });
            });

            container.appendChild(div);
        });

        // Add submit button
        const submitDiv = document.createElement('div');
        submitDiv.className = 'quiz-actions';
        submitDiv.innerHTML = '<button class="btn btn-primary">Submit Quiz</button>';
        submitDiv.querySelector('button').addEventListener('click', () => this.submitQuiz());
        container.appendChild(submitDiv);
    }

    submitQuiz() {
        if (!this.quizAttempt) return;

        const questions = this.quizAttempt.questions;
        let correctCount = 0;
        const results = [];

        questions.forEach(question => {
            const userAnswer = this.quizAttempt.answers[question.id];
            const isCorrect = userAnswer === question.correctAnswer;

            if (isCorrect) {
                correctCount++;
            }

            results.push({
                questionId: question.id,
                question: question.question,
                userAnswer,
                correctAnswer: question.correctAnswer,
                isCorrect,
                explanation: question.explanation,
                options: question.options || ['True', 'False']
            });
        });

        // Save attempt
        const attempt = db.saveQuizAttempt(
            this.quizAttempt.lessonId,
            correctCount,
            this.quizAttempt.answers,
            questions.length
        );

        // Show results
        this.showQuizResults(results, correctCount, questions.length);

        // Update progress
        this.updateSidebar();
    }

    showQuizResults(results, correctCount, total) {
        const modal = document.getElementById('quizModal');
        const resultsDiv = document.getElementById('quizResults');
        const percentage = Math.round((correctCount / total) * 100);

        resultsDiv.innerHTML = `
            <div style="text-align: center; margin-bottom: 1.5rem;">
                <h3 style="font-size: 2rem; color: var(--primary-color);">
                    ${correctCount}/${total}
                </h3>
                <p style="font-size: 1.1rem; color: var(--text-secondary);">
                    ${percentage}%
                </p>
                <p style="color: ${percentage >= 70 ? 'var(--success-color)' : 'var(--warning-color)'}; font-weight: bold;">
                    ${percentage >= 70 ? '🎉 Great job!' : '📚 Keep practicing!'}
                </p>
            </div>
        `;

        results.forEach(result => {
            const div = document.createElement('div');
            div.className = `quiz-result-item ${result.isCorrect ? 'correct' : 'incorrect'}`;

            const optionsText = result.options[result.userAnswer] || result.userAnswer;
            const correctText = result.options[result.correctAnswer] || result.correctAnswer;

            div.innerHTML = `
                <div class="quiz-result-question">${result.question}</div>
                <div class="quiz-result-answer">
                    Your answer: <strong>${result.isCorrect ? '✓' : '✗'} ${optionsText}</strong>
                </div>
                ${!result.isCorrect ? `
                    <div class="quiz-result-answer">
                        Correct answer: <strong>${correctText}</strong>
                    </div>
                ` : ''}
                <div class="quiz-result-explanation">
                    <strong>Explanation:</strong> ${result.explanation}
                </div>
            `;

            resultsDiv.appendChild(div);
        });

        modal.classList.remove('hidden');

        document.getElementById('quizCloseBtn').onclick = () => modal.classList.add('hidden');
        document.getElementById('quizRetakeBtn').onclick = () => {
            modal.classList.add('hidden');
            this.loadLessonDetail(this.currentLesson.id);
        };
    }

    downloadNotes(lesson) {
        const content = `${lesson.title}\n${lesson.level} - ${lesson.category}\n\n${lesson.notes}\n\nKey Formulas:\n${lesson.formulas.join('\n')}\n\nExamples:\n${lesson.examples.join('\n')}`;
        
        const element = document.createElement('a');
        element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content));
        element.setAttribute('download', `${lesson.title.replace(/\s+/g, '_')}_notes.txt`);
        element.style.display = 'none';
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);

        this.showToast('Notes downloaded successfully!', 'success');
    }

    markLessonComplete(lessonId) {
        db.markLessonComplete(lessonId);
        this.showToast('Lesson marked as complete!', 'success');
        document.getElementById('markCompleteBtn').textContent = '✓ Completed';
        document.getElementById('markCompleteBtn').disabled = true;
        this.updateSidebar();
    }

    loadNextLesson() {
        const lessons = getLessons();
        const currentIndex = lessons.findIndex(l => l.id === this.currentLesson.id);
        if (currentIndex < lessons.length - 1) {
            this.loadLessonDetail(lessons[currentIndex + 1].id);
        } else {
            this.showToast('You have completed all lessons!', 'info');
        }
    }

    // ============== Progress Page ==============

    loadProgressPage() {
        const stats = db.getStatistics();
        const streak = db.getLearningStreak();

        // Update stats
        document.getElementById('progressCompleted').textContent = stats.completedLessons;
        document.getElementById('progressPoints').textContent = stats.totalPoints;
        document.getElementById('progressAverage').textContent = `${stats.averageScore}%`;
        document.getElementById('progressStreak').textContent = `${streak} days`;

        // Load level progress
        this.loadLevelProgress();

        // Load scores history
        this.loadScoresHistory();

        // Load achievements
        this.loadAchievements();
    }

    loadLevelProgress() {
        const lessons = getLessons();
        const levelProgress = db.getLessonsProgressByLevel(lessons);
        const container = document.getElementById('progressByLevel');
        container.innerHTML = '';

        Object.entries(levelProgress).forEach(([level, progress]) => {
            const percentage = progress.total > 0 ? Math.round((progress.completed / progress.total) * 100) : 0;
            
            const div = document.createElement('div');
            div.className = 'level-progress-item';
            div.innerHTML = `
                <div class="level-progress-header">
                    <span>${level}</span>
                    <span>${progress.completed}/${progress.total}</span>
                </div>
                <div class="level-progress-bar">
                    <div class="level-progress-fill" style="width: ${percentage}%"></div>
                </div>
            `;
            container.appendChild(div);
        });
    }

    loadScoresHistory() {
        const attempts = db.getQuizAttempts();
        const container = document.getElementById('scoresHistory');
        container.innerHTML = '';

        if (attempts.length === 0) {
            container.innerHTML = '<p style="padding: 1rem; text-align: center;">No quiz attempts yet.</p>';
            return;
        }

        // Show last 10 attempts
        const recent = attempts.slice(-10).reverse();

        const headerDiv = document.createElement('div');
        headerDiv.className = 'scores-table-header';
        headerDiv.innerHTML = `
            <div>Lesson</div>
            <div>Score</div>
            <div>Date</div>
        `;
        container.appendChild(headerDiv);

        recent.forEach(attempt => {
            const lesson = getLessonById(attempt.lessonId);
            const date = new Date(attempt.timestamp).toLocaleDateString();
            
            const div = document.createElement('div');
            div.className = 'scores-table-row';
            div.innerHTML = `
                <div>${lesson ? lesson.title : 'Unknown Lesson'}</div>
                <div>${attempt.score}/${attempt.maxScore} (${Math.round(attempt.percentage)}%)</div>
                <div>${date}</div>
            `;
            container.appendChild(div);
        });
    }

    loadAchievements() {
        const stats = db.getStatistics();
        const completedLessons = stats.completedLessons;
        const totalAttempts = stats.totalAttempts;
        const avgScore = stats.averageScore;
        const streak = db.getLearningStreak();

        const achievements = [
            {
                id: 'first_lesson',
                title: 'First Lesson',
                description: 'Complete your first lesson',
                icon: '🎯',
                unlocked: completedLessons >= 1,
                unlockedDate: completedLessons >= 1 ? new Date().toLocaleDateString() : null
            },
            {
                id: 'five_lessons',
                title: 'On a Roll',
                description: 'Complete 5 lessons',
                icon: '🔥',
                unlocked: completedLessons >= 5,
                unlockedDate: completedLessons >= 5 ? new Date().toLocaleDateString() : null
            },
            {
                id: 'ten_lessons',
                title: 'Physics Master',
                description: 'Complete 10 lessons',
                icon: '👑',
                unlocked: completedLessons >= 10,
                unlockedDate: completedLessons >= 10 ? new Date().toLocaleDateString() : null
            },
            {
                id: 'quiz_streak',
                title: 'Dedicated Learner',
                description: '5-day learning streak',
                icon: '⭐',
                unlocked: streak >= 5,
                unlockedDate: streak >= 5 ? new Date().toLocaleDateString() : null
            },
            {
                id: 'perfect_score',
                title: 'Perfect Score',
                description: 'Score 100% on a quiz',
                icon: '💯',
                unlocked: db.getQuizAttempts().some(a => a.percentage === 100),
                unlockedDate: db.getQuizAttempts().find(a => a.percentage === 100)?.timestamp 
                    ? new Date(db.getQuizAttempts().find(a => a.percentage === 100).timestamp).toLocaleDateString() 
                    : null
            },
            {
                id: 'average_master',
                title: 'Average Master',
                description: 'Average score above 80%',
                icon: '🏆',
                unlocked: avgScore >= 80,
                unlockedDate: avgScore >= 80 ? new Date().toLocaleDateString() : null
            }
        ];

        const container = document.getElementById('achievementsList');
        container.innerHTML = '';

        achievements.forEach(achievement => {
            const div = document.createElement('div');
            div.className = `achievement-badge ${achievement.unlocked ? '' : 'achievement-locked'}`;
            div.innerHTML = `
                <div class="achievement-icon">${achievement.icon}</div>
                <div class="achievement-title">${achievement.title}</div>
                <p style="font-size: 0.8rem; color: var(--text-secondary); margin: 0.5rem 0;">
                    ${achievement.description}
                </p>
                ${achievement.unlocked && achievement.unlockedDate ? 
                    `<div class="achievement-date">Unlocked: ${achievement.unlockedDate}</div>` : 
                    '<div style="font-size: 0.8rem; color: var(--text-secondary);">Locked</div>'}
            `;
            container.appendChild(div);
        });
    }

    // ============== Sidebar ==============

    updateSidebar() {
        const stats = db.getStatistics();
        document.getElementById('completedCount').textContent = stats.completedLessons;
        document.getElementById('totalPoints').textContent = stats.totalPoints;
        document.getElementById('avgScore').textContent = `${stats.averageScore}%`;
    }

    // ============== Utilities ==============

    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast ${type}`;
        toast.classList.remove('hidden');

        setTimeout(() => {
            toast.classList.add('hidden');
        }, 3000);
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const app = new PhysicsApp();
});
