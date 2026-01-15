import React, { useState } from "react";
import { Checkbox, FormControlLabel } from "@mui/material";
import './quest_cards.css';

const MultipleChoiceCard = ({ question, number, onAnswerChange }) => {
  const { question: title, answers } = question;
  const [checkedStates, setCheckedStates] = useState(answers.map(() => false));

  const handleCheckboxChange = (index, isChecked) => {
    const updatedCheckedStates = checkedStates.map((item, idx) =>
      idx === index ? isChecked : item
    );
    setCheckedStates(updatedCheckedStates);
    const newAnswers = updatedCheckedStates.reduce((acc, cur, idx) => {
      if (cur) acc.push(idx);
      return acc;
    }, []);
    onAnswerChange(question.questionId, newAnswers, true);
  };

  return (
    <div className="question-card">
      <div className="question-header">
        <span className="question-number">{number}</span>
        <div className="question-text">
          {title}
        </div>
      </div>

      <div className="options-grid">
        {answers.map((option, idx) => (
          <div
            key={idx}
            className={`option-item ${checkedStates[idx] ? 'selected' : ''}`}
            onClick={() => handleCheckboxChange(idx, !checkedStates[idx])}
          >
            <Checkbox
              checked={checkedStates[idx]}
              onChange={(event) => {
                event.stopPropagation();
                handleCheckboxChange(idx, event.target.checked);
              }}
              sx={{
                color: "#0000FF",
                "&.Mui-checked": { color: "#0000FF" },
                padding: '8px',
              }}
            />
            <span className="option-label">{option}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MultipleChoiceCard;
