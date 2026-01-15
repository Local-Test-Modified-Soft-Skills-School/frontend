import React, { useState, useEffect } from "react";
import Slider from "@mui/material/Slider";
import { Select, MenuItem, FormControl, TextField, IconButton, InputLabel, Box, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import { MenuProps } from "./MenuProps";

const SliderQuestionItem = ({ characteristics, index, onDelete, onUpdate }) => {
  const [questionName, setQuestionName] = useState("Текст питання");
  const [sliderMin, setSliderMin] = useState(0);
  const [sliderMax, setSliderMax] = useState(4);
  const [characteristicsList, setCharacteristicsList] = useState([]);
  const [characteristicId, setCharacteristicId] = useState("65d70497c56e967ce42b13a1");
  const [mypoints, setPoints] = useState(1);

  useEffect(() => {
    const generatedAnswers = Array.from({ length: sliderMax - sliderMin + 1 }, (_, i) => (sliderMin + i).toString());
    const generatedCharacteristics = generatedAnswers.map((answer) => ({
      characteristicId: characteristicId,
      points: parseInt(answer),
    }));

    onUpdate(index, {
      content: questionName,
      answers: generatedAnswers,
      characteristics: generatedCharacteristics,
    });
  }, [questionName, sliderMin, sliderMax, characteristicId, onUpdate, index]);

  const increaseSliderMax = () => {
    if (sliderMax < 15) {
      setSliderMax(sliderMax + 1);
    }
  };

  const decreaseSliderMax = () => {
    if (sliderMax > sliderMin + 1) {
      const newMax = sliderMax - 1;
      setSliderMax(newMax);
      if (mypoints > newMax) setPoints(newMax);
    }
  };

  const increaseSliderMin = () => {
    if (sliderMin < sliderMax - 1) {
      const newMin = sliderMin + 1;
      setSliderMin(newMin);
      if (mypoints < newMin) setPoints(newMin);
    }
  };

  const decreaseSliderMin = () => {
    if (sliderMin > -15) {
      setSliderMin(sliderMin - 1);
    }
  };

  const handleChangeQuestionName = (e) => setQuestionName(e.target.value);
  const handleChangeCharacteristic = (event) => setCharacteristicId(event.target.value);

  useEffect(() => {
    setCharacteristicsList(characteristics.map(el => ({ _id: el._id, title: el.title })));
  }, [characteristics]);

  return (
    <div className="question-item">
      <div className="question-header" style={{ display: 'flex', gap: '15px', alignItems: 'flex-start', marginBottom: '20px' }}>
        <div className="question-number" style={{
          background: '#E0E7FF',
          color: '#2F49D1',
          width: '32px',
          height: '32px',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 'bold'
        }}>
          {index + 1}
        </div>
        <TextField
          fullWidth
          multiline
          variant="outlined"
          label="Текст питання"
          value={questionName}
          onChange={handleChangeQuestionName}
          size="small"
          inputProps={{ maxLength: 300 }}
          helperText={`${300 - questionName.length} символів залишилось`}
        />
        <IconButton onClick={() => onDelete(index)} size="small" style={{ color: '#d32f2f' }}>
          <CloseIcon />
        </IconButton>
      </div>

      <div className="flex" style={{ display: 'flex', alignItems: 'center', gap: '20px', padding: '0 20px', marginBottom: '20px' }}>
        <IconButton onClick={decreaseSliderMin} size="small" style={{ background: '#f0f0f0', borderRadius: '8px', width: '32px', height: '32px' }}>-</IconButton>
        <span style={{ fontWeight: 'bold' }}>{sliderMin}</span>
        <IconButton onClick={increaseSliderMin} size="small" style={{ background: '#f0f0f0', borderRadius: '8px', width: '32px', height: '32px' }}>+</IconButton>

        <Slider
          aria-label="Value Range"
          valueLabelDisplay="auto"
          step={1}
          marks
          min={sliderMin}
          max={sliderMax}
          value={mypoints}
          onChange={(e, newValue) => setPoints(newValue)}
          sx={{ maxWidth: "400px", flex: 1, '& .MuiSlider-valueLabel': { color: 'black' } }}
        />

        <IconButton onClick={decreaseSliderMax} size="small" style={{ background: '#f0f0f0', borderRadius: '8px', width: '32px', height: '32px' }}>-</IconButton>
        <span style={{ fontWeight: 'bold' }}>{sliderMax}</span>
        <IconButton onClick={increaseSliderMax} size="small" style={{ background: '#f0f0f0', borderRadius: '8px', width: '32px', height: '32px' }}>+</IconButton>
      </div>

      <FormControl fullWidth size="small">
        <InputLabel>Характеристика</InputLabel>
        <Select
          displayEmpty
          value={characteristicId}
          label="Характеристика"
          onChange={handleChangeCharacteristic}
          MenuProps={MenuProps}
        >
          {characteristicsList.map((char) => (
            <MenuItem key={char._id} value={char._id}>
              {char.title}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </div>
  );
};

export default SliderQuestionItem;
