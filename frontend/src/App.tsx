import { useState } from 'react';
import HomeView from './views/HomeView';
import QuizPlayer from './views/QuizPlayer';
import ResultsView from './views/ResultsView';
import { type Question } from './services/api';
import './index.css';

function App() {
  const [view, setView] = useState<'home' | 'quiz' | 'results'>('home');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [score, setScore] = useState(0);
  const [mode, setMode] = useState<'quiz' | 'flashcard'>('quiz');

  const startQuiz = (qs: Question[], selectedMode: 'quiz' | 'flashcard') => {
    setQuestions(qs);
    setMode(selectedMode);
    setScore(0);
    setView('quiz');
  };

  const finishQuiz = (finalScore: number) => {
    setScore(finalScore);
    setView('results');
  };

  const reset = () => {
    setQuestions([]);
    setScore(0);
    setView('home');
  };

  return (
    <div className="app-container">
      {view === 'home' && <HomeView onQuizGenerated={startQuiz} />}
      {view === 'quiz' && (
        <QuizPlayer
          questions={questions}
          initialMode={mode}
          onFinish={finishQuiz}
        />
      )}
      {view === 'results' && (
        <ResultsView
          score={score}
          total={questions.length}
          onRestart={reset}
          questions={questions}
        />
      )}
    </div>
  );
}

export default App;
