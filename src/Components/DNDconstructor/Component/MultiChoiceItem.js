import React, { useState, useEffect } from "react";
import axios from "axios";
import { API } from "../../../config/api";
import CheckboxWithFormControl from "./CheckboxWithFormControl"
import { IconButton, TextField, Button } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";

const MultiChoiceItem = ({
  characteristics,
  index,
  onDelete,
  onUpdate,
}) => {
  const [questionName, setQuestionName] = useState("Текст питання");
  const [options, setOptions] = useState([
    {
      id: 1,
      label: "Варіант 1",
      points: 1,
      characteristicId: "65c3adfbfe2b0e98e5ba7374",
      checked: false,
    },
  ]);
  const [characteristicList, setCharacteristicList] = useState([]);

  const handleOptionChange = (optionId, field, value) => {
    const updatedOptions = options.map((option) => {
      if (option.id === optionId) {
        return { ...option, [field]: value };
      }
      return option;
    });
    setOptions(updatedOptions);
  };

  const [nextId, setNextId] = useState(2);

  const handleAddOption = () => {
    setOptions([
      ...options,
      {
        id: nextId,
        label: `Варіант ${nextId}`,
        points: 1,
        characteristicId: "65c3adfbfe2b0e98e5ba7374",
        checked: false,
      },
    ]);
    setNextId(nextId + 1);
  };

  const handleDeleteOption = (optionId) => {
    const updatedOptions = options.filter((option) => option.id !== optionId);
    setOptions(updatedOptions);
    onUpdate(index, {
      content: questionName,
      options: updatedOptions.map((option) => ({
        text: option.label,
        isCorrect: option.checked,
        characteristicId: option.characteristicId,
        points: option.points,
      })),
    });
  };

  const fetchCharacteristics = async (authToken) => {
    try {
      const response = await axios.get(
        API.CHARACTERISTICS.BASE,
        {
          headers: { Authorization: `Bearer ${authToken}` },
        }
      );

      const fetchedCharacteristics = response.data.map((char) => ({
        _id: char._id,
        title: char.title,
      }));

      console.log(fetchedCharacteristics);
      setCharacteristicList(fetchedCharacteristics);
    } catch (error) {
      console.error("Error fetching characteristics:", error);
    }
  };

  useEffect(() => {

    const arrCharacteristics = characteristics.map(el => ({
      _id: el._id,
      title: el.title,
    }))

    setCharacteristicList(arrCharacteristics);
  }, [characteristics]);

  useEffect(() => {

    onUpdate(index, {
      content: questionName,
      options: options.map((option) => ({
        label: option.label,
        checked: option.checked,
        characteristicId: option.characteristicId,
        points: option.points,
      })),
    });
  }, [questionName, options, onUpdate, index]);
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
          onChange={(e) => setQuestionName(e.target.value)}
          size="small"
          inputProps={{ maxLength: 300 }}
          helperText={`${300 - questionName.length} символів залишилось`}
        />
        <IconButton onClick={() => onDelete(index)} size="small" style={{ color: '#d32f2f' }}>
          <CloseIcon />
        </IconButton>
      </div>

      <div className="option-list-container" style={{ width: '100%' }}>
        {options.map((option, idx) => (
          <CheckboxWithFormControl
            key={idx}
            option={option}
            handleOptionChange={handleOptionChange}
            handleDeleteOption={handleDeleteOption}
            characteristicList={characteristicList}
          />
        ))}
      </div>

      <div style={{ marginTop: '16px', textAlign: 'center' }}>
        <Button
          variant="outlined"
          startIcon={<AddCircleOutlineIcon />}
          onClick={handleAddOption}
          sx={{ borderRadius: '20px', textTransform: 'none' }}
        >
          Додати варіант відповіді
        </Button>
      </div>
    </div>
  );
};
export default MultiChoiceItem;

