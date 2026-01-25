import React from 'react';
import { usePermission } from '../contexts/PermissionsContext';


const Permission = ({ name, children, fallback = null }) => {
    const hasPermission = usePermission(name);

    if (hasPermission) {
        return children;
    }

    return fallback;
};

export default Permission;
