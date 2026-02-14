import React from 'react';
import { useLoader } from '../../contexts/LoaderContext';
import './PageLoader.css';

const PageLoader = () => {
    const { overlayId } = useLoader();

    return (
        <div id={overlayId} className="page-loader-overlay">
            <div className="page-loader-content">
                <div className="page-loader-spinner">
                    <div className="spinner-ring"></div>
                    <div className="spinner-ring"></div>
                    <div className="spinner-ring"></div>
                </div>
                <p className="page-loader-text">Завантаження...</p>
            </div>
        </div>
    );
};

export default PageLoader;
