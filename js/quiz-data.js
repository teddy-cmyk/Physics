/**
 * Quiz Data Loader
 * Loads quizzes from JSON file
 */

let quizzesData = [];

async function loadQuizzesData() {
    try {
        const response = await fetch('data/quizzes.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        quizzesData = data.quizzes;
        console.log('Quizzes data loaded:', quizzesData.length, 'quizzes');
        return quizzesData;
    } catch (error) {
        console.error('Error loading quizzes data:', error);
        quizzesData = [];
        return [];
    }
}

function getQuizzes() {
    return quizzesData;
}

function getQuizByLessonId(lessonId) {
    return quizzesData.find(quiz => quiz.lessonId === parseInt(lessonId));
}

function getQuestionsByQuizId(quizId) {
    const quiz = quizzesData.find(q => q.id === parseInt(quizId));
    return quiz ? quiz.questions : [];
}

function getQuestionById(quizId, questionId) {
    const quiz = quizzesData.find(q => q.id === parseInt(quizId));
    if (!quiz) return null;
    return quiz.questions.find(q => q.id === parseInt(questionId));
}
