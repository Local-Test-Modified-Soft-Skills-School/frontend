import React, { createContext, useContext, useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getUserInfo } from '../Redux/Actions/userActions';
import { isTokenValid } from '../utils/authUtils';

const PermissionsContext = createContext({
    permissions: [],
    hasPermission: (permission) => false,
    loading: true,
});


export const PermissionsProvider = ({ children }) => {
    const dispatch = useDispatch();
    const { userInfo } = useSelector((state) => state.auth);
    const [permissions, setPermissions] = useState([]);
    const [loading, setLoading] = useState(true);

    const authToken = localStorage.getItem("authToken");
    const tokenValid = authToken && isTokenValid(authToken);

    useEffect(() => {
        if (!userInfo && tokenValid) {
            dispatch(getUserInfo());
        }
    }, [dispatch, userInfo, tokenValid]);

    useEffect(() => {
        if (userInfo) {
            const userPermissions = userInfo.permissions || [];
            setPermissions(userPermissions);
            setLoading(false);
        } else if (!tokenValid) {
            setPermissions([]);
            setLoading(false);
        }
    }, [userInfo, tokenValid]);

  
    const hasPermission = (permission) => {
        if (permissions.includes('*')) {
            return true;
        }
        return permissions.includes(permission);
    };

    return (
        <PermissionsContext.Provider value={{ permissions, hasPermission, loading }}>
            {children}
        </PermissionsContext.Provider>
    );
};


export const usePermissions = () => {
    return useContext(PermissionsContext);
};


export const usePermission = (permission) => {
    const { hasPermission, loading } = useContext(PermissionsContext);

    if (loading) {
        return false; 
    }

    return hasPermission(permission);
};

export default PermissionsContext;
