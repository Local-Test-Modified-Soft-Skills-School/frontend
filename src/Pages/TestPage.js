import React, { useEffect, useState, useCallback } from 'react';
import { useParams } from "react-router";
import axios from "axios";
import { API } from "../config/api";
import YesNoCard from "../Components/CurrentTest/YesNoCard";
import MultipleChoiceCard from "../Components/CurrentTest/MultipleChoiceCard";
import SliderCard from "../Components/CurrentTest/SliderCard";
import RadioCard from "../Components/CurrentTest/RadioCard";
import { useNavigate } from 'react-router-dom';
import Toast from 'react-bootstrap/Toast';
import { useLoader } from '../contexts/LoaderContext';
import './TestPage.css';

const TestPage = () => {
  const { id } = useParams();
  const [test, setTest] = useState({});
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [showCompletionToast, setShowCompletionToast] = useState(false);
  const [showErrorToast, setShowErrorToast] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [remainingTime, setRemainingTime] = useState(null);
  const navigate = useNavigate();
  const { showLoader, hideLoader } = useLoader();

  const getCurrentTest = useCallback(async (authToken) => {
    showLoader();
    try {
      const testResp = await axios.get(
        API.TESTS.BY_ID(id),
        {
          headers: { Authorization: `Bearer ${authToken}` },
        }
      );
      setTest(testResp.data);
      setQuestions(testResp.data.questions);

      if (testResp.data.timer) {
        setRemainingTime(testResp.data.timer);
      }
    } catch (e) {
      console.error(e);
    } finally {
      hideLoader();
    }
  }, [id, showLoader, hideLoader]);

  useEffect(() => {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      console.error("Auth token is not available.");
      return;
    }
    getCurrentTest(authToken);
  }, [id, getCurrentTest]);

  useEffect(() => {
    if (remainingTime === null) return;

    const timerInterval = setInterval(() => {
      setRemainingTime((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timerInterval);
          handleSubmit(null, true);
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    return () => clearInterval(timerInterval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingTime]);

  const handleAnswerChange = (questionId, selectedIndices) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: selectedIndices
    }));
  };

  const getProgress = () => {
    if (questions.length === 0) return 0;
    const answeredCount = Object.keys(answers).filter(
      key => answers[key] && answers[key].length > 0
    ).length;
    return Math.round((answeredCount / questions.length) * 100);
  };

  const getUnansweredQuestions = () => {
    return questions
      .map((q, idx) => ({ question: q, index: idx + 1 }))
      .filter(({ question }) => !answers[question._id] || answers[question._id].length === 0)
      .map(({ index }) => index);
  };

  const handleSubmit = async (e, forceSubmit = false) => {
    if (e) e.preventDefault();

    const authToken = localStorage.getItem("authToken");
    const userId = localStorage.getItem("userId");

    if (!authToken) {
      console.error("Auth token is not available.");
      return;
    }

    if (!userId) {
      console.error("UserId is not available.");
      return;
    }

    const formattedAnswers = questions.map((question) => {
      const selectedAnswer = answers[question._id];

      if (selectedAnswer && selectedAnswer.length > 0) {
        return {
          questionId: question._id,
          answers: selectedAnswer,
        };
      }

      return null;
    }).filter(Boolean);

    if (!forceSubmit && formattedAnswers.length < questions.length) {
      const unanswered = getUnansweredQuestions();
      const message = unanswered.length === 1
        ? `Будь ласка, дайте відповідь на питання ${unanswered[0]}`
        : `Будь ласка, дайте відповіді на питання: ${unanswered.join(', ')}`;

      setErrorMessage(message);
      setShowErrorToast(true);

      const firstUnansweredIndex = unanswered[0] - 1;
      const questionElements = document.querySelectorAll('.question-item');
      if (questionElements[firstUnansweredIndex]) {
        questionElements[firstUnansweredIndex].scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      return;
    }

    if (formattedAnswers.length === 0) {
      setErrorMessage('Ви не відповіли на жодне питання');
      setShowErrorToast(true);
      return;
    }

    const url = API.USERS.TEST_RESULTS(userId, id);

    try {
      const response = await axios.post(url, formattedAnswers, {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        },
      });

      console.log('Response:', response.data);
      setShowCompletionToast(true);

      if (id === '681fbfd546830d764b291752') {
        navigate(`/emotional-intelligence-results/${userId}`, { state: { results: response.data } });
      } else if (id === '683335f246830d764b292356') {
        navigate(`/critical-thinking-results/${userId}`, { state: { results: response.data } });
      } else {
        navigate(`/results/${id}`, { state: { results: response.data } });
      }
    } catch (e) {
      console.error('Error submitting results', e.response ? e.response.data : e.message);
      setErrorMessage('Сталася помилка при відправці результатів. Спробуйте пізніше.');
      setShowErrorToast(true);
    }
  };


  useEffect(() => {
    if (showCompletionToast) {
      const timer = setTimeout(() => {
        navigate('/profile');
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [showCompletionToast, navigate]);

  const progress = getProgress();

  return (
    <div>
      <div className="main-content">
        <h1 className="test_name">{test.title}</h1>

        <div className="progress-container">
          <div className="progress-header">
            <span className="progress-text">Прогрес</span>
            <span className="progress-percentage">{progress}%</span>
          </div>
          <div className="progress-bar-wrapper">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
          </div>
        </div>

        {remainingTime !== null && (
          <div className="timer-container">
            <div className="timer-icon-wrapper">
              <svg className="timer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="13" r="8"></circle>
                <path d="M12 9v4l2 2"></path>
                <path d="M5 3L2 6"></path>
                <path d="M22 6l-3-3"></path>
                <line x1="12" y1="2" x2="12" y2="4"></line>
                <line x1="10" y1="2" x2="14" y2="2"></line>
              </svg>
            </div>
            <span className="timer">
              {Math.floor(remainingTime / 60)}:{remainingTime % 60 < 10 ? '0' : ''}{remainingTime % 60}
            </span>
          </div>
        )}

        <div className="item-list1" style={{ overflow: "unset", width: "100%" }}>
          {questions.map((question, index) => (
            <div key={question._id} className="question-item">
              {question.type === "yes_no" && (
                <YesNoCard number={index + 1} question={question} onAnswerChange={handleAnswerChange} />
              )}
              {question.type === "multiple_choice" && (
                <MultipleChoiceCard number={index + 1} question={question} onAnswerChange={handleAnswerChange} />
              )}
              {question.type === "slider" && (
                <SliderCard
                  number={index + 1}
                  question={{
                    ...question,
                    sliderMin: Math.min(...question.answers.map(Number)),
                    sliderMax: Math.max(...question.answers.map(Number)),
                  }}
                  onAnswerChange={handleAnswerChange}
                />
              )}
              {question.type === "radio" && (
                <RadioCard number={index + 1} question={question} onAnswerChange={handleAnswerChange} />
              )}
            </div>
          ))}
        </div>

        <Toast
          onClose={() => setShowCompletionToast(false)}
          show={showCompletionToast}
          delay={3000}
          autohide
          className="success-toast"
        >
          <Toast.Header className="success-toast-header">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <strong className="me-auto">Тест завершено</strong>
          </Toast.Header>
          <Toast.Body>Тест успішно пройдено!</Toast.Body>
        </Toast>

        <Toast
          onClose={() => setShowErrorToast(false)}
          show={showErrorToast}
          delay={5000}
          autohide
          className="error-toast"
        >
          <Toast.Header className="error-toast-header">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <strong className="me-auto">Увага</strong>
          </Toast.Header>
          <Toast.Body>{errorMessage}</Toast.Body>
        </Toast>
      </div>

      <div className="submit-container">
        <button className="create_test" onClick={handleSubmit}>
          Завершити тест
        </button>
      </div>
    </div >
  );
};

export default TestPage;
