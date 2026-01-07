import React, { useState } from 'react';
import { Settings, X } from 'lucide-react';

interface Props {
    mode: 'quiz' | 'flashcard';
    onConfirm: (config: { amount: number, difficulty: string }) => void;
    onCancel: () => void;
    loading: boolean;
}

export default function ConfigModal({ mode, onConfirm, onCancel, loading }: Props) {
    const [amount, setAmount] = useState(5);
    const [difficulty, setDifficulty] = useState("medium");

    return (
        <div className="glass-card animate-slide-up" style={{ position: 'relative' }}>
            <button
                onClick={onCancel}
                style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
            >
                <X size={24} />
            </button>

            <div className="flex-center" style={{ justifyContent: 'flex-start', marginBottom: '1.5rem', gap: '0.75rem' }}>
                <Settings size={28} color="var(--primary)" />
                <h2>{mode === 'quiz' ? 'Quiz Settings' : 'Flashcard Settings'}</h2>
            </div>

            <div className="flex-col gap-md">
                {/* Amount Slider */}
                <div>
                    <div className="flex-row" style={{ justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <label style={{ color: 'var(--text-muted)' }}>
                            {mode === 'quiz' ? 'Number of Questions' : 'Number of Cards'}
                        </label>
                        <span style={{ color: 'var(--primary)', fontWeight: 'bold', fontSize: '1.2rem' }}>{amount}</span>
                    </div>
                    <input
                        type="range"
                        min="3"
                        max="20"
                        value={amount}
                        onChange={(e) => setAmount(Number(e.target.value))}
                    />
                </div>

                {/* Difficulty */}
                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Difficulty</label>
                    <div className="option-grid">
                        {['easy', 'medium', 'hard'].map((level) => (
                            <button
                                key={level}
                                onClick={() => setDifficulty(level)}
                                className={`option-btn ${difficulty === level ? 'selected' : ''}`}
                            >
                                {level.charAt(0).toUpperCase() + level.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Action Button */}
                <button
                    className="btn btn-primary full-width"
                    onClick={() => onConfirm({ amount, difficulty })}
                    disabled={loading}
                    style={{ marginTop: '1rem' }}
                >
                    {loading ? 'Generating...' : (mode === 'quiz' ? 'Start Quiz' : 'Start Swotting')}
                </button>
            </div>
        </div>
    );
}
