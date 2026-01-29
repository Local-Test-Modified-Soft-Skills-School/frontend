import React, { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import {
    Card,
    Badge,
    Spinner,
} from "react-bootstrap";
import axios from "axios";
import { API } from "../../config/api";
import "./RoleManager.css";



const LockIcon = () => (
    <svg
        className="role-lock-icon"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path
            d="M19 11H5C3.89543 11 3 11.8954 3 13V20C3 21.1046 3.89543 22 5 22H19C20.1046 22 21 21.1046 21 20V13C21 11.8954 20.1046 11 19 11Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
        <path
            d="M7 11V7C7 5.67392 7.52678 4.40215 8.46447 3.46447C9.40215 2.52678 10.6739 2 12 2C13.3261 2 14.5979 2.52678 15.5355 3.46447C16.4732 4.40215 17 5.67392 17 7V11"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);



function RoleManager() {
    const { userInfo } = useSelector((state) => state.auth);
    const isAdmin = userInfo?.role === "ADMIN";

    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const getAuthHeaders = () => ({
        headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
    });

    const fetchRoles = useCallback(async () => {
        try {
            const response = await axios.get(API.ROLES.BASE, getAuthHeaders());
            setRoles(response.data);
        } catch (error) {
            console.error("Error fetching roles:", error);
            setError("Помилка завантаження ролей");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (isAdmin) {
            fetchRoles();
        }
    }, [isAdmin, fetchRoles]);







    if (!isAdmin) {
        return (
            <div className="role-manager-no-access">
                <p>Доступ заборонено. Тільки адміністратори можуть переглядати ролі.</p>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="role-manager-loading">
                <Spinner animation="border" variant="primary" />
                <p>Завантаження...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="role-manager-no-access">
                <p>{error}</p>
            </div>
        );
    }

    return (
        <div className="role-manager-wrapper">
            <div className="role-manager-header">
                <h2>Ролі</h2>
            </div>

            <div className="roles-grid">
                {roles.map((role) => {

                    return (
                        <Card key={role._id} className="role-card">
                            <Card.Header className="role-card-header">
                                <div className="role-title">
                                    <LockIcon />
                                    <span className="role-name">{role.name}</span>
                                    <Badge
                                        bg={role.key === "ADMIN" ? "danger" : role.key === "EXPERT" ? "warning" : "primary"}
                                        className="role-badge"
                                    >
                                        {role.key}
                                    </Badge>
                                </div>
                            </Card.Header>
                            <Card.Body>
                                {role.description && (
                                    <p className="role-description">{role.description}</p>
                                )}



                                <div className="role-status">
                                    <span className="role-locked-text">
                                        <LockIcon /> Системна роль
                                    </span>
                                </div>
                            </Card.Body>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}

export default RoleManager;
