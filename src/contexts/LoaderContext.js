import React, { createContext, useContext, useCallback, useRef } from 'react';

const LoaderContext = createContext();

const MIN_DISPLAY_TIME = 600;
const OVERLAY_ID = 'global-page-loader';

function getOverlayElement() {
    return document.getElementById(OVERLAY_ID);
}

export function LoaderProvider({ children }) {
    const countRef = useRef(0);
    const showTimeRef = useRef(null);
    const hideTimerRef = useRef(null);
    const routeTimerRef = useRef(null);

    const showLoader = useCallback(() => {
        countRef.current += 1;

        if (hideTimerRef.current) {
            clearTimeout(hideTimerRef.current);
            hideTimerRef.current = null;
        }

        if (countRef.current >= 1) {
            showTimeRef.current = Date.now();
            const el = getOverlayElement();
            if (el) el.classList.add('visible');
        }
    }, []);

    const hideLoader = useCallback(() => {
        countRef.current = Math.max(0, countRef.current - 1);

        if (countRef.current === 0) {
            const elapsed = Date.now() - (showTimeRef.current || 0);
            const remaining = Math.max(0, MIN_DISPLAY_TIME - elapsed);

            const doHide = () => {
                const el = getOverlayElement();
                if (el) el.classList.remove('visible');
                hideTimerRef.current = null;
            };

            if (remaining > 0) {
                hideTimerRef.current = setTimeout(doHide, remaining);
            } else {
                doHide();
            }
        }
    }, []);

    const showRouteLoader = useCallback(() => {
        const el = getOverlayElement();
        if (el) el.classList.add('visible');
        showTimeRef.current = Date.now();

        if (routeTimerRef.current) {
            clearTimeout(routeTimerRef.current);
        }

        routeTimerRef.current = setTimeout(() => {
            if (countRef.current === 0) {
                const elapsed = Date.now() - (showTimeRef.current || 0);
                const remaining = Math.max(0, MIN_DISPLAY_TIME - elapsed);

                const doHide = () => {
                    const el = getOverlayElement();
                    if (el && countRef.current === 0) el.classList.remove('visible');
                };

                if (remaining > 0) {
                    setTimeout(doHide, remaining);
                } else {
                    doHide();
                }
            }
        }, 100);
    }, []);

    return (
        <LoaderContext.Provider value={{ showLoader, hideLoader, showRouteLoader, overlayId: OVERLAY_ID }}>
            {children}
        </LoaderContext.Provider>
    );
}

export function useLoader() {
    const context = useContext(LoaderContext);
    if (!context) {
        throw new Error('useLoader must be used within a LoaderProvider');
    }
    return context;
}
