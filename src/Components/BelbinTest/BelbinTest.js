import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API } from "../../config/api";
import "./BelbinTest.css";
import { fetchWithRetry, getErrorMessage } from "../../utils/apiRetry";

const BelbinTest = () => {
  const [test, setTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSmallScreen, setIsSmallScreen] = useState(window.innerWidth <= 768);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const navigate = useNavigate();

  const getToken = () => {
    return localStorage.getItem("authToken");
  };

  useEffect(() => {
    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    const fetchTest = async () => {
      try {
        const response = await fetchWithRetry(API.TESTS.BY_ID('677ffc10bc648d0df2743ff7'), {
          method: "GET",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch test: ${response.statusText}`);
        }

        const data = await response.json();
        setTest(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTest();

    const handleResize = () => setIsSmallScreen(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [navigate]);

  const handleChangePoints = (questionIndex, subQuestionIndex, value) => {
    if (!test) return;

    const updatedQuestions = [...test.questions];
    const updatedSubQuestions = [...updatedQuestions[questionIndex].subQuestions];

    const scoredSubQuestions = updatedSubQuestions.filter(sq => sq.points !== undefined && sq.points > 0).length;

    if (scoredSubQuestions >= 4 && value !== 0 && updatedSubQuestions[subQuestionIndex].points === undefined) {
      return;
    }

    const previousValue = updatedSubQuestions[subQuestionIndex].points || 0;

    const currentTotal = updatedQuestions[questionIndex].subQuestions.reduce((sum, sq) => sum + (sq.points || 0), 0);

    if (currentTotal - previousValue + value > 10) {
      return;
    }

    updatedSubQuestions[subQuestionIndex].points = value === previousValue ? undefined : value;
    updatedQuestions[questionIndex].subQuestions = updatedSubQuestions;

    setTest({
      ...test,
      questions: updatedQuestions,
    });
  };


  const handleSubmit = async () => {
    const token = getToken();
    const userId = localStorage.getItem("userId");

    if (!token || !userId) {
      navigate("/login");
      return;
    }

    const requestBody = test.questions.map((q) => ({
      questionId: q._id,
      answers: q.subQuestions.map((sq) => ({
        role: sq.role,
        value: sq.points || 0,
      })),
    }));

    console.log("Submitting test results:", JSON.stringify(requestBody, null, 2));

    try {
      const response = await fetchWithRetry(
        API.USERS.BELBIN_RESULTS(userId),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
            "Accept": "application/json",
          },
          body: JSON.stringify(requestBody),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to submit test results.");
      }

      console.log("Test submitted successfully!");

      const resultData = await response.json();

      const rolesWithPoints = requestBody.flatMap((q) =>
        q.answers.map((sq) => ({
          role: sq.role,
          points: sq.value,
        }))
      );

      const rolePointsMap = rolesWithPoints.reduce((acc, { role, points }) => {
        acc[role] = (acc[role] || 0) + points;
        return acc;
      }, {});

      const sortedRoles = Object.entries(rolePointsMap)
        .sort(([, pointsA], [, pointsB]) => pointsB - pointsA)
        .slice(0, 3);

      const topRoles = sortedRoles.map(([role]) => role);

      navigate(`/belbinresult/${userId}`, { state: { results: resultData.results, topRoles } });

    } catch (error) {
      console.error("Submission Error:", error);
    }
  };


  const handleNext = () => {
    if (currentQuestionIndex < test.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const calculateTotalPoints = (questionIndex) => {
    const question = test.questions[questionIndex];
    return question.subQuestions.reduce((sum, sq) => sum + (sq.points || 0), 0);
  };

  const calculateAllTotalPoints = () => {
    return test.questions.reduce((sum, question) => sum + calculateTotalPoints(test.questions.indexOf(question)), 0);
  };

  if (loading) return <div className="belbin-loading">Завантаження тесту...</div>;
  if (error) return <div className="belbin-error">Помилка: {error}</div>;

  return (
    <div className="belbin-container">
      <div className="belbin-header">
        <h1>{test.title || "Тест Белбіна"}</h1>
        <p className="belbin-author">Створено: {test.created_by || "Unknown"}</p>
      </div>

      {test.questions && test.questions.length > 0 ? (
        isSmallScreen ? (
          <div className="belbin-mobile">
            <div className="belbin-progress">
              <span>Блок {currentQuestionIndex + 1} з {test.questions.length}</span>
              <div className="belbin-progress-bar">
                <div 
                  className="belbin-progress-fill" 
                  style={{ width: `${((currentQuestionIndex + 1) / test.questions.length) * 100}%` }}
                />
              </div>
            </div>

            <div className="belbin-block">
              <h3 className="belbin-block-title">{test.questions[currentQuestionIndex].question || `Блок ${currentQuestionIndex + 1}`}</h3>
              
              <div className="belbin-statements">
                {test.questions[currentQuestionIndex].subQuestions.map((subQuestion, subIndex) => {
                  const previousValue = subQuestion.points || 0;
                  const remainingPoints = 10 - test.questions[currentQuestionIndex].subQuestions.reduce((sum, sq) => sum + (sq.points || 0), 0) + previousValue;

                  return (
                    <div className="belbin-statement" key={subIndex}>
                      <div className="belbin-statement-text">
                        {subQuestion.text || `Твердження ${subIndex + 1}`}
                      </div>
                      <div className="belbin-points-selector">
                        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                          const isSelected = subQuestion.points === num;
                          const isDisabled = num > remainingPoints;

                          return (
                            <button
                              key={num}
                              className={`belbin-point-btn ${isSelected ? 'selected' : ''} ${isDisabled ? 'disabled' : ''}`}
                              onClick={() => {
                                if (!isDisabled) handleChangePoints(currentQuestionIndex, subIndex, num);
                              }}
                              disabled={isDisabled}
                            >
                              {num}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="belbin-block-total">
                Бали: {calculateTotalPoints(currentQuestionIndex)} / 10
              </div>
            </div>

            <div className="belbin-nav">
              <button
                className="belbin-nav-btn"
                onClick={handlePrevious}
                disabled={currentQuestionIndex === 0}
              >
                ← Назад
              </button>
              <button
                className="belbin-nav-btn"
                onClick={handleNext}
                disabled={currentQuestionIndex === test.questions.length - 1}
              >
                Далі →
              </button>
            </div>
          </div>
        ) : (
          <div className="belbin-desktop">
            {test.questions.map((question, index) => {
              const totalPoints = calculateTotalPoints(index);

              return (
                <div className="belbin-block" key={index}>
                  <h3 className="belbin-block-title">{question.question || `Блок ${index + 1}`}</h3>
                  
                  <div className="belbin-statements">
                    {question.subQuestions.map((subQuestion, subIndex) => {
                      const currentValue = subQuestion.points || 0;
                      const currentTotal = question.subQuestions.reduce((sum, sq) => sum + (sq.points || 0), 0);
                      const previousValue = subQuestion.points || 0;
                      const remainingPoints = 10 - currentTotal + previousValue;
                      const scoredSubQuestions = question.subQuestions.filter(sq => sq.points !== undefined && sq.points > 0).length;
                      
                      const canIncrement = remainingPoints > 0 && (currentValue > 0 || scoredSubQuestions < 4);
                      const canDecrement = currentValue > 0;
                      
                      return (
                        <div className={`belbin-statement-row ${currentValue > 0 ? 'has-value' : ''}`} key={subIndex}>
                          <div className="belbin-statement-text">
                            {subQuestion.text || `Твердження ${subIndex + 1}`}
                          </div>
                          <div className="belbin-points-controls">
                            <button
                              className="belbin-points-btn"
                              onClick={() => handleChangePoints(index, subIndex, Math.max(0, currentValue - 1))}
                              disabled={!canDecrement}
                              type="button"
                            >
                              −
                            </button>
                            <span className="belbin-points-value">{currentValue}</span>
                            <button
                              className="belbin-points-btn"
                              onClick={() => handleChangePoints(index, subIndex, currentValue + 1)}
                              disabled={!canIncrement}
                              type="button"
                            >
                              +
                            </button>
                            <span className="belbin-input-label">балів</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="belbin-block-total">
                    <span className={totalPoints === 10 ? 'complete' : totalPoints > 10 ? 'error' : ''}>
                      Сума: {totalPoints} / 10
                    </span>
                  </div>
                </div>
              );
            })}

            <div className="belbin-total">
              <h3>Загальна сума балів: {calculateAllTotalPoints()} / {test.questions.length * 10}</h3>
            </div>
          </div>
        )
      ) : (
        <p>Питання недоступні.</p>
      )}

      <button className="belbin-submit" onClick={handleSubmit}>
        Завершити тест
      </button>
    </div>
  );
};

export default BelbinTest;
