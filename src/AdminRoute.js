import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { getUserInfo } from './Redux/Actions/userActions';
import { isTokenValid, clearAuthData } from './utils/authUtils';

const AdminRoute = ({ children }) => {
  const dispatch = useDispatch();
  const [isUserChecked, setIsUserChecked] = useState(false);

  const { userInfo } = useSelector((state) => state.auth);
  const authToken = window.localStorage.getItem("authToken");
  const tokenValid = authToken && isTokenValid(authToken);

  useEffect(() => {
    if (!userInfo && tokenValid) {
      dispatch(getUserInfo());
    } else {
      setIsUserChecked(true);
    }
  }, [dispatch, userInfo, tokenValid]);

  useEffect(() => {
    if (userInfo || !tokenValid) {
      setIsUserChecked(true);
    }
  }, [userInfo, tokenValid]);

  useEffect(() => {
    if (authToken && !tokenValid) {
      clearAuthData();
    }
  }, [authToken, tokenValid]);

  if (!isUserChecked) {
    return <div></div>;
  }

  if (!tokenValid || (tokenValid && userInfo?.role !== 'ADMIN')) {
    return <Navigate to="/main" replace />;
  }

  return children;
};

export default AdminRoute;

