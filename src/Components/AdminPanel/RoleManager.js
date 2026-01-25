import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import {
    Card,
    Button,
    Modal,
    Form,
    Toast,
    Badge,
    Accordion,
    Spinner,
    OverlayTrigger,
    Tooltip,
} from "react-bootstrap";
import axios from "axios";
import { API } from "../../config/api";
import "./RoleManager.css";

const permissionDescriptions = {
    "users:list": "Перегляд списку всіх користувачів в адмін-панелі (пошук, фільтрація користувачів)",
    "users:read": "Перегляд профілю будь-якого користувача та його даних (результати тестів, інформація)",
    "users:update": "Редагування даних користувачів: зміна ролі, оновлення профілю",
    "users:delete": "Видалення облікових записів користувачів з системи назавжди",
    "users:submit_results": "Проходження тестів та збереження своїх результатів у системі",
    
    "tests:list": "Перегляд списку всіх тестів на головній сторінці та в конструкторі",
    "tests:read": "Відкривання тестів, перегляд питань та проходження тестування",
    "tests:create": "Створення нових тестів через конструктор (додавання питань, налаштувань)",
    "tests:delete": "Видалення тестів з системи через конструктор",
    
    "questions:list": "Перегляд списку всіх питань у базі даних для тестів",
    "questions:read": "Перегляд детальної інформації про питання (текст, варіанти відповідей)",
    "questions:create": "Створення нових питань для тестів через конструктор",
    "questions:update": "Редагування існуючих питань: зміна тексту, варіантів відповідей",
    "questions:delete": "Видалення питань з бази даних",
    
    "softskills:list": "Перегляд списку всіх софт-скілів у системі",
    "softskills:read": "Перегляд детальної інформації про софт-скіл (опис, характеристики)",
    "softskills:create": "Створення нових софт-скілів через адмін-панель",
    "softskills:update": "Редагування існуючих софт-скілів: зміна назви, опису",
    "softskills:delete": "Видалення софт-скілів з системи",
    
    "characteristics:list": "Перегляд списку всіх характеристик для софт-скілів",
    "characteristics:read": "Перегляд детальної інформації про характеристику",
    "characteristics:create": "Створення нових характеристик для софт-скілів",
    "characteristics:delete": "Видалення характеристик з системи",
    
    "notifications:list": "Перегляд списку всіх сповіщень (своїх та надісланих)",
    "notifications:read": "Читання змісту сповіщень та відкривання деталей",
    "notifications:create": "Створення та надсилання нових сповіщень іншим користувачам",
    "notifications:update": "Позначення сповіщень як прочитаних",
    "notifications:delete": "Видалення сповіщень зі списку",
    "notifications:focus_group": "Надсилання сповіщень фокус-групі користувачів (масове розсилання)",
    
    "feedback:list": "Перегляд списку всіх відгуків користувачів системи",
    "feedback:read": "Читання детального змісту відгуків",
    "feedback:create": "Надсилання власних відгуків та пропозицій по системі",
    "feedback:update": "Редагування відгуків",
    "feedback:delete": "Видалення відгуків",
    
    "admin:panel": "Доступ до адмін-панелі: управління користувачами, софт-скілами, сповіщеннями",
    "admin:roles": "Перегляд та управління ролями: створення, редагування, видалення ролей та їх прав",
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

function RoleManager() {
    const { userInfo } = useSelector((state) => state.auth);
    const isAdmin = userInfo?.role === "ADMIN";

    const [roles, setRoles] = useState([]);
    const [permissions, setPermissions] = useState({ groups: {}, all: [] });
    const [loading, setLoading] = useState(true);

    const [showModal, setShowModal] = useState(false);
    const [editingRole, setEditingRole] = useState(null);
    const [formData, setFormData] = useState({
        name: "",
        key: "",
        description: "",
        permissions: [],
        inheritFrom: "",
    });

    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState("");
    const [toastVariant, setToastVariant] = useState("success");

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [roleToDelete, setRoleToDelete] = useState(null);

    useEffect(() => {
        if (isAdmin) {
            fetchRoles();
            fetchPermissions();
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
            showToastMessage("Помилка завантаження ролей", "danger");
        } finally {
            setLoading(false);
        }
    };

    const fetchPermissions = async () => {
        try {
            const response = await axios.get(API.ROLES.PERMISSIONS, getAuthHeaders());
            setPermissions(response.data);
        } catch (error) {
            console.error("Error fetching permissions:", error);
        }
    };

    const showToastMessage = (message, variant = "success") => {
        setToastMessage(message);
        setToastVariant(variant);
        setShowToast(true);
    };

    const handleCreateClick = () => {
        setEditingRole(null);
        setFormData({
            name: "",
            key: "",
            description: "",
            permissions: [],
            inheritFrom: "",
        });
        setShowModal(true);
    };

    const handleEditClick = (role) => {
        setEditingRole(role);
        setFormData({
            name: role.name,
            key: role.key,
            description: role.description || "",
            permissions: role.permissions || [],
            inheritFrom: role.inheritFrom || "",
        });
        setShowModal(true);
    };

    const handleDeleteClick = (role) => {
        setRoleToDelete(role);
        setShowDeleteModal(true);
    };

    const handleDeleteConfirm = async () => {
        if (!roleToDelete) return;

        try {
            await axios.delete(API.ROLES.BY_ID(roleToDelete._id), getAuthHeaders());
            showToastMessage("Роль успішно видалено");
            fetchRoles();
        } catch (error) {
            console.error("Error deleting role:", error);
            showToastMessage(
                error.response?.data?.message || "Помилка видалення ролі",
                "danger"
            );
        } finally {
            setShowDeleteModal(false);
            setRoleToDelete(null);
        }
    };

    const handlePermissionToggle = (permission) => {
        setFormData((prev) => ({
            ...prev,
            permissions: prev.permissions.includes(permission)
                ? prev.permissions.filter((p) => p !== permission)
                : [...prev.permissions, permission],
        }));
    };

    const handleGroupToggle = (groupPermissions) => {
        const allSelected = groupPermissions.every((p) =>
            formData.permissions.includes(p)
        );

        setFormData((prev) => ({
            ...prev,
            permissions: allSelected
                ? prev.permissions.filter((p) => !groupPermissions.includes(p))
                : [...new Set([...prev.permissions, ...groupPermissions])],
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingRole) {
                await axios.patch(
                    API.ROLES.BY_ID(editingRole._id),
                    {
                        name: formData.name,
                        description: formData.description,
                        permissions: formData.permissions,
                        inheritFrom: formData.inheritFrom || null,
                    },
                    getAuthHeaders()
                );
                showToastMessage("Роль успішно оновлено");
            } else {
                await axios.post(API.ROLES.BASE, formData, getAuthHeaders());
                showToastMessage("Роль успішно створено");
            }
            setShowModal(false);
            fetchRoles();
        } catch (error) {
            console.error("Error saving role:", error);
            showToastMessage(
                error.response?.data?.message || "Помилка збереження ролі",
                "danger"
            );
        }
    };

    const formatPermissionLabel = (permission) => {
        const permissionLabels = {
            "users:list": "Список користувачів",
            "users:read": "Профіль користувача",
            "users:update": "Редагувати профіль",
            "users:delete": "Видалити користувача",
            "users:submit_results": "Проходити тести",
            
            "tests:list": "Список тестів",
            "tests:read": "Проходити тести",
            "tests:create": "Створити тест",
            "tests:delete": "Видалити тест",
            
            "questions:list": "Список питань",
            "questions:read": "Переглянути питання",
            "questions:create": "Створити питання",
            "questions:update": "Редагувати питання",
            "questions:delete": "Видалити питання",
            
            "softskills:list": "Список софт-скілів",
            "softskills:read": "Переглянути софт-скіл",
            "softskills:create": "Створити софт-скіл",
            "softskills:update": "Редагувати софт-скіл",
            "softskills:delete": "Видалити софт-скіл",
            
            "characteristics:list": "Список характеристик",
            "characteristics:read": "Переглянути характеристику",
            "characteristics:create": "Створити характеристику",
            "characteristics:delete": "Видалити характеристику",
            
            "notifications:list": "Список сповіщень",
            "notifications:read": "Читати сповіщення",
            "notifications:create": "Надіслати сповіщення",
            "notifications:update": "Позначити прочитаним",
            "notifications:delete": "Видалити сповіщення",
            "notifications:focus_group": "Розсилка фокус-групі",
            
            "feedback:list": "Список відгуків",
            "feedback:read": "Читати відгуки",
            "feedback:create": "Надіслати відгук",
            "feedback:update": "Редагувати відгук",
            "feedback:delete": "Видалити відгук",
            
            "admin:panel": "Адмін-панель",
            "admin:roles": "Керування ролями",
        };
        
        return permissionLabels[permission] || permission;
    };

    if (!isAdmin) {
        return (
            <div className="role-manager-no-access">
                <p>Доступ заборонено. Тільки адміністратори можуть керувати ролями.</p>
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

    return (
        <>
            <div className="role-manager-header">
                <h2>Управління ролями</h2>
                <Button className="role-create-btn" onClick={handleCreateClick}>
                    + Нова роль
                </Button>
            </div>

            <div className="roles-grid">
                {roles.map((role) => (
                    <Card key={role._id} className="role-card">
                        <Card.Header className="role-card-header">
                            <div className="role-title">
                                {!role.isEditable && <LockIcon />}
                                <span className="role-name">{role.name}</span>
                                <Badge
                                    bg={role.isSystem ? "secondary" : "info"}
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
                            <div className="role-permissions">
                                {role.permissions.includes("*") ? (
                                    <Badge bg="success" className="permission-badge-all">
                                        Всі права
                                    </Badge>
                                ) : (
                                    <span className="permissions-count">
                                        {role.permissions.length} дозволів
                                    </span>
                                )}
                            </div>
                            <div className="role-actions">
                                {role.isEditable ? (
                                    <>
                                        <Button
                                            variant="primary"
                                            size="sm"
                                            onClick={() => handleEditClick(role)}
                                        >
                                            Редагувати
                                        </Button>
                                        {!role.isSystem && (
                                            <Button
                                                variant="danger"
                                                size="sm"
                                                onClick={() => handleDeleteClick(role)}
                                            >
                                                Видалити
                                            </Button>
                                        )}
                                    </>
                                ) : (
                                    <span className="role-locked-text">Нередагована</span>
                                )}
                            </div>
                        </Card.Body>
                    </Card>
                ))}
            </div>

            <Modal
                show={showModal}
                onHide={() => setShowModal(false)}
                size="lg"
                className="role-modal"
            >
                <Modal.Header closeButton className="role-modal-header">
                    <Modal.Title>
                        {editingRole ? "Редагувати роль" : "Створити роль"}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body className="role-modal-body">
                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                            <Form.Label>Назва ролі</Form.Label>
                            <Form.Control
                                type="text"
                                value={formData.name}
                                onChange={(e) =>
                                    setFormData({ ...formData, name: e.target.value })
                                }
                                placeholder="Модератор"
                                required
                                maxLength={50}
                            />
                        </Form.Group>

                        {!editingRole && (
                            <Form.Group className="mb-3">
                                <Form.Label>Ключ ролі</Form.Label>
                                <Form.Control
                                    type="text"
                                    value={formData.key}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            key: e.target.value.toUpperCase(),
                                        })
                                    }
                                    placeholder="MODERATOR"
                                    required
                                    maxLength={30}
                                />
                                <Form.Text className="text-muted">
                                    Унікальний ідентифікатор ролі (великими літерами)
                                </Form.Text>
                            </Form.Group>
                        )}

                        <Form.Group className="mb-3">
                            <Form.Label>Опис</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={2}
                                value={formData.description}
                                onChange={(e) =>
                                    setFormData({ ...formData, description: e.target.value })
                                }
                                placeholder="Опис ролі..."
                                maxLength={200}
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Успадкувати права від</Form.Label>
                            <Form.Select
                                value={formData.inheritFrom}
                                onChange={(e) =>
                                    setFormData({ ...formData, inheritFrom: e.target.value })
                                }
                            >
                                <option value="">-- Не успадковувати --</option>
                                {roles
                                    .filter((r) => r._id !== editingRole?._id && r.isEditable)
                                    .map((r) => (
                                        <option key={r._id} value={r._id}>
                                            {r.name} ({r.key})
                                        </option>
                                    ))}
                            </Form.Select>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Дозволи</Form.Label>
                            <Accordion className="permissions-accordion">
                                {Object.entries(permissions.groups).map(
                                    ([group, groupPerms]) => {
                                        const selectedCount = groupPerms.filter((p) =>
                                            formData.permissions.includes(p)
                                        ).length;

                                        return (
                                            <Accordion.Item key={group} eventKey={group}>
                                                <Accordion.Header>
                                                    <div className="permission-group-header">
                                                        <span>{group}</span>
                                                        <Badge bg="primary" className="ms-2">
                                                            {selectedCount}/{groupPerms.length}
                                                        </Badge>
                                                    </div>
                                                </Accordion.Header>
                                                <Accordion.Body>
                                                    <div className="permission-group-actions">
                                                        <Button
                                                            variant="outline-primary"
                                                            size="sm"
                                                            onClick={() => handleGroupToggle(groupPerms)}
                                                        >
                                                            {selectedCount === groupPerms.length
                                                                ? "Зняти всі"
                                                                : "Вибрати всі"}
                                                        </Button>
                                                    </div>
                                                    <div className="permissions-list">
                                                        {groupPerms.map((perm) => (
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
                                                                <div className="permission-checkbox-wrapper">
                                                                    <Form.Check
                                                                        type="checkbox"
                                                                        id={`perm-${perm}`}
                                                                        label={formatPermissionLabel(perm)}
                                                                        checked={formData.permissions.includes(perm)}
                                                                        onChange={() => handlePermissionToggle(perm)}
                                                                        className="permission-checkbox"
                                                                    />
                                                                </div>
                                                            </OverlayTrigger>
                                                        ))}
                                                    </div>
                                                </Accordion.Body>
                                            </Accordion.Item>
                                        );
                                    }
                                )}
                            </Accordion>
                        </Form.Group>

                        <div className="modal-actions">
                            <Button variant="secondary" onClick={() => setShowModal(false)}>
                                Скасувати
                            </Button>
                            <Button variant="primary" type="submit">
                                {editingRole ? "Зберегти" : "Створити"}
                            </Button>
                        </div>
                    </Form>
                </Modal.Body>
            </Modal>

            <Modal
                show={showDeleteModal}
                onHide={() => setShowDeleteModal(false)}
                centered
            >
                <Modal.Header closeButton className="deleteModalHeader">
                    <Modal.Title>Видалити роль?</Modal.Title>
                </Modal.Header>
                <Modal.Body className="deleteModalBody">
                    <p>
                        Ви впевнені, що хочете видалити роль{" "}
                        <strong>{roleToDelete?.name}</strong>?
                    </p>
                    <p className="delete-warning">
                        Користувачі з цією роллю втратять доступ!
                    </p>
                </Modal.Body>
                <Modal.Footer className="deleteModalFooter">
                    <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
                        Скасувати
                    </Button>
                    <Button variant="danger" onClick={handleDeleteConfirm}>
                        Видалити
                    </Button>
                </Modal.Footer>
            </Modal>

            <Toast
                onClose={() => setShowToast(false)}
                show={showToast}
                delay={3000}
                autohide
                className="role-toast"
                style={{
                    position: "fixed",
                    top: 20,
                    right: 20,
                    zIndex: 9999,
                    backgroundColor: toastVariant === "success" ? "#dff0d8" : "#f8d7da",
                }}
            >
                <Toast.Header
                    style={{
                        backgroundColor: toastVariant === "success" ? "#5cb85c" : "#dc3545",
                        color: "white",
                    }}
                >
                    <strong className="me-auto">
                        {toastVariant === "success" ? "Успішно" : "Помилка"}
                    </strong>
                </Toast.Header>
                <Toast.Body>{toastMessage}</Toast.Body>
            </Toast>
        </>
    );
}

export default RoleManager;
