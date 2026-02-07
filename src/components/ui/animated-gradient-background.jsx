'use client';

import { cn } from '@/lib/utils';
import { useEffect, useState, useRef } from 'react';

export function AnimatedGradientBackground({
    children,
    className,
    containerClassName,
}) {
    const [mounted, setMounted] = useState(false);
    const containerRef = useRef(null);

    // State to hold particle data so it doesn't regenerate on re-renders
    const [particles, setParticles] = useState([]);
    const [swarmParticles, setSwarmParticles] = useState([]);

    // User's Custom Colors: Fire & Ice
    const colors = [
        'rgba(245, 158, 11, 1)', // Amber-500
        'rgba(209, 73, 10, 1)', // Red-Orange
        'rgba(255, 255, 255, 0.9)', // White
        'rgba(12, 53, 234, 1)', // Deep Blue
    ];

    useEffect(() => {
        setMounted(true);

        // Generate Background Particles ONCE
        const newParticles = [...Array(300)].map((_, i) => {
            const size = Math.random() * 5 + 1;
            const left = Math.random() * 100;
            const duration = Math.random() * 30 + 15;
            const delay = Math.random() * 40;
            const maxOpacity = Math.random() * 0.7 + 0.3;
            const color = colors[Math.floor(Math.random() * colors.length)];
            return { size, left, duration, delay, maxOpacity, color };
        });
        setParticles(newParticles);

        // Generate Swarm Particles ONCE
        const newSwarm = [...Array(20)].map((_, i) => {
            const size = Math.random() * 5 + 5;
            const color = colors[i % colors.length];
            const lag = Math.random() * 1.5 + 0.2;

            const driftX = (Math.random() - 0.5) * 150 + 'px';
            const driftY = (Math.random() - 0.5) * 150 + 'px';
            const driftDuration = Math.random() * 3 + 2 + 's';
            return { size, color, lag, driftX, driftY, driftDuration };
        });
        setSwarmParticles(newSwarm);

        const handleMouseMove = (e) => {
            if (!containerRef.current) return;
            const { clientX, clientY } = e;
            containerRef.current.style.setProperty('--mouse-x', `${clientX}px`);
            containerRef.current.style.setProperty('--mouse-y', `${clientY}px`);
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    if (!mounted) return null;

    return (
        <div
            ref={containerRef}
            className={cn(
                'relative flex h-screen w-full overflow-hidden bg-neutral-950 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-900/20 via-neutral-950 to-neutral-950',
                containerClassName,
            )}
            style={{
                '--mouse-x': '50vw',
                '--mouse-y': '50vh',
            }}
        >
            <style jsx>{`
                /* BACKGROUND PARTICLE ANIMATION */
                @keyframes float-up {
                    0% {
                        transform: translateY(110vh) scale(0.5);
                        opacity: 0;
                    }
                    40% {
                        opacity: var(--max-opacity);
                    }
                    100% {
                        transform: translateY(-10vh) scale(1.2);
                        opacity: 0;
                    }
                }

                /* CURSOR PARTICLE ANIMATION (Organic Drift) */
                @keyframes drift-around {
                    0% {
                        transform: translate(0, 0);
                    }
                    25% {
                        transform: translate(var(--drift-x), var(--drift-y));
                    }
                    50% {
                        transform: translate(
                            calc(var(--drift-x) * -0.5),
                            calc(var(--drift-y) * 1.5)
                        );
                    }
                    75% {
                        transform: translate(
                            calc(var(--drift-x) * -1.2),
                            calc(var(--drift-y) * -0.8)
                        );
                    }
                    100% {
                        transform: translate(0, 0);
                    }
                }

                .particle {
                    position: absolute;
                    border-radius: 50%;
                    animation: float-up linear infinite;
                    will-change: transform, opacity;
                }

                /* Swarm Container that Follows Mouse */
                .cursor-swarm-anchor {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 1px;
                    height: 1px;
                    pointer-events: none;
                    will-change: transform;
                    z-index: 50;
                    /* The ANCHOR moves with the mouse (laggy) */
                    transform: translate(var(--mouse-x), var(--mouse-y));
                    transition: transform var(--lag)
                        cubic-bezier(0.2, 0.8, 0.2, 1);
                }

                /* Individual Flake drifting INSIDE the anchor */
                .cursor-flake {
                    position: absolute;
                    top: 0;
                    left: 0;
                    border-radius: 50%;
                    /* The FLAKE drifts around the anchor */
                    animation: drift-around 3s ease-in-out infinite;
                    animation-direction: alternate;
                    /* Softening Effects */
                    filter: blur(1px); /* Heavy blur for 'cloud/glow' effect */
                    mix-blend-mode: screen; /* Additive blending for glow */
                    opacity: 0.3;
                }
            `}</style>

            {/* BACKGROUND PARTICLES (Original) */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                {particles.map((p, i) => (
                    <div
                        key={i}
                        className="particle"
                        style={{
                            width: `${p.size}px`,
                            height: `${p.size}px`,
                            left: `${p.left}%`,
                            background: p.color,
                            '--max-opacity': p.maxOpacity,
                            animationDuration: `${p.duration}s`,
                            animationDelay: `-${p.delay}s`,
                        }}
                    />
                ))}
            </div>

            {/* CURSOR SWARM PARTICLES (Organic Motion) */}
            <div className="absolute inset-0 z-50 pointer-events-none">
                {swarmParticles.map((p, i) => (
                    <div
                        key={`swarm-${i}`}
                        className="cursor-swarm-anchor"
                        style={{
                            '--lag': `${p.lag}s`,
                        }}
                    >
                        <div
                            className="cursor-flake"
                            style={{
                                width: `${p.size}px`,
                                height: `${p.size}px`,
                                background: p.color,
                                '--drift-x': p.driftX,
                                '--drift-y': p.driftY,
                                animationDuration: p.driftDuration,
                            }}
                        />
                    </div>
                ))}
            </div>

            <div className={cn('relative z-10 flex h-full w-full', className)}>
                {children}
            </div>
        </div>
    );
}
