import React, { useState } from "react";
import Slider from "@mui/material/Slider";
import './quest_cards.css';

const SliderCard = ({ question, number, onAnswerChange }) => {
  const { question: title, characteristics, questionId, sliderMin, sliderMax } = question;

  const [sliderValue, setSliderValue] = useState(sliderMin);

  const handleSliderChange = (event, newValue) => {
    setSliderValue(newValue);
    onAnswerChange(questionId, [newValue]);
  };

  return (
    <div className="question-card">
      <div className="question-header">
        <span className="question-number">{number}</span>
        <div className="question-text">
          {title}
        </div>
      </div>
      <div className="slider-wrapper">
        <Slider
          aria-label="Value Range"
          valueLabelDisplay="auto"
          step={1}
          marks
          min={sliderMin}
          max={sliderMax}
          value={sliderValue}
          onChange={handleSliderChange}
          sx={{
            color: '#0000FF',
            height: 8,
            '& .MuiSlider-track': {
              background: 'linear-gradient(90deg, #0000FF, #4444FF)',
              border: 'none',
            },
            '& .MuiSlider-rail': {
              background: '#e0e0e0',
              opacity: 1,
            },
            '& .MuiSlider-thumb': {
              width: 24,
              height: 24,
              background: '#0000FF',
              border: '3px solid white',
              boxShadow: '0 2px 8px rgba(0, 0, 255, 0.4)',
              '&:hover, &.Mui-focusVisible': {
                boxShadow: '0 0 0 8px rgba(0, 0, 255, 0.16)',
              },
            },
            '& .MuiSlider-mark': {
              background: '#c0c0c0',
              width: 4,
              height: 4,
              borderRadius: '50%',
            },
            '& .MuiSlider-markActive': {
              background: 'white',
            },
            '& .MuiSlider-valueLabel': {
              backgroundColor: '#0000FF !important',
              color: 'white !important',
              borderRadius: '6px',
              fontSize: '0.85rem',
              fontWeight: 600,
              '& .MuiSlider-valueLabelCircle': {
                backgroundColor: '#0000FF !important',
              },
              '& .MuiSlider-valueLabelLabel': {
                color: 'white !important',
              },
              '&::before': {
                borderTopColor: '#0000FF !important',
              },
            },
          }}
        />
        <div className="slider-range">
          <span>{sliderMin}</span>
          <span>{sliderMax}</span>
        </div>
      </div>
    </div>
  );
};

export default SliderCard;
