/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: [
        "./src/**/*.{js,jsx,ts,tsx}",
        "./public/index.html"
    ],
    theme: {
        extend: {
            borderRadius: {
                lg: 'var(--radius)',
                md: 'calc(var(--radius) - 2px)',
                sm: 'calc(var(--radius) - 4px)'
            },
            colors: {
                background: 'hsl(var(--background))',
                foreground: 'hsl(var(--foreground))',
                card: {
                    DEFAULT: 'hsl(var(--card))',
                    foreground: 'hsl(var(--card-foreground))',
                    border: 'hsl(var(--card-border))'
                },
                popover: {
                    DEFAULT: 'hsl(var(--popover))',
                    foreground: 'hsl(var(--popover-foreground))'
                },
                primary: {
                    DEFAULT: 'hsl(var(--primary))',
                    foreground: 'hsl(var(--primary-foreground))',
                    glow: 'hsl(var(--primary-glow))'
                },
                secondary: {
                    DEFAULT: 'hsl(var(--secondary))',
                    foreground: 'hsl(var(--secondary-foreground))',
                    glow: 'hsl(var(--secondary-glow))'
                },
                accent: {
                    DEFAULT: 'hsl(var(--accent))',
                    foreground: 'hsl(var(--accent-foreground))',
                    glow: 'hsl(var(--accent-glow))'
                },
                muted: {
                    DEFAULT: 'hsl(var(--muted))',
                    foreground: 'hsl(var(--muted-foreground))'
                },
                destructive: {
                    DEFAULT: 'hsl(var(--destructive))',
                    foreground: 'hsl(var(--destructive-foreground))'
                },
                warning: {
                    DEFAULT: 'hsl(var(--warning))',
                    foreground: 'hsl(var(--warning-foreground))'
                },
                success: {
                    DEFAULT: 'hsl(var(--success))',
                    foreground: 'hsl(var(--success-foreground))'
                },
                border: 'hsl(var(--border))',
                input: 'hsl(var(--input))',
                ring: 'hsl(var(--ring))',
                terminal: {
                    bg: 'hsl(var(--terminal-bg))',
                    text: 'hsl(var(--terminal-text))',
                    prompt: 'hsl(var(--terminal-prompt))'
                }
            },
            boxShadow: {
                'neon-green': 'var(--shadow-neon-green)',
                'neon-cyan': 'var(--shadow-neon-cyan)',
                'neon-purple': 'var(--shadow-neon-purple)',
                'card': 'var(--shadow-card)',
                'glass': 'var(--shadow-glass)'
            },
            backgroundImage: {
                'gradient-cyber': 'var(--gradient-cyber)',
                'gradient-terminal': 'var(--gradient-terminal)',
                'gradient-glow': 'var(--gradient-glow)'
            },
            animation: {
                'matrix-rain': 'matrix-rain 3s linear infinite',
                'glitch': 'glitch 0.5s ease-in-out infinite',
                'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
                'scan-line': 'scan-line 4s linear infinite',
                'typing': 'typing-indicator 1.5s ease-in-out infinite',
                'flicker': 'flicker 3s ease-in-out infinite',
                'accordion-down': 'accordion-down 0.2s ease-out',
                'accordion-up': 'accordion-up 0.2s ease-out'
            },
            keyframes: {
                'accordion-down': {
                    from: { height: '0' },
                    to: { height: 'var(--radix-accordion-content-height)' }
                },
                'accordion-up': {
                    from: { height: 'var(--radix-accordion-content-height)' },
                    to: { height: '0' }
                }
            }
        }
    },
    plugins: [require("tailwindcss-animate")],
};