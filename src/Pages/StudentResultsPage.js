import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { API } from "../config/api";
import UserInfo from "../Components/UserInfo/UserInfo.js";
import UserTests from "../Components/UserTests/UserTests.js";
import "./ProfilePage.css";

export default function StudentResultsPage() {
    const { userId } = useParams();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const authToken = localStorage.getItem("authToken");
        if (!authToken) {
            setError("Токен авторизації не знайдено");
            setLoading(false);
            return;
        }

        axios
            .get(API.USERS.BY_ID(userId), {
                headers: { Authorization: `Bearer ${authToken}` },
            })
            .then(() => {
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error fetching user:", err);
                setError("Не вдалося завантажити дані користувача");
                setLoading(false);
            });
    }, [userId]);

    if (loading) {
        return <div style={{ color: "white", textAlign: "center", marginTop: "50px" }}>Завантаження...</div>;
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
