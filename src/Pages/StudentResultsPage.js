import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { API } from "../config/api";
import UserInfo from "../Components/UserInfo/UserInfo.js";
import UserTests from "../Components/UserTests/UserTests.js";
import { useLoader } from "../contexts/LoaderContext";
import "./ProfilePage.css";

export default function StudentResultsPage() {
    const { userId } = useParams();
    const { showLoader, hideLoader } = useLoader();
    const [error, setError] = useState(null);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const authToken = localStorage.getItem("authToken");
        if (!authToken) {
            setError("Токен авторизації не знайдено");
            return;
        }

        showLoader();
        axios
            .get(API.USERS.BY_ID(userId), {
                headers: { Authorization: `Bearer ${authToken}` },
            })
            .then(() => {
                setReady(true);
                hideLoader();
            })
            .catch((err) => {
                console.error("Error fetching user:", err);
                setError("Не вдалося завантажити дані користувача");
                hideLoader();
            });
    }, [userId, showLoader, hideLoader]);

    if (!ready && !error) {
        return null;
    }

    if (error) {
        return <div style={{ color: "red", textAlign: "center", marginTop: "50px" }}>{error}</div>;
    }

    return (
        <div>
            <UserInfo userId={userId} />
            <UserTests userId={userId} />
        </div>
    );
}

