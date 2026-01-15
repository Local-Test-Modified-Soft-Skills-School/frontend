import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { isTokenValid, clearAuthData } from './utils/authUtils';

export default function PrivateRoute({ children }) {
    const { userInfo } = useSelector((state) => state.auth);
    const storedToken = localStorage.getItem("authToken");

    const tokenValid = storedToken && isTokenValid(storedToken);

    if (userInfo?.token || tokenValid) {
        return children;
    } else {
        if (storedToken && !tokenValid) {
            clearAuthData();
        }
        return <Navigate to="/login" />;
    }
}
