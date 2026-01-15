import React, { useState } from "react";
import {
  Radio,
  RadioGroup,
  FormControlLabel,
} from "@mui/material";
import './quest_cards.css';

const RadioCard = ({ question, number, onAnswerChange }) => {
  const { _id: questionId, question: questionText, answers } = question;
  const [selectedValue, setSelectedValue] = useState('');

  const handleRadioChange = (index) => {
    const option = answers[index];
    setSelectedValue(option);
    onAnswerChange(questionId, [index]);
  };

  if (!Array.isArray(answers) || answers.length === 0) {
    return (
      <div className="question-card">
        <p style={{ color: '#cc0000' }}>Немає доступних варіантів.</p>
      </div>
    );
  }

  return (
    <div className="question-card">
      <div className="question-header">
        <span className="question-number">{number}</span>
        <div className="question-text">
          {questionText}
        </div>
      </div>

      <div className="options-grid">
        {answers.map((option, idx) => (
          <div 
            key={idx}
            className={`option-item ${selectedValue === option ? 'selected' : ''}`}
            onClick={() => handleRadioChange(idx)}
          >
            <Radio
              checked={selectedValue === option}
              onChange={() => handleRadioChange(idx)}
              sx={{
                color: "#0000FF",
                "&.Mui-checked": { color: "#0000FF" },
                padding: '6px',
              }}
            />
            <span className="option-label">{option}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RadioCard;
