import axios from 'axios';
import { API } from '../../config/api';
import { axiosWithRetry, getErrorMessage } from '../../utils/apiRetry';
import { clearAuthData } from '../../utils/authUtils';


export const loginUser = (formData) => async (dispatch) => {
  try {
    const response = await axiosWithRetry(
      () => axios.post(API.AUTH.SIGNIN, formData)
    );

    if (response.data && response.data.token) {
      localStorage.removeItem('cachedUserInfo');
      localStorage.setItem('authToken', response.data.token);
      localStorage.setItem('userId', response.data._id);

      dispatch({ type: 'LOGIN_SUCCESS', payload: response.data });

      return response.data;
    } else {
      throw new Error('Помилка авторизації.');
    }
  } catch (error) {
    const errorMessage = getErrorMessage(error);

    dispatch({
      type: 'LOGIN_FAIL',
      payload: errorMessage,
    });
    throw new Error(errorMessage);
  }
};



export const fetchUserNotifications = async () => {
  const token = localStorage.getItem("authToken");

  if (!token) {
    throw new Error("User is not authenticated");
  }

  try {
    const response = await axiosWithRetry(
      () => axios.get(API.NOTIFICATIONS.USER_NOTIFICATIONS, {
        headers: { Authorization: `Bearer ${token}` }
      })
    );
    return response.data;
  } catch (error) {
    console.error("Failed to fetch notifications:", error);
    const errorMessage = getErrorMessage(error);
    throw new Error(errorMessage);
  }
};

export const registerUser = (formData) => async (dispatch) => {
  try {
    const response = await axiosWithRetry(
      () => axios.post(API.AUTH.SIGNUP, formData)
    );

    dispatch({ type: 'REGISTER_SUCCESS', payload: response.data });
    return response.data;
  } catch (error) {
    const errorMessage = getErrorMessage(error);

    dispatch({ type: 'REGISTER_FAIL', payload: errorMessage });
    throw new Error(errorMessage);
  }
};

export const getUserInfo = () => async (dispatch) => {
  try {
    const token = localStorage.getItem('authToken');
    const userId = localStorage.getItem('userId');

    if (!token || !userId) {
      throw new Error("User is not authenticated");
    }

    const cachedUserInfo = localStorage.getItem('cachedUserInfo');

    if (cachedUserInfo) {
      dispatch({ type: 'FETCH_USER_SUCCESS', payload: JSON.parse(cachedUserInfo) });
    }

    const cacheKey = `getUserInfo:${userId}`;

    const response = await axiosWithRetry(
      () => axios.get(API.USERS.BY_ID(userId), {
        headers: { Authorization: `Bearer ${token}` },
      }),
      cacheKey
    );

    localStorage.setItem('cachedUserInfo', JSON.stringify(response.data));
    dispatch({ type: 'FETCH_USER_SUCCESS', payload: response.data });
  } catch (error) {
    const errorMessage = getErrorMessage(error);
    dispatch({ type: 'FETCH_USER_FAIL', payload: errorMessage });
    console.error("Error fetching user info:", error);
  }
};




export const logout = () => (dispatch) => {
  clearAuthData();
  dispatch({ type: 'LOGOUT' });
  window.location.href = '/login';
};