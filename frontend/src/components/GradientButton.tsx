import React, { ButtonHTMLAttributes } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary';
    isLoading?: boolean;
}

export default function GradientButton({
    children,
    variant = 'primary',
    isLoading,
    className = '',
    ...props
}: Props) {

    const baseStyle = "px-6 py-3 rounded-xl font-bold transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2";

    const variants = {
        primary: "bg-gradient-to-r from-orange-500 to-red-500 text-white hover:shadow-lg hover:shadow-orange-500/20 border-none",
        secondary: "bg-transparent border-2 border-orange-500 text-orange-400 hover:bg-orange-500/10"
    };

    // Note: Using inline styles for gradient if Tailwind is not fully set up or we want vanilla override
    // But sticking to classes logic assuming index.css handles utilities or we use inline style.
    // Since I am using Vanilla CSS mostly, let's make sure these classes map to something or use style.
    // Actually, I defined variables in index.css but not utility classes like 'bg-gradient-to-r'.
    // I should add a specific class or use style objects.
    // Let's use specific classes defined in a component CSS or inline styles for simplicity.

    const style: React.CSSProperties = variant === 'primary' ? {
        background: 'linear-gradient(135deg, var(--primary) 0%, #ea580c 100%)',
        color: 'white',
        border: 'none',
        boxShadow: '0 4px 15px rgba(249, 115, 22, 0.3)'
    } : {
        background: 'transparent',
        border: '2px solid var(--primary)',
        color: 'var(--primary)'
    };

    return (
        <button
            style={style}
            className={`${baseStyle} ${className}`}
            disabled={isLoading || props.disabled}
            {...props}
        >
            {isLoading ? (
                <span className="animate-spin text-xl">⟳</span>
            ) : children}
        </button>
    );
}
