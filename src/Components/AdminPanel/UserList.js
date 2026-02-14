import React, { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Card,
  Col,
  Row,
  Button,
  Modal,
  Form,
  Toast,
  Pagination,
  Badge,
} from "react-bootstrap";
import axios from "axios";
import { API } from "../../config/api";
import "./UserList.css";
import uimg from "../../Assets/Images/avatar.png";

function UserList() {
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);
  const isAdmin = userInfo?.role === "ADMIN";

  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [usersPerPage] = useState(6);

  const [searchQuery, setSearchQuery] = useState("");
  const [directionFilter, setDirectionFilter] = useState("");
  const [courseFilter, setCourseFilter] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastVariant, setToastVariant] = useState("success");
  const [currentUser, setCurrentUser] = useState({});

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [directionOptions] = useState([
    "Web-programming",
    "Data science",
    "Business Analysis",
    "DevOps",
    "Management",
    "Digital Economy",
    "Digital Marketing and sales",
  ]);
  const [courseOptions] = useState([1, 2, 3, 4]);
  const [roles, setRoles] = useState([]);

  const [editFormData, setEditFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    direction: "",
    course: "",
    role: "",
  });

  useEffect(() => {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      console.error("Auth token is not available.");
      return;
    }
    fetchUsers(authToken);
    if (isAdmin) {
      fetchRoles(authToken);
    }
  }, [isAdmin]);

  /* eslint-disable react-hooks/exhaustive-deps */
  const filterUsers = useCallback(() => {
    let filtered = users.filter((user) => {
      const fullName = `${user.firstName} ${user.lastName}`.toLowerCase();
      const email = user.email.toLowerCase();
      const matchesQuery =
        fullName.includes(searchQuery.toLowerCase()) ||
        email.includes(searchQuery.toLowerCase());

      const matchesDirection =
        !directionFilter || user.direction === directionFilter;

      const matchesCourse = !courseFilter || user.course === courseFilter;

      return matchesQuery && matchesDirection && matchesCourse;
    });

    setFilteredUsers(filtered);
    setCurrentPage(1);
  }, [users, searchQuery, directionFilter, courseFilter]);

  useEffect(() => {
    filterUsers();
  }, [filterUsers]);

  const fetchUsers = async (authToken) => {
    try {
      const response = await axios.get(
        API.USERS.BASE,
        {
          headers: { Authorization: `Bearer ${authToken}` },
        }
      );
      setUsers(response.data);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const fetchRoles = async (authToken) => {
    try {
      const response = await axios.get(
        API.ROLES.BASE,
        {
          headers: { Authorization: `Bearer ${authToken}` },
        }
      );
      setRoles(response.data);
    } catch (error) {
      console.error("Error fetching roles:", error);
    }
  };



  const handleEditClick = (user) => {
    setCurrentUser(user);
    setEditFormData({
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      email: user.email || "",
      direction: user.direction || "",
      course: user.course || "",
      role: user.role || "USER",
    });
    setShowModal(true);
  };

  const handleFormChange = (e) => {
    setEditFormData({
      ...editFormData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const authToken = localStorage.getItem("authToken");
    try {
      await axios.patch(
        API.USERS.BY_ID(currentUser._id),
        editFormData,
        {
          headers: { Authorization: `Bearer ${authToken}` },
        }
      );
      setShowModal(false);
      setToastMessage("Користувача успішно оновлено!");
      setToastVariant("success");
      setShowToast(true);
      fetchUsers(authToken);
    } catch (error) {
      console.error("Error updating user:", error);
    }
  };

  const handleDeleteClick = (user) => {
    setUserToDelete(user);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!userToDelete) return;

    const authToken = localStorage.getItem("authToken");
    setIsDeleting(true);

    try {
      await axios.delete(API.USERS.BY_ID(userToDelete._id), {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      setShowDeleteModal(false);
      setUserToDelete(null);
      setToastMessage("Користувача успішно видалено!");
      setToastVariant("success");
      setShowToast(true);
      fetchUsers(authToken);
    } catch (error) {
      console.error("Error deleting user:", error);
      setToastMessage("Помилка при видаленні користувача");
      setToastVariant("danger");
      setShowToast(true);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteModal(false);
    setUserToDelete(null);
  };

  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <>
      <div className="user-list-wrapper">
        <div className="all_users text-center">
          <h1>Користувачі</h1>
        </div>

        <Row className="mb-4 justify-content-center">
          <Col md={3}>
            <Form.Select
              className="custom-select"
              value={directionFilter}
              onChange={(e) => setDirectionFilter(e.target.value)}
            >
              <option value="">Усі напрямки</option>
              {directionOptions.map((dir, idx) => (
                <option key={idx} value={dir}>
                  {dir}
                </option>
              ))}
            </Form.Select>
          </Col>
          <Col md={3}>
            <Form.Select
              className="custom-select"
              value={courseFilter}
              onChange={(e) => setCourseFilter(Number(e.target.value))}
            >
              <option value={0}>Усі курси</option>
              {courseOptions.map((course) => (
                <option key={course} value={course}>
                  Курс {course}
                </option>
              ))}
            </Form.Select>

          </Col>
          <Col md={4}>
            <Form.Control
              type="text"
              placeholder="Пошук за ім'ям або поштою"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </Col>
        </Row>

        <Row xs={1} md={3} className="g-4">
          {currentUsers.map((user, index) => (
            <Col key={index}>
              <Card className="flex a_usercard text-center">
                <Card.Img style={{ width: "50%" }} variant="top" src={uimg} />
                <Card.Body>
                  <Card.Title>
                    {`${user.firstName} ${user.lastName}`}
                  </Card.Title>
                  <Card.Text>Пошта: {user.email}</Card.Text>
                  <Card.Text>Напрямок: {user.direction}</Card.Text>
                  <Card.Text>Курс: {user.course}</Card.Text>
                  <Card.Text>
                    Роль:{" "}
                    <Badge
                      bg={user.role === "ADMIN" ? "danger" : user.role === "EXPERT" ? "warning" : "primary"}
                      className="role-badge"
                    >
                      {user.role}
                    </Badge>
                  </Card.Text>
                  <div className="user_actions">
                    <Button
                      className="user_results"
                      variant="success"
                      onClick={() => navigate(`/student-results/${user._id}`)}
                    >
                      Результати
                    </Button>
                    {isAdmin && (
                      <>
                        <Button
                          className="user_edit"
                          variant="primary"
                          onClick={() => handleEditClick(user)}
                        >
                          Редагувати
                        </Button>
                        <Button
                          className="user_delete"
                          variant="danger"
                          onClick={() => handleDeleteClick(user)}
                        >
                          Видалити
                        </Button>
                      </>
                    )}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

        <Pagination className="pagination_ justify-content-center">
          {[...Array(totalPages)].map((_, number) => (
            <Pagination.Item
              key={number + 1}
              active={number + 1 === currentPage}
              onClick={() => paginate(number + 1)}
            >
              {number + 1}
            </Pagination.Item>
          ))}
        </Pagination>
      </div>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header className="modalHeader" closeButton>
          <Modal.Title>Редагувати користувача</Modal.Title>
        </Modal.Header>
        <Modal.Body className="modalBody">
          <Form onSubmit={handleFormSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Ім'я</Form.Label>
              <Form.Control
                type="text"
                name="firstName"
                value={editFormData.firstName}
                onChange={handleFormChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Прізвище</Form.Label>
              <Form.Control
                type="text"
                name="lastName"
                value={editFormData.lastName}
                onChange={handleFormChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Пошта</Form.Label>
              <Form.Control
                type="email"
                name="email"
                value={editFormData.email}
                onChange={handleFormChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Напрямок</Form.Label>
              <Form.Select
                name="direction"
                value={editFormData.direction}
                onChange={handleFormChange}
                required
              >
                {directionOptions.map((option, idx) => (
                  <option key={idx} value={option}>
                    {option}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Курс</Form.Label>
              <Form.Select
                name="course"
                value={editFormData.course}
                onChange={handleFormChange}
                required
              >
                {courseOptions.map((course, idx) => (
                  <option key={idx} value={course}>
                    {course}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            {isAdmin && (
              <Form.Group className="mb-3">
                <Form.Label>Роль</Form.Label>
                <Form.Select
                  name="role"
                  value={editFormData.role}
                  onChange={handleFormChange}
                  required
                >
                  {roles.length > 0 ? (
                    roles.map((role) => (
                      <option key={role._id} value={role.key}>
                        {role.name} ({role.key})
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="USER">Користувач (USER)</option>
                      <option value="ADMIN">Адміністратор (ADMIN)</option>
                      <option value="EXPERT">Експерт (EXPERT)</option>
                    </>
                  )}
                </Form.Select>
              </Form.Group>
            )}
            <Button className="user_edit" variant="primary" type="submit">
              Зберегти зміни
            </Button>
          </Form>
        </Modal.Body>
      </Modal>

      <Modal show={showDeleteModal} onHide={handleDeleteCancel} centered>
        <Modal.Header className="modalHeader deleteModalHeader" closeButton>
          <Modal.Title>Підтвердження видалення</Modal.Title>
        </Modal.Header>
        <Modal.Body className="modalBody deleteModalBody">
          <p>
            Ви впевнені, що хочете видалити користувача{" "}
            <strong>
              {userToDelete?.firstName} {userToDelete?.lastName}
            </strong>
            ?
          </p>
          <p className="delete-warning">
            Цю дію неможливо скасувати. Усі дані користувача буде втрачено.
          </p>
        </Modal.Body>
        <Modal.Footer className="deleteModalFooter">
          <Button variant="secondary" onClick={handleDeleteCancel}>
            Скасувати
          </Button>
          <Button
            variant="danger"
            onClick={handleDeleteConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? "Видалення..." : "Видалити"}
          </Button>
        </Modal.Footer>
      </Modal>

      <Toast
        onClose={() => setShowToast(false)}
        show={showToast}
        delay={3000}
        autohide
        style={{
          position: "fixed",
          top: 20,
          right: 20,
          zIndex: 1000,
          backgroundColor: toastVariant === "success" ? "#dff0d8" : "#f8d7da",
        }}
      >
        <Toast.Header style={{
          backgroundColor: toastVariant === "success" ? "#5cb85c" : "#dc3545",
          color: "white"
        }}>
          <strong className="me-auto">
            {toastVariant === "success" ? "Успішно" : "Помилка"}
          </strong>
        </Toast.Header>
        <Toast.Body>{toastMessage}</Toast.Body>
      </Toast>
    </>
  );
}

export default UserList;
