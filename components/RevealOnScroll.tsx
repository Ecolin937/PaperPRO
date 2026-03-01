import React, { useEffect, useRef, useState } from 'react';

interface RevealOnScrollProps {
  children: React.ReactNode;
  className?: string;
  delay?: number; // Délai en ms
}

const RevealOnScroll: React.FC<RevealOnScrollProps> = ({ children, className = "", delay = 0 }) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect(); // On arrête d'observer une fois visible (animation unique)
        }
      },
      {
        threshold: 0.15, // Déclenche quand 15% de l'élément est visible
        rootMargin: "0px 0px -50px 0px" // Petite marge pour ne pas déclencher tout en bas
      }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, []);

  const delayClass = delay === 100 ? 'delay-100' : delay === 200 ? 'delay-200' : delay === 300 ? 'delay-300' : delay === 500 ? 'delay-500' : '';

  return (
    <div 
      ref={ref} 
      className={`${className} transform transition-opacity duration-1000 ${isVisible ? `animate-fade-in-up opacity-100 ${delayClass}` : 'opacity-0 translate-y-8'}`}
    >
      {children}
    </div>
  );
};

export default RevealOnScroll;