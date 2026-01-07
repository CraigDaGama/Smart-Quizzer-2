import React, { useState } from 'react';
import { type Question } from '../services/api';
import { ArrowLeft, ArrowRight, RotateCcw, Check, X as XIcon } from 'lucide-react';

interface Props {
    questions: Question[];
    initialMode: 'quiz' | 'flashcard';
    onFinish: (score: number) => void;
}

export default function QuizPlayer({ questions, initialMode, onFinish }: Props) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [showExplanation, setShowExplanation] = useState(false);
    const [answers, setAnswers] = useState<Record<number, boolean>>({});
    const mode = initialMode; // No toggle state needed anymore

    const question = questions[currentIndex];
    // Mix answers only once per question ideally, but simpler here:
    // We'll just assume distractors + answer. The API should shuffle or we shuffle here.
    // For simplicity, we just use the list. 
    // Let's create options array if not present.

    // Memoize options to prevent re-shuffle on render
    const [shuffledOptions, setShuffledOptions] = useState<string[]>([]);

    React.useEffect(() => {
        const opts = [...question.distractors, question.answer];
        opts.sort(() => Math.random() - 0.5);
        setShuffledOptions(opts);
        setSelectedAnswer(null);
        setShowExplanation(false);
    }, [currentIndex, question]);

    const handleSelect = (option: string) => {
        if (selectedAnswer || mode === 'flashcard') return; // Lock if answered or flashcard
        setSelectedAnswer(option);

        // Auto show explanation
        setShowExplanation(true);

        // Reccord score
        const isCorrect = option === question.answer;
        setAnswers(prev => ({ ...prev, [currentIndex]: isCorrect }));
    };

    const nextQuestion = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(prev => prev + 1);
        } else {
            // Finish
            const score = Object.values(answers).filter(Boolean).length;
            onFinish(score);
        }
    };

    return (
        <div className="glass-card animate-slide-up" style={{ maxWidth: '600px' }}>

            {/* Header */}
            <div className="flex-row" style={{ justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Question {currentIndex + 1} / {questions.length}</span>
                <span className="badge" style={{ padding: '0.2rem 0.8rem', background: 'rgba(255,255,255,0.1)', borderRadius: '1rem', fontSize: '0.8rem' }}>
                    {mode === 'quiz' ? '📝 Quiz Mode' : '⚡ Flashcard Mode'}
                </span>
            </div>

            {/* Progress Bar */}
            <div style={{ height: '4px', background: 'var(--glass-border)', borderRadius: '2px', marginBottom: '2rem', overflow: 'hidden' }}>
                <div style={{
                    height: '100%',
                    background: 'var(--primary)',
                    width: `${((currentIndex + 1) / questions.length) * 100}%`,
                    transition: 'width 0.3s ease'
                }} />
            </div>

            {/* Question */}
            <h2 style={{ marginBottom: '2rem', fontSize: '1.25rem' }}>{question.question}</h2>

            {/* Flashcard Mode */}
            {mode === 'flashcard' ? (
                <div
                    className="flex-center flex-col text-center"
                    style={{
                        minHeight: '200px',
                        background: 'rgba(0,0,0,0.2)',
                        borderRadius: '1rem',
                        padding: '2rem',
                        cursor: 'pointer',
                        perspective: '1000px'
                    }}
                    onClick={() => setShowExplanation(!showExplanation)}
                >
                    {!showExplanation ? (
                        <div style={{ color: 'var(--text-muted)' }}>Tap to reveal answer</div>
                    ) : (
                        <div className="animate-slide-up">
                            <div style={{ fontWeight: 'bold', color: '#22c55e', fontSize: '1.2rem', marginBottom: '1rem' }}>{question.answer}</div>
                            <p>{question.explanation}</p>
                        </div>
                    )}
                </div>
            ) : (
                /* Quiz Mode */
                <div className="flex-col gap-sm">
                    {shuffledOptions.map((opt, idx) => {
                        let className = "quiz-option";
                        if (selectedAnswer) {
                            if (opt === question.answer) className += " correct";
                            else if (opt === selectedAnswer) className += " wrong";
                            else className += " disabled"; // fade others?
                        } else if (selectedAnswer === null) {
                            // hover effect handled in css
                        }

                        return (
                            <button
                                key={idx}
                                className={className}
                                onClick={() => handleSelect(opt)}
                                disabled={!!selectedAnswer}
                            >
                                <div className="flex-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span>{opt}</span>
                                    {selectedAnswer && opt === question.answer && <Check size={20} />}
                                    {selectedAnswer === opt && opt !== question.answer && <XIcon size={20} />}
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Footer / Explanation */}
            {(showExplanation || selectedAnswer) && (
                <div className="animate-slide-up" style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid var(--glass-border)' }}>
                    {mode === 'quiz' && (
                        <div style={{ marginBottom: '1.5rem' }}>
                            <strong style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Explanation:</strong>
                            <p style={{ margin: 0 }}>{question.explanation}</p>
                        </div>
                    )}

                    <button className="btn btn-primary full-width" onClick={nextQuestion}>
                        {currentIndex === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
                        <ArrowRight size={20} />
                    </button>
                </div>
            )}

            {/* Flashcard Next Button (Always visible if specific conditions?? No, stick to flow) */}
            {mode === 'flashcard' && (
                <div style={{ marginTop: '2rem' }}>
                    <button className="btn btn-primary full-width" onClick={nextQuestion}>
                        {currentIndex === questions.length - 1 ? 'Finish' : 'Next Card'}
                    </button>
                </div>
            )}

        </div>
    );
}
