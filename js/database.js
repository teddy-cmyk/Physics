/**
 * Database Management
 * Handles localStorage and IndexedDB for offline storage
 */

class Database {
    constructor() {
        this.dbName = 'PhysicsHub';
        this.dbVersion = 1;
        this.storeName = 'progress';
        this.init();
    }

    init() {
        this.initIndexedDB();
    }

    // ============== IndexedDB ==============
    
    initIndexedDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onerror = () => {
                console.error('IndexedDB error:', request.error);
                reject(request.error);
            };

            request.onsuccess = () => {
                console.log('IndexedDB initialized');
                resolve();
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains(this.storeName)) {
                    db.createObjectStore(this.storeName, { keyPath: 'id', autoIncrement: true });
                }
            };
        });
    }

    getDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
        });
    }

    // ============== LocalStorage Methods ==============

    // Save user progress
    saveUserProgress(lessonId, data) {
        try {
            const progress = this.getUserProgress();
            progress[lessonId] = {
                ...progress[lessonId],
                ...data,
                updatedAt: new Date().toISOString()
            };
            localStorage.setItem('physicsHub_progress', JSON.stringify(progress));
            return true;
        } catch (error) {
            console.error('Error saving progress:', error);
            return false;
        }
    }

    // Get all user progress
    getUserProgress() {
        try {
            const progress = localStorage.getItem('physicsHub_progress');
            return progress ? JSON.parse(progress) : {};
        } catch (error) {
            console.error('Error getting progress:', error);
            return {};
        }
    }

    // Get specific lesson progress
    getLessonProgress(lessonId) {
        const progress = this.getUserProgress();
        return progress[lessonId] || {
            lessonId,
            completed: false,
            quizTaken: false,
            quizScore: 0,
            quizAnswers: {},
            timeSpent: 0,
            lastAccessed: new Date().toISOString()
        };
    }

    // Save quiz attempt
    saveQuizAttempt(lessonId, score, answers, maxScore) {
        try {
            const attempts = this.getQuizAttempts();
            const attempt = {
                id: Date.now(),
                lessonId,
                score,
                maxScore,
                percentage: (score / maxScore) * 100,
                answers,
                timestamp: new Date().toISOString()
            };
            attempts.push(attempt);
            localStorage.setItem('physicsHub_quizAttempts', JSON.stringify(attempts));

            // Update lesson progress
            this.saveUserProgress(lessonId, {
                quizTaken: true,
                quizScore: Math.max(this.getLessonProgress(lessonId).quizScore || 0, score),
                quizAnswers: answers
            });

            return attempt;
        } catch (error) {
            console.error('Error saving quiz attempt:', error);
            return null;
        }
    }

    // Get all quiz attempts
    getQuizAttempts() {
        try {
            const attempts = localStorage.getItem('physicsHub_quizAttempts');
            return attempts ? JSON.parse(attempts) : [];
        } catch (error) {
            console.error('Error getting quiz attempts:', error);
            return [];
        }
    }

    // Get quiz attempts for specific lesson
    getLessonQuizAttempts(lessonId) {
        return this.getQuizAttempts().filter(attempt => attempt.lessonId === lessonId);
    }

    // Mark lesson as complete
    markLessonComplete(lessonId) {
        this.saveUserProgress(lessonId, {
            completed: true,
            completedAt: new Date().toISOString()
        });
    }

    // Get all completed lessons
    getCompletedLessons() {
        const progress = this.getUserProgress();
        return Object.values(progress).filter(p => p.completed);
    }

    // Get completion statistics
    getStatistics() {
        const progress = this.getUserProgress();
        const attempts = this.getQuizAttempts();
        const completed = this.getCompletedLessons();

        const totalPoints = attempts.reduce((sum, attempt) => sum + attempt.score, 0);
        const avgScore = attempts.length > 0 
            ? attempts.reduce((sum, attempt) => sum + attempt.percentage, 0) / attempts.length 
            : 0;

        return {
            totalLessons: Object.keys(progress).length,
            completedLessons: completed.length,
            totalAttempts: attempts.length,
            totalPoints,
            averageScore: Math.round(avgScore),
            recentAttempts: attempts.slice(-10)
        };
    }

    // Get learning streak
    getLearningStreak() {
        try {
            const attempts = this.getQuizAttempts();
            if (attempts.length === 0) return 0;

            // Sort by timestamp descending
            const sorted = attempts.sort((a, b) => 
                new Date(b.timestamp) - new Date(a.timestamp)
            );

            let streak = 1;
            let lastDate = new Date(sorted[0].timestamp).toDateString();

            for (let i = 1; i < sorted.length; i++) {
                const currentDate = new Date(sorted[i].timestamp).toDateString();
                const lastDateObj = new Date(lastDate);
                const currentDateObj = new Date(currentDate);
                const dayDiff = (lastDateObj - currentDateObj) / (1000 * 60 * 60 * 24);

                if (dayDiff === 1) {
                    streak++;
                    lastDate = currentDate;
                } else {
                    break;
                }
            }

            return streak;
        } catch (error) {
            console.error('Error calculating streak:', error);
            return 0;
        }
    }

    // Clear all data
    clearAllData() {
        try {
            localStorage.removeItem('physicsHub_progress');
            localStorage.removeItem('physicsHub_quizAttempts');
            return true;
        } catch (error) {
            console.error('Error clearing data:', error);
            return false;
        }
    }

    // Export data as JSON
    exportData() {
        try {
            const data = {
                progress: this.getUserProgress(),
                quizAttempts: this.getQuizAttempts(),
                statistics: this.getStatistics(),
                exportDate: new Date().toISOString()
            };
            return JSON.stringify(data, null, 2);
        } catch (error) {
            console.error('Error exporting data:', error);
            return null;
        }
    }

    // Import data from JSON
    importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            if (data.progress) {
                localStorage.setItem('physicsHub_progress', JSON.stringify(data.progress));
            }
            if (data.quizAttempts) {
                localStorage.setItem('physicsHub_quizAttempts', JSON.stringify(data.quizAttempts));
            }
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }

    // Get lessons progress by level
    getLessonsProgressByLevel(lessons) {
        const progress = this.getUserProgress();
        const byLevel = {};

        lessons.forEach(lesson => {
            if (!byLevel[lesson.level]) {
                byLevel[lesson.level] = { completed: 0, total: 0 };
            }
            byLevel[lesson.level].total++;
            if (progress[lesson.id]?.completed) {
                byLevel[lesson.level].completed++;
            }
        });

        return byLevel;
    }

    // Get recommended next lesson
    getRecommendedNextLesson(lessons) {
        const progress = this.getUserProgress();
        const attempts = this.getQuizAttempts();

        // Filter incomplete lessons
        const incomplete = lessons.filter(lesson => !progress[lesson.id]?.completed);
        if (incomplete.length === 0) return null;

        // Get lowest performing lessons
        const attemptsByLesson = {};
        attempts.forEach(attempt => {
            if (!attemptsByLesson[attempt.lessonId]) {
                attemptsByLesson[attempt.lessonId] = [];
            }
            attemptsByLesson[attempt.lessonId].push(attempt.percentage);
        });

        // Sort by lowest average score and prerequisites
        return incomplete.sort((a, b) => {
            const aScore = attemptsByLesson[a.id]?.[0] ?? 100;
            const bScore = attemptsByLesson[b.id]?.[0] ?? 100;
            return aScore - bScore;
        })[0] || incomplete[0];
    }
}

// Initialize database
const db = new Database();
