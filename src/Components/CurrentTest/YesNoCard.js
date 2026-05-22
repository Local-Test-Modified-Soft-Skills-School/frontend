import React, { useState } from "react";
import './quest_cards.css';

const YesNoCard = ({ question, number, onAnswerChange }) => {
  const { question: title } = question;
  const [selectedAnswer, setSelectedAnswer] = useState(null);

  const handleAnswerSelection = (answer) => {
    const answerIndex = answer === 'yes' ? 0 : 1;
    if (selectedAnswer !== answer) {
      onAnswerChange(question.questionId, [answerIndex], true);
      setSelectedAnswer(answer);
    }
  };

  return (
    <div className="question-card">
      <div className="question-header">
        <span className="question-number">{number}</span>
        <div className="question-text">
          {title}
        </div>
      </div>
      <div className="yes-no-buttons">
        <button
          className={`yes-answer-btn yes ${selectedAnswer === 'yes' ? 'selected' : ''}`}
          onClick={() => handleAnswerSelection('yes')}
        >
          <svg className="yesno-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          Так
        </button>

        <button
          className={`yes-answer-btn no ${selectedAnswer === 'no' ? 'selected' : ''}`}
          onClick={() => handleAnswerSelection('no')}
        >
          <svg className="yesno-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
          Ні
        </button>
      </div>
    </div>
  );
};

export default YesNoCard;