import React, { useState } from 'react';
import { type Question } from '../services/api';
import { RotateCcw, FileText } from 'lucide-react';

interface Props {
    score: number;
    total: number;
    questions: Question[];
    onRestart: () => void;
}

export default function ResultsView({ score, total, questions, onRestart }: Props) {
    const percentage = Math.round((score / total) * 100);



    const [expanded, setExpanded] = useState<number | null>(null);

    const toggleExpand = (i: number) => {
        setExpanded(expanded === i ? null : i);
    };

    return (
        <div className="glass-card animate-slide-up" style={{ maxWidth: '800px' }}>
            <div className="text-center" style={{ marginBottom: '2rem' }}>
                <h1 style={{ marginBottom: '0.5rem' }}>Quiz Completed!</h1>

                <div style={{
                    fontSize: '4rem',
                    fontWeight: 'bold',
                    background: 'linear-gradient(to right, #fb923c, #ea580c)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    marginBottom: '1rem'
                }}>
                    {score} / {total}
                </div>

                <p style={{ fontSize: '1.2rem', color: percentage >= 60 ? '#4ade80' : '#f87171' }}>
                    {percentage >= 80 ? '🌟 Mastery!' : percentage >= 60 ? '👍 Good Job!' : '📚 Keep Studying'}
                </p>
            </div>

            {/* Actions */}
            <div className="flex-center gap-md" style={{ marginBottom: '2rem' }}>
                <button onClick={onRestart} className="btn btn-primary">
                    <RotateCcw size={20} /> New Quiz
                </button>

                {/* Placeholder for PDF Button */}
                <button className="btn btn-secondary" onClick={() => alert("PDF Export coming soon!")}>
                    <FileText size={20} /> Save PDF
                </button>
            </div>

            {/* Review List */}
            <div className="flex-col gap-sm">
                <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Review Answers</h2>
                {questions.map((q, i) => (
                    <div key={i} style={{
                        background: 'rgba(255,255,255,0.03)',
                        borderRadius: '0.5rem',
                        overflow: 'hidden',
                        border: '1px solid var(--glass-border)'
                    }}>
                        <div
                            onClick={() => toggleExpand(i)}
                            className="flex-row"
                            style={{ padding: '1rem', cursor: 'pointer', justifyContent: 'space-between', alignItems: 'center' }}
                        >
                            <div style={{ fontWeight: 500 }}>{i + 1}. {q.question}</div>
                            {/* Note: We don't store user answers in this view prop currently, 
                  so we can just show the correct answer or generic review.
                  Ideally we pass userAnswers to this view to show Check/X per question.
                  For now, listing Questions + Answers. 
              */}
                            <span style={{ fontSize: '1.5rem', color: 'var(--text-muted)' }}>{expanded === i ? '-' : '+'}</span>
                        </div>

                        {expanded === i && (
                            <div style={{ padding: '1rem', borderTop: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.2)' }}>
                                <div style={{ marginBottom: '0.5rem' }}>
                                    <strong style={{ color: '#22c55e' }}>Correct Answer:</strong> {q.answer}
                                </div>
                                <div>
                                    <strong style={{ color: 'var(--text-muted)' }}>Explanation:</strong>
                                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>{q.explanation}</p>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
