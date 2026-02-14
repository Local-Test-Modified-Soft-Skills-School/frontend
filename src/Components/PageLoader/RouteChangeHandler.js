import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useLoader } from '../../contexts/LoaderContext';

const RouteChangeHandler = () => {
    const location = useLocation();
    const { showRouteLoader } = useLoader();
    const isFirstRender = useRef(true);

    useLayoutEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        showRouteLoader();
    }, [location.pathname, showRouteLoader]);

    return null;
};

export default RouteChangeHandler;
