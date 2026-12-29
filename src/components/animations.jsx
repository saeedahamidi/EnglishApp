import React, { useEffect, useRef, useState } from 'react';

// ========== SCROLL REVEAL COMPONENT ==========
export function ScrollReveal({ children, delay = 0, threshold = 0.3 }) {
  const [isVisible, setIsVisible] = useState(false);
  const domRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setTimeout(() => {
              setIsVisible(true);
            }, delay);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold }
    );

    if (domRef.current) {
      observer.observe(domRef.current);
    }

    return () => {
      if (domRef.current) {
        observer.unobserve(domRef.current);
      }
    };
  }, [delay, threshold]);

  return (
    <div
      ref={domRef}
      className={`transition-all duration-1000 transform ${
        isVisible
          ? 'opacity-100 translate-y-0'
          : 'opacity-0 translate-y-10'
      }`}
    >
      {children}
    </div>
  );
}

// ========== TYPEWRITER COMPONENT ==========
export function TypeWriter({ 
  texts = [], 
  speed = 100, 
  delay = 2000,
  loop = true,
  className = "" 
}) {
  const [currentText, setCurrentText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (texts.length === 0) return;

    let timeout;

    const currentString = texts[currentIndex];

    if (!isDeleting && charIndex < currentString.length) {
      // Typing effect
      timeout = setTimeout(() => {
        setCurrentText(prev => prev + currentString[charIndex]);
        setCharIndex(prev => prev + 1);
      }, speed);
    } else if (isDeleting && charIndex > 0) {
      // Deleting effect
      timeout = setTimeout(() => {
        setCurrentText(prev => prev.slice(0, -1));
        setCharIndex(prev => prev - 1);
      }, speed / 2);
    } else if (!isDeleting && charIndex === currentString.length) {
      // Pause at end
      timeout = setTimeout(() => {
        setIsDeleting(true);
      }, delay);
    } else if (isDeleting && charIndex === 0) {
      // Move to next text
      setIsDeleting(false);
      if (loop) {
        setCurrentIndex(prev => (prev + 1) % texts.length);
      } else if (currentIndex < texts.length - 1) {
        setCurrentIndex(prev => prev + 1);
      }
    }

    return () => clearTimeout(timeout);
  }, [charIndex, currentIndex, isDeleting, texts, speed, delay, loop]);

  return (
    <span className={`inline-block ${className}`}>
      {currentText}
      <span className="animate-pulse">|</span>
    </span>
  );
}

// ========== COUNT UP COMPONENT ==========
export function CountUp({ 
  end, 
  duration = 2000, 
  delay = 0,
  className = "",
  prefix = "",
  suffix = "",
  separator = ","
}) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const countRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !started) {
            setTimeout(() => {
              setStarted(true);
              startCountAnimation();
            }, delay);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    if (countRef.current) {
      observer.observe(countRef.current);
    }

    return () => {
      if (countRef.current) {
        observer.unobserve(countRef.current);
      }
    };
  }, [delay, started]);

  const startCountAnimation = () => {
    const startTime = Date.now();
    const endTime = startTime + duration;

    const animate = () => {
      const now = Date.now();
      const progress = Math.min(1, (now - startTime) / duration);

      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentCount = Math.floor(easeOutQuart * end);

      setCount(currentCount);

      if (now < endTime) {
        requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };

    requestAnimationFrame(animate);
  };

  const formatNumber = (num) => {
    if (separator) {
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, separator);
    }
    return num.toString();
  };

  return (
    <span ref={countRef} className={className}>
      {prefix}{formatNumber(count)}{suffix}
    </span>
  );
}

// Export as default object if needed
export default {
  ScrollReveal,
  TypeWriter,
  CountUp
};