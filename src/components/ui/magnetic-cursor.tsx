import React, { useRef, useEffect, FC, ReactNode, useState } from 'react';
import gsap from 'gsap';
import { vec2, Vec2 } from 'vecteur';

export interface MagneticCursorProps {
  children?: ReactNode;
  magneticFactor?: number;
  lerpAmount?: number;
  hoverPadding?: number;
  hoverAttribute?: string;
  cursorSize?: number;
  cursorColor?: string;
  blendMode?: 'difference' | 'exclusion' | 'normal' | 'screen' | 'overlay';
  cursorClassName?: string;
  shape?: 'circle' | 'square' | 'rounded-square';
  disableOnTouch?: boolean;
  speedMultiplier?: number;
  maxScaleX?: number;
  maxScaleY?: number;
  contrastBoost?: number;
}

interface CursorState {
  el: HTMLDivElement | null;
  pos: {
    current: Vec2;
    target: Vec2;
    previous: Vec2;
  };
  hover: { isHovered: boolean };
  isDetaching: boolean;
}

export const MagneticCursor: FC<MagneticCursorProps> = ({
  children,
  lerpAmount = 0.12,
  magneticFactor = 0.2,
  hoverPadding = 8,
  hoverAttribute = 'data-magnetic',
  cursorSize = 22,
  cursorColor = 'white',
  blendMode = 'exclusion',
  cursorClassName = '',
  shape = 'circle',
  disableOnTouch = true,
  speedMultiplier = 0.02,
  maxScaleX = 0.8,
  maxScaleY = 0.3,
}) => {
  const cursorRef = useRef<HTMLDivElement>(null);
  const cursorStateRef = useRef<CursorState | null>(null);
  const hoveredElRef = useRef<HTMLElement | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const configRef = useRef({
    magneticFactor,
    speedMultiplier,
    maxScaleX,
    maxScaleY,
    cursorSize,
    lerpAmount,
    hoverPadding,
    cursorColor,
    shape,
  });

  useEffect(() => {
    configRef.current = {
      magneticFactor,
      speedMultiplier,
      maxScaleX,
      maxScaleY,
      cursorSize,
      lerpAmount,
      hoverPadding,
      cursorColor,
      shape,
    };
  }, [magneticFactor, speedMultiplier, maxScaleX, maxScaleY, cursorSize, lerpAmount, hoverPadding, cursorColor, shape]);

  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);

  useEffect(() => {
    if (disableOnTouch && isTouchDevice) return;
    const cursorEl = cursorRef.current;
    if (!cursorEl) return;

    gsap.set(cursorEl, { xPercent: -50, yPercent: -50 });

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const detachDuration = prefersReducedMotion ? 0.08 : 0.25;

    if (!cursorStateRef.current) {
      cursorStateRef.current = {
        el: cursorEl,
        pos: {
          current: vec2(-100, -100),
          target: vec2(-100, -100),
          previous: vec2(-100, -100),
        },
        hover: { isHovered: false },
        isDetaching: false,
      };
    }

    const detachCursor = (instant = false) => {
      const state = cursorStateRef.current;
      if (!state) return;

      hoveredElRef.current = null;
      state.hover.isHovered = false;
      state.isDetaching = true;

      const { cursorSize, cursorColor, shape } = configRef.current;
      const shapeBorderRadius = shape === 'circle' ? '50%' : shape === 'square' ? '0' : '8px';

      gsap.killTweensOf(cursorEl);
      if (instant) {
        gsap.set(cursorEl, {
          width: cursorSize,
          height: cursorSize,
          borderRadius: shapeBorderRadius,
          backgroundColor: cursorColor,
          scaleX: 1,
          scaleY: 1,
          rotate: 0,
        });
        state.isDetaching = false;
      } else {
        gsap.to(cursorEl, {
          width: cursorSize,
          height: cursorSize,
          borderRadius: shapeBorderRadius,
          backgroundColor: cursorColor,
          scaleX: 1,
          scaleY: 1,
          duration: detachDuration,
          ease: 'power3.out',
          overwrite: 'all',
          onComplete: () => {
            if (state) state.isDetaching = false;
          },
        });
      }
    };

    const attachToElement = (el: HTMLElement) => {
      const state = cursorStateRef.current;
      if (!state) return;

      const { hoverPadding, magneticFactor, cursorColor } = configRef.current;
      hoveredElRef.current = el;
      state.hover.isHovered = true;
      state.isDetaching = false;

      const bounds = el.getBoundingClientRect();
      const computedStyle = window.getComputedStyle(el);
      const magneticColor = el.getAttribute('data-magnetic-color') || cursorColor;
      const dynamicPadding = hoverPadding * (1 + magneticFactor);
      const centerX = bounds.left + bounds.width / 2;
      const centerY = bounds.top + bounds.height / 2;

      gsap.killTweensOf(cursorEl);
      gsap.to(cursorEl, {
        x: centerX,
        y: centerY,
        width: bounds.width + dynamicPadding * 2,
        height: bounds.height + dynamicPadding * 2,
        borderRadius: computedStyle.borderRadius || '12px',
        backgroundColor: magneticColor,
        scaleX: 1,
        scaleY: 1,
        rotate: 0,
        duration: 0.25,
        ease: 'power3.out',
        overwrite: 'all',
      });
    };

    const update = () => {
      const state = cursorStateRef.current;
      if (!state) return;

      // Fail-safe check: If currently snapped to an element, verify it still exists in the DOM
      if (state.hover.isHovered) {
        const hoveredEl = hoveredElRef.current;
        if (!hoveredEl || !hoveredEl.isConnected || !document.body.contains(hoveredEl)) {
          // Element unmounted / route changed / DOM updated
          detachCursor(true);
          return;
        }

        // Distance fail-safe: if cursor drifted outside bounds + padding, detach
        const rect = hoveredEl.getBoundingClientRect();
        const tolerance = 40;
        if (
          state.pos.target.x < rect.left - tolerance ||
          state.pos.target.x > rect.right + tolerance ||
          state.pos.target.y < rect.top - tolerance ||
          state.pos.target.y > rect.bottom + tolerance
        ) {
          detachCursor();
          return;
        }

        // Keep centered on the element if the element moves/scrolls
        const dynamicPadding = configRef.current.hoverPadding * (1 + configRef.current.magneticFactor);
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        gsap.set(cursorEl, {
          x: centerX,
          y: centerY,
          width: rect.width + dynamicPadding * 2,
          height: rect.height + dynamicPadding * 2,
        });
        return;
      }

      const { speedMultiplier, maxScaleX, maxScaleY, lerpAmount } = configRef.current;
      const effectiveLerp = prefersReducedMotion ? 1 : lerpAmount;

      state.pos.current.lerp(state.pos.target, effectiveLerp);
      const delta = state.pos.current.clone().sub(state.pos.previous);
      state.pos.previous.copy(state.pos.current);

      if (state.isDetaching) {
        gsap.set(cursorEl, {
          x: state.pos.current.x,
          y: state.pos.current.y,
          scaleX: 1,
          scaleY: 1,
          rotate: 0,
          overwrite: 'auto',
        });
      } else {
        const speed = Math.sqrt(delta.x * delta.x + delta.y * delta.y) * speedMultiplier;
        gsap.set(cursorEl, {
          x: state.pos.current.x,
          y: state.pos.current.y,
          rotate: Math.atan2(delta.y, delta.x) * (180 / Math.PI),
          scaleX: 1 + Math.min(speed, maxScaleX),
          scaleY: 1 - Math.min(speed, maxScaleY),
          overwrite: 'auto',
        });
      }
    };

    const initializePosition = (event: PointerEvent) => {
      const state = cursorStateRef.current;
      if (!state) return;
      const x = event.clientX;
      const y = event.clientY;
      state.pos.current.x = x;
      state.pos.current.y = y;
      state.pos.target.x = x;
      state.pos.target.y = y;
      state.pos.previous.x = x;
      state.pos.previous.y = y;
      gsap.set(cursorEl, { x, y, opacity: 1 });
    };

    const onPointerMove = (event: PointerEvent) => {
      const state = cursorStateRef.current;
      if (!state) return;

      state.pos.target.x = event.clientX;
      state.pos.target.y = event.clientY;

      const isInViewport =
        event.clientX >= 0 &&
        event.clientX <= window.innerWidth &&
        event.clientY >= 0 &&
        event.clientY <= window.innerHeight;

      gsap.to(cursorEl, { opacity: isInViewport ? 1 : 0, duration: 0.2, overwrite: 'auto' });

      // Check magnetic hover via event delegation
      const target = event.target as HTMLElement | null;
      if (target) {
        const magneticTarget = target.closest(`[${hoverAttribute}]`) as HTMLElement | null;
        if (magneticTarget) {
          if (hoveredElRef.current !== magneticTarget) {
            attachToElement(magneticTarget);
          }
        } else if (state.hover.isHovered) {
          detachCursor();
        }
      }
    };

    const handlePointerDown = () => {
      // When user clicks/presses, release magnetic trap immediately so it never gets stuck
      detachCursor(true);
    };

    const handleClick = () => {
      // Force detach on click
      detachCursor(true);
    };

    const handleMouseLeave = () => gsap.to(cursorEl, { opacity: 0, duration: 0.25 });
    const handleMouseEnter = () => gsap.to(cursorEl, { opacity: 1, duration: 0.25 });

    gsap.ticker.add(update);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointermove', initializePosition, { once: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('click', handleClick, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      gsap.ticker.remove(update);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('click', handleClick);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, [disableOnTouch, isTouchDevice, hoverPadding, hoverAttribute, cursorColor, shape]);

  if (disableOnTouch && isTouchDevice) return <>{children}</>;

  const styles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    zIndex: 9999,
    pointerEvents: 'none',
    willChange: 'transform, width, height, border-radius',
    backgroundColor: cursorColor,
    mixBlendMode: blendMode as any,
    width: cursorSize,
    height: cursorSize,
    borderRadius: shape === 'circle' ? '50%' : shape === 'square' ? '0' : '8px',
    transform: 'translateZ(0)',
  };

  return (
    <>
      <div ref={cursorRef} className={`magnetic-cursor ${cursorClassName}`} style={styles} />
      {children}
    </>
  );
};

export default MagneticCursor;