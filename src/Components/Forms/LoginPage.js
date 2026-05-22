import React, { useState, useEffect } from 'react';
import { Form, Button, Toast } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser } from '../../Redux/Actions/userActions';
import { useNavigate } from 'react-router-dom';
import './LoginPage.css';

function LoginForm() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);

  useEffect(() => {
    if (userInfo) {
      navigate('/');
    }
  }, [userInfo, navigate]);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [showErrorToast, setShowErrorToast] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isLoading) return;

    setIsLoading(true);
    try {
      await dispatch(loginUser(formData));
      setShowSuccessToast(true);
      setTimeout(() => {
        navigate('/profile');
      }, 1500);
    } catch (error) {
      setErrorMessage(error.message || 'Помилка авторизації. Перевірте свої дані.');
      setShowErrorToast(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <p className="text-center">Soft Skills School</p>

      <div className="d-flex justify-content-center">
        <div className="login-wrapper">
          <Form className="login_main" onSubmit={handleSubmit}>
            <Form.Group>
              <p className="form-hint">Введіть дані для входу</p>
            </Form.Group>

            <Form.Group>
  <Form.Label className="fieldLabel">Електронна пошта</Form.Label>
  <Form.Control
    type="email"
    value={formData.email}
    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
    className="inputField"
  />
</Form.Group>

<Form.Group>
  <Form.Label className="fieldLabel">Пароль</Form.Label>
  <Form.Control
    type="password"
    value={formData.password}
    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
    className="inputField"
  />
</Form.Group>

            <Button variant="primary" type="submit" className="register_button" disabled={isLoading}>
              {isLoading ? 'Завантаження...' : 'Увійти'}
            </Button>
            <Button variant="" href='/registration' type="submit" className='register_button2'>
              Зареєструватись
            </Button>
          </Form>
        </div>
      </div>

      <Toast
        onClose={() => setShowSuccessToast(false)}
        show={showSuccessToast}
        delay={3000}
        autohide
        className="success-toast"
      >
        <Toast.Header style={{ backgroundColor: '#5cb85c', color: 'white' }}>
          <strong className="me-auto">Вхід успішний</strong>
        </Toast.Header>
        <Toast.Body>Вітаю знову!</Toast.Body>
      </Toast>

      <Toast
        onClose={() => setShowErrorToast(false)}
        show={showErrorToast}
        delay={5000}
        autohide
        className="error-toast"
      >
        <Toast.Header style={{ backgroundColor: '#d9534f', color: 'white' }}>
          <strong className="me-auto">Помилка входу</strong>
        </Toast.Header>
        <Toast.Body>{errorMessage}</Toast.Body>
      </Toast>
    </>
  );
}

export default LoginForm;