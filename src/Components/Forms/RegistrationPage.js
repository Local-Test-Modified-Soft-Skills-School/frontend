import React, { useState, useEffect } from "react";
import { Form, Button, Toast } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, loginUser } from '../../Redux/Actions/userActions.js';
import "./Registration.css";

function RegistrationForm() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  useEffect(() => {
    if (userInfo) {
      navigate('/');
    }
  }, [userInfo, navigate]);

  const [showErrorToast, setShowErrorToast] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    sex: "",
    course: "",
    direction: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert("Паролі не співпадають.");
      return;
    }

    try {
      await dispatch(registerUser({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        sex: formData.sex,
        course: parseInt(formData.course, 10),
        direction: formData.direction,
      }));

      await dispatch(loginUser({
        email: formData.email,
        password: formData.password
      }));

      setShowSuccessToast(true);
      setTimeout(() => {
        navigate("/");
      }, 2000);
    } catch (error) {
      console.error(error);
      if (error.response && error.response.status === 409) {
        setError("Ця електронна пошта вже зареєстрована. Будь ласка, використайте іншу.");
      } else {
        setError(error.message || "Сталася непередбачена помилка. Спробуйте ще раз.");
      }
      setShowErrorToast(true);
    }
  };

  return (
    <div className="d-flex justify-content-center registration-container">
      <div className="registration-wrapper">
        <Form style={{ width: "450px" }} className="auth_form" onSubmit={handleSubmit}>
          <h1 className="create_txt">Створіть Акаунт</h1>
          <p style={{color:'rgb(0, 110, 255)', fontSize:'15px'}}>
            Створіть акаунт для доступу до усіх функцій та можливостей soft skills school
          </p>

          <div className="form-section">
            <Form.Group>
              <Form.Label>Ім'я</Form.Label>
              <Form.Control
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                type="text"
                data-testid="firstName"
                required
              />
            </Form.Group>

            <Form.Group>
              <Form.Label>Прізвище</Form.Label>
              <Form.Control
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                type="text"
                data-testid="lastName"
                required
              />
            </Form.Group>

            <Form.Group>
              <Form.Label>Електронна пошта</Form.Label>
              <Form.Control
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                type="email"
                data-testid="email"
                required
              />
            </Form.Group>

            <Form.Group>
              <Form.Label>Пароль</Form.Label>
              <Form.Control
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                type="password"
                data-testid="password"
                required
              />
            </Form.Group>

            <Form.Group>
              <Form.Label>Підтвердити пароль</Form.Label>
              <Form.Control
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                type="password"
                data-testid="confirmPassword"
                required
              />
            </Form.Group>

            <Form.Group>
              <Form.Label>Стать</Form.Label>
              <Form.Control
                required
                as="select"
                value={formData.sex}
                onChange={(e) => setFormData({ ...formData, sex: e.target.value })}
                data-testid="sex"
              >
                <option value="">Оберіть стать</option>
                <option value="Male">Чоловіча</option>
                <option value="Female">Жіноча</option>
              </Form.Control>
            </Form.Group>

            <Form.Group>
              <Form.Label>Рік навчання</Form.Label>
              <Form.Control
                as="select"
                value={formData.course}
                onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                data-testid="course"
                required
              >
                <option value="">Оберіть рік навчання</option>
                <option value="1">2021</option>
                <option value="2">2022</option>
                <option value="3">2023</option>
                <option value="4">2024</option>
              </Form.Control>
            </Form.Group>

            <Form.Group>
              <Form.Label>Напрямок</Form.Label>
              <Form.Control
                as="select"
                value={formData.direction}
                onChange={(e) => setFormData({ ...formData, direction: e.target.value })}
                data-testid="direction"
                required
              >
                <option value="">Оберіть напрямок</option>
                <option value="Web-programming">Web-Programming</option>
                <option value="Data science">Data Science</option>
                <option value="Business Analysis">Business Analysis</option>
                <option value="DevOps">DevOps</option>
                <option value="Management">Management</option>
                <option value="Digital Economy">Digital Economy</option>
                <option value="Digital Marketing and sales">Digital Marketing and Sales</option>
              </Form.Control>
            </Form.Group>
          </div>

          <Button className="register_button" variant="primary" type="submit">
            Зареєструватись
          </Button>
          <div className="agree_terms">
            <p>Створюючи акаунт, ви погоджуєтесь зі всіма умовами збору даних і інформації</p>
          </div>
        </Form>
      </div>

      <Toast
        onClose={() => setShowSuccessToast(false)}
        show={showSuccessToast}
        delay={3000}
        autohide
        style={{ position: "fixed", top: 20, right: 20, zIndex: 1000, backgroundColor: "#dff0d8" }}
      >
        <Toast.Header style={{ backgroundColor: "#5cb85c", color: "white" }}>
          <strong className="me-auto">Реєстрація користувача</strong>
        </Toast.Header>
        <Toast.Body>Користувач успішно зареєстрований!</Toast.Body>
      </Toast>

      <Toast
        onClose={() => setShowErrorToast(false)}
        show={showErrorToast}
        delay={5000}
        autohide
        style={{ position: "fixed", top: 20, right: 20, zIndex: 1000, backgroundColor: "#f8d7da" }}
      >
        <Toast.Header style={{ backgroundColor: "#d9534f", color: "white" }}>
          <strong className="me-auto">Помилка реєстрації</strong>
        </Toast.Header>
        <Toast.Body>{error}</Toast.Body>
      </Toast>
    </div>
  );
}

export default RegistrationForm;