import React, { useState } from 'react';
import { Upload, BookOpen, ArrowRight } from 'lucide-react';
import ConfigModal from './ConfigModal';
import { api, type Question } from '../services/api';

interface Props {
    onQuizGenerated: (questions: Question[], mode: 'quiz' | 'flashcard') => void;
}

export default function HomeView({ onQuizGenerated }: Props) {
    const [mode, setMode] = useState<'upload' | 'topic'>('upload');
    const [file, setFile] = useState<File | null>(null);
    const [topic, setTopic] = useState('');

    // Flow states
    const [step, setStep] = useState<'input' | 'selection' | 'config'>('input');
    const [selectedMode, setSelectedMode] = useState<'quiz' | 'flashcard'>('quiz');
    const [loading, setLoading] = useState(false);

    const handleNext = () => {
        if (mode === 'upload' && !file) return;
        if (mode === 'topic' && !topic) return;
        setStep('selection');
    };

    const handleModeSelect = (m: 'quiz' | 'flashcard') => {
        setSelectedMode(m);
        setStep('config');
    };

    const handleGenerate = async (config: { amount: number, difficulty: string }) => {
        setLoading(true);
        try {
            let extractedText = '';

            if (mode === 'upload' && file) {
                const res = await api.extractText(file);
                extractedText = res.text;
            }

            const res = await api.generateQuiz({
                text: mode === 'upload' ? extractedText : undefined,
                topic: mode === 'topic' ? topic : undefined,
                amount: config.amount,
                difficulty: config.difficulty
            });

            onQuizGenerated(res.questions, selectedMode);
        } catch (err) {
            alert("Error generating quiz: " + err);
        } finally {
            setLoading(false);
        }
    };

    if (step === 'config') {
        return (
            <ConfigModal
                mode={selectedMode}
                onConfirm={handleGenerate}
                onCancel={() => setStep('selection')}
                loading={loading}
            />
        );
    }

    return (
        <div className="glass-card animate-slide-up text-center">
            {step === 'input' && (
                <>
                    <div style={{ marginBottom: '2rem' }}>
                        <h1 className="text-gradient">Smart Quizzer</h1>
                        <p>Generate AI-powered quizzes instantly.</p>
                    </div>

                    <div className="flex-center gap-md" style={{ marginBottom: '2rem' }}>
                        <button
                            className={`option-btn ${mode === 'upload' ? 'selected' : ''}`}
                            onClick={() => setMode('upload')}
                            style={{ flex: 1, padding: '1rem' }}
                        >
                            <Upload size={24} /> Upload File
                        </button>
                        <button
                            className={`option-btn ${mode === 'topic' ? 'selected' : ''}`}
                            onClick={() => setMode('topic')}
                            style={{ flex: 1, padding: '1rem' }}
                        >
                            <BookOpen size={24} /> Enter Topic
                        </button>
                    </div>

                    <div style={{ marginBottom: '2rem', minHeight: '120px' }}>
                        {mode === 'upload' ? (
                            <div
                                className="flex-center flex-col gap-sm"
                                style={{
                                    border: '2px dashed var(--glass-border)',
                                    borderRadius: '0.75rem',
                                    padding: '2rem',
                                    cursor: 'pointer',
                                    background: file ? 'rgba(251, 146, 60, 0.1)' : 'transparent',
                                    borderColor: file ? 'var(--primary)' : 'var(--glass-border)'
                                }}
                            >
                                <input
                                    type="file"
                                    id="file-upload"
                                    className="hidden"
                                    style={{ display: 'none' }}
                                    accept=".pdf,.txt"
                                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                                />
                                <label htmlFor="file-upload" style={{ cursor: 'pointer', width: '100%' }}>
                                    {file ? (
                                        <>
                                            <div style={{ color: 'var(--primary)' }}>📄 {file.name}</div>
                                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Click to change</span>
                                        </>
                                    ) : (
                                        <>
                                            <Upload size={32} color="var(--text-muted)" style={{ display: 'block', margin: '0 auto 0.5rem' }} />
                                            <span>Click to upload PDF or TXT</span>
                                        </>
                                    )}
                                </label>
                            </div>
                        ) : (
                            <input
                                type="text"
                                className="input-field"
                                placeholder="Enter topic..."
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleNext()}
                            />
                        )}
                    </div>

                    <button
                        className="btn btn-primary full-width"
                        onClick={handleNext}
                        disabled={(mode === 'upload' && !file) || (mode === 'topic' && !topic)}
                    >
                        Next Step <ArrowRight size={20} />
                    </button>
                </>
            )}

            {step === 'selection' && (
                <div className="animate-slide-up">
                    <h2 style={{ marginBottom: '1rem' }}>Choose Mode</h2>
                    <div style={{ padding: '1rem', background: 'var(--glass-bg)', borderRadius: '0.5rem', marginBottom: '2rem' }}>
                        <strong style={{ color: 'var(--primary)' }}>Selected:</strong> {mode === 'upload' ? file?.name : topic}
                    </div>

                    <div className="flex-col gap-md">
                        <button
                            className="btn btn-primary full-width"
                            onClick={() => handleModeSelect('quiz')}
                        >
                            <BookOpen size={20} /> Take Quiz
                        </button>
                        <button
                            className="btn btn-secondary full-width"
                            style={{ marginTop: '0.5rem' }}
                            onClick={() => handleModeSelect('flashcard')}
                        >
                            Swot with Flashcards
                        </button>
                        <button
                            className="btn"
                            style={{ background: 'transparent', color: 'var(--text-muted)', marginTop: '1rem' }}
                            onClick={() => setStep('input')}
                        >
                            Back
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
