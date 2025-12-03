/**
 * Lessons Data Loader
 * Loads lessons from JSON file
 */

let lessonsData = [];

async function loadLessonsData() {
    try {
        const response = await fetch('data/lessons.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        lessonsData = data.lessons;
        console.log('Lessons data loaded:', lessonsData.length, 'lessons');
        return lessonsData;
    } catch (error) {
        console.error('Error loading lessons data:', error);
        // Fallback to empty array
        lessonsData = [];
        return [];
    }
}

function getLessons() {
    return lessonsData;
}

function getLessonById(id) {
    return lessonsData.find(lesson => lesson.id === parseInt(id));
}

function getLessonsByLevel(level) {
    if (level === 'all') {
        return lessonsData;
    }
    return lessonsData.filter(lesson => lesson.level === level);
}

function getLessonsByCategory(category) {
    return lessonsData.filter(lesson => lesson.category === category);
}

function searchLessons(query) {
    const lowerQuery = query.toLowerCase();
    return lessonsData.filter(lesson => {
        const titleMatch = lesson.title.toLowerCase().includes(lowerQuery);
        const descriptionMatch = lesson.description.toLowerCase().includes(lowerQuery);
        const categoryMatch = lesson.category.toLowerCase().includes(lowerQuery);
        const notesMatch = lesson.notes.toLowerCase().includes(lowerQuery);
        const formulasMatch = lesson.formulas.some(f => f.toLowerCase().includes(lowerQuery));
        
        return titleMatch || descriptionMatch || categoryMatch || notesMatch || formulasMatch;
    });
}

function getLessonsByIds(ids) {
    return lessonsData.filter(lesson => ids.includes(lesson.id));
}
