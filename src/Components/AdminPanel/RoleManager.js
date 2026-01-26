import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import {
    Card,
    Badge,
    Accordion,
    Spinner,
    OverlayTrigger,
    Tooltip,
    Alert,
} from "react-bootstrap";
import axios from "axios";
import { API } from "../../config/api";
import "./RoleManager.css";

const permissionLabels = {
    "page:main": "Головна сторінка",
    "page:profile": "Профіль",
    
    "page:admin_notifications": "Панель сповіщень",
    "notifications:send_user": "Надіслати користувачу",
    "notifications:send_group": "Надіслати групі",
    
    "page:constructor": "Конструктор тестів",
    "tests:create": "Створення тестів",
    
    "panel:skills": "Панель скілів",
    "skills:read": "Перегляд скілів",
    "skills:create": "Створення скілів",
    "skills:edit": "Редагування скілів",
    "skills:delete": "Видалення скілів",
    
    "panel:characteristics": "Панель характеристик",
    "characteristics:read": "Перегляд характеристик",
    "characteristics:create": "Створення характеристик",
    "characteristics:delete": "Видалення характеристик",
    
    "panel:users": "Панель користувачів",
    "users:view": "Перегляд користувачів",
    "users:edit_role": "Зміна ролі",
    "users:delete": "Видалення користувачів",
    "users:view_results": "Перегляд результатів",
    
    "panel:tests": "Панель тестів",
    "tests:delete": "Видалення тестів",
    
    "panel:roles": "Перегляд ролей",
    

    "panel:feedbacks": "Панель фідбеків",
    "feedback:read": "Перегляд фідбеків",
    "feedback:create": "Створення фідбеків",
    "feedback:manage": "Управління фідбеками",
};

const permissionDescriptions = {
    "page:main": "Доступ до головної сторінки з тестами",
    "page:profile": "Доступ до власного профілю та налаштувань",
    "page:admin_notifications": "Доступ до сторінки розсилки сповіщень",
    "notifications:send_user": "Надсилання сповіщень окремим користувачам",
    "notifications:send_group": "Надсилання сповіщень групі користувачів",
    "page:constructor": "Доступ до конструктора тестів",
    "tests:create": "Створення нових тестів",
    "panel:skills": "Доступ до адмін-панелі скілів",
    "skills:read": "Перегляд списку та деталей скілів (без редагування)",
    "skills:create": "Створення нових софт-скілів",
    "skills:edit": "Редагування існуючих софт-скілів",
    "skills:delete": "Видалення софт-скілів",
    "panel:characteristics": "Доступ до адмін-панелі характеристик",
    "characteristics:read": "Перегляд списку та деталей характеристик",
    "characteristics:create": "Створення нових характеристик",
    "characteristics:delete": "Видалення характеристик",
    "panel:users": "Доступ до адмін-панелі користувачів",
    "users:view": "Перегляд інформації про користувачів",
    "users:edit_role": "Зміна ролі користувачів",
    "users:delete": "Видалення облікових записів",
    "users:view_results": "Перегляд результатів тестів користувачів",
    "panel:tests": "Доступ до адмін-панелі тестів",
    "tests:delete": "Видалення тестів",
    "panel:roles": "Перегляд системних ролей (тільки читання)",
    "panel:feedbacks": "Доступ до панелі фідбеків",
    "feedback:read": "Перегляд надісланих фідбеків",
    "feedback:create": "Створення нових фідбеків для користувачів",
    "feedback:manage": "Редагування та видалення фідбеків",
};

const permissionCategories = {
    "Основні": ["page:main", "page:profile"],
    "Сповіщення": ["page:admin_notifications", "notifications:send_user", "notifications:send_group"],
    "Конструктор": ["page:constructor", "tests:create"],
    "Скіли": ["panel:skills", "skills:read", "skills:create", "skills:edit", "skills:delete"],
    "Характеристики": ["panel:characteristics", "characteristics:read", "characteristics:create", "characteristics:delete"],
    "Користувачі": ["panel:users", "users:view", "users:edit_role", "users:delete", "users:view_results"],
    "Тести": ["panel:tests", "tests:delete"],
    "Фідбеки": ["panel:feedbacks", "feedback:read", "feedback:create", "feedback:manage"],
    "Ролі": ["panel:roles"],
};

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

const InfoIcon = () => (
    <svg 
        className="info-icon" 
        viewBox="0 0 24 24" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: "20px", height: "20px", marginRight: "8px" }}
    >
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
        <path d="M12 16V12M12 8H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
);

function RoleManager() {
    const { userInfo } = useSelector((state) => state.auth);
    const isAdmin = userInfo?.role === "ADMIN";

    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (isAdmin) {
            fetchRoles();
        }
    }, [isAdmin]);

    const getAuthHeaders = () => ({
        headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
    });

    const fetchRoles = async () => {
        try {
            const response = await axios.get(API.ROLES.BASE, getAuthHeaders());
            setRoles(response.data);
        } catch (error) {
            console.error("Error fetching roles:", error);
            setError("Помилка завантаження ролей");
        } finally {
            setLoading(false);
        }
    };

    const formatPermissionLabel = (permission) => {
        return permissionLabels[permission] || permission;
    };

    const getPermissionsByCategory = (rolePermissions) => {
        if (rolePermissions.includes("*")) {
            return { hasAll: true, categories: {} };
        }

        const result = {};
        Object.entries(permissionCategories).forEach(([category, perms]) => {
            const matching = perms.filter(p => rolePermissions.includes(p));
            if (matching.length > 0) {
                result[category] = matching;
            }
        });
        return { hasAll: false, categories: result };
    };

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
        <>
            <div className="role-manager-header">
                <h2>Ролі</h2>
            </div>

            <div className="roles-grid">
                {roles.map((role) => {
                    const permData = getPermissionsByCategory(role.permissions);
                    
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
                                
                                <div className="role-permissions-section">
                                    <h6 className="permissions-title">Дозволи:</h6>
                                    
                                    {permData.hasAll ? (
                                        <Badge bg="success" className="permission-badge-all">
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                                                <polyline points="20 6 9 17 4 12"></polyline>
                                            </svg>
                                            Повний доступ до всіх функцій
                                        </Badge>
                                    ) : (
                                        <Accordion className="permissions-view-accordion">
                                            {Object.entries(permData.categories).map(([category, perms]) => (
                                                <Accordion.Item key={category} eventKey={category}>
                                                    <Accordion.Header>
                                                        <div className="permission-group-header">
                                                            <span>{category}</span>
                                                            <Badge bg="secondary" className="ms-2">
                                                                {perms.length}
                                                            </Badge>
                                                        </div>
                                                    </Accordion.Header>
                                                    <Accordion.Body>
                                                        <div className="permissions-view-list">
                                                            {perms.map((perm) => (
                                                                <OverlayTrigger
                                                                    key={perm}
                                                                    placement="top"
                                                                    delay={{ show: 300, hide: 100 }}
                                                                    overlay={
                                                                        <Tooltip id={`tooltip-${perm}`} className="permission-tooltip">
                                                                            {permissionDescriptions[perm] || perm}
                                                                        </Tooltip>
                                                                    }
                                                                >
                                                                    <div className="permission-item">
                                                                        <svg className="permission-check" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                                                            <polyline points="20 6 9 17 4 12"></polyline>
                                                                        </svg>
                                                                        <span className="permission-label">{formatPermissionLabel(perm)}</span>
                                                                    </div>
                                                                </OverlayTrigger>
                                                            ))}
                                                        </div>
                                                    </Accordion.Body>
                                                </Accordion.Item>
                                            ))}
                                        </Accordion>
                                    )}
                                </div>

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
        </>
    );
}

export default RoleManager;
