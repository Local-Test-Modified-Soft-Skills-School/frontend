import "./UserInfo.css";
import avatar from "../../Assets/Images/avatar.png";
import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getUserInfo } from '../../Redux/Actions/userActions.js';
import axios from "axios";
import { API } from "../../config/api";
import { useLoader } from "../../contexts/LoaderContext";

export default function UserInfo({ userId }) {
  const dispatch = useDispatch();
  const currentUserInfo = useSelector((state) => state.auth.userInfo);
  const isLoading = useSelector((state) => state.auth.loading);
  const [studentInfo, setStudentInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const { showLoader, hideLoader } = useLoader();

  useEffect(() => {
    if (userId) {
      setLoading(true);
      showLoader();
      const authToken = localStorage.getItem("authToken");
      axios
        .get(API.USERS.BY_ID(userId), {
          headers: { Authorization: `Bearer ${authToken}` },
        })
        .then((response) => {
          setStudentInfo(response.data);
          setLoading(false);
          hideLoader();
        })
        .catch((error) => {
          console.error("Error fetching student info:", error);
          setLoading(false);
          hideLoader();
        });
    } else if (!currentUserInfo) {
      showLoader();
      dispatch(getUserInfo());
    }
  }, [dispatch, currentUserInfo, userId, showLoader, hideLoader]);

  const userInfo = userId ? studentInfo : currentUserInfo;
  const isLoadingData = userId ? loading : isLoading;

  useEffect(() => {
    if (!isLoadingData && userInfo) {
      hideLoader();
    }
  }, [isLoadingData, userInfo, hideLoader]);

  if (isLoadingData || !userInfo) {
    return null;
  }

  return (
    <div className="userinfo_main">
      <div className="container rounded mt-2 mb-5 userinfo">
        <div className="row">
          <div className="col-md-3 border-right">
            <div className="d-flex flex-column align-items-center text-center p-3">
              <img className="avatar" src={avatar} alt="Avatar" />
              <span className="font-weight-bold">
                {userInfo.firstName} {userInfo.lastName}
              </span>
            </div>
          </div>
          <div className="col-md-9 border-right">
            <div className="p-4">
              <div className="basic_info">
                <div className="row">
                  <div className="col-md-12">
                    <div className="info">
                      <label className="labels">Напрямок:</label>
                      <span className="infotext">{userInfo.direction}</span>
                    </div>
                  </div>
                  <div className="col-md-12">
                    <div className="info">
                      <label className="labels">Курс:</label>
                      <span className="infotext">{userInfo.course}</span>
                    </div>
                  </div>
                  <div className="col-md-12">
                    <div className="info">
                      <label className="labels">Пошта:</label>
                      <span className="infotext">{userInfo.email}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
