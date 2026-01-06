import axios from "axios";
import { API } from "../config/api";


const register = async (formData) => {
  try {
    const response = await axios.post(API.AUTH.SIGNUP, formData);
    return response.data;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

const login = async (formData) => {
  try {

    const response = await axios.post(API.AUTH.SIGNIN, formData);
    return response.data;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

const logout = async (formData) => {

  localStorage.removeItem('authToken');
  localStorage.removeItem('userId');
};

export default {
  register,
  login,
  logout
};



