import React, { useState, useEffect } from "react";
import axios from "axios";
import { API } from "../../../config/api";
import { Select, MenuItem, FormControl, IconButton, TextField, Button, Box, Typography } from "@mui/material";
import { Radio, FormControlLabel } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import { MenuProps } from "./MenuProps";
import "./DNDconstructor.css"

const RadioButtonItem = ({
  content,
  characteristics,
  index,
  onDelete,
  onUpdate,
}) => {
  const [options, setOptions] = useState([
    { label: "Варіант 1", points: 1, characteristicId: "65c3adfbfe2b0e98e5ba7374" },
    { label: "Варіант 2", points: 1, characteristicId: "65c3adfbfe2b0e98e5ba7374" },
  ]);
  const [characteristicsList, setCharacteristicsList] = useState([]);
  const [questionName, setQuestionName] = useState("Текст питання");

  useEffect(() => {
    const arrCharacteristics = characteristics.map(el => ({
      _id: el._id,
      title: el.title,
    }))

    setCharacteristicsList(arrCharacteristics);

  }, [characteristics]);

  useEffect(() => {
    onUpdate(index, {
      content: questionName,
      options: options.map((option) => ({
        label: option.label,
        points: option.points,
        characteristicId: option.characteristicId,
      })),
    });
  }, [questionName, options, onUpdate, index, content]);

  const fetchCharacteristics = async () => {
    const authToken = localStorage.getItem("authToken");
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
      setCharacteristicsList(fetchedCharacteristics);
    } catch (error) {
      console.error("Error fetching characteristics:", error);
    }
  };

  const handleCharacteristicChange = (optionIndex, event) => {
    const newCharacteristicId = event.target.value;
    const updatedOptions = options.map((option, idx) => {
      if (idx === optionIndex) {
        return { ...option, characteristicId: newCharacteristicId };
      }
      return option;
    });
    setOptions(updatedOptions);
  };

  const handleOptionChange = (idx, field, value) => {
    setOptions(
      options.map((option, optionIndex) =>
        optionIndex === idx ? { ...option, [field]: value } : option
      )
    );
  };

  const handleAddOption = () => {
    setOptions([
      ...options,
      {
        id: options.length + 1,
        label: `Варіант ${options.length + 1}`,
        points: 1,
        characteristicId: "65c3adfbfe2b0e98e5ba7374",
      },
    ]);
  };

  const handleDeleteOption = (idx) => {
    setOptions(options.filter((_, optionIndex) => optionIndex !== idx));
  };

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
          <Box
            key={idx}
            className="option-row"
            display="flex"
            alignItems="center"
            width="100%"
            gap={2}
            sx={{
              backgroundColor: '#fff',
              p: 1.5,
              borderRadius: '12px',
              border: '1px solid #e0e0e0',
              mb: 1,
              transition: 'all 0.2s',
              '&:hover': { borderColor: '#b0b0b0' }
            }}
          >
            <FormControlLabel
              control={<Radio checked={false} color="primary" />}
              label=""
              sx={{ mr: 0 }}
            />

            <TextField
              fullWidth
              size="small"
              placeholder="Текст варіанту"
              variant="outlined"
              value={option.label}
              onChange={(e) => handleOptionChange(idx, "label", e.target.value)}
              sx={{ flex: 2 }}
              inputProps={{ maxLength: 150 }}
            />

            <Box display="flex" flexDirection="column">
              <Typography variant="caption" color="textSecondary" sx={{ mb: 0.5, ml: 0.5 }}>
                Бали
              </Typography>
              <TextField
                type="number"
                size="small"
                value={option.points}
                onChange={(e) => handleOptionChange(idx, "points", Math.min(100, Math.max(0, Number(e.target.value))))}
                sx={{ width: '80px' }}
                InputProps={{ inputProps: { min: 0, max: 100 } }}
              />
            </Box>

            <FormControl style={{ width: "200px" }} size="small">
              <Select
                displayEmpty
                value={option.characteristicId || ""}
                onChange={(event) => handleCharacteristicChange(idx, event)}
                renderValue={(selected) => {
                  if (!selected) return <em>Характеристика</em>;
                  const selectedChar = characteristicsList.find((char) => char._id === selected);
                  return selectedChar ? selectedChar.title : <em>Характеристика</em>;
                }}
                MenuProps={MenuProps}
              >
                <MenuItem disabled value="">
                  <em>Оберіть характеристику</em>
                </MenuItem>
                {characteristicsList.map((char) => (
                  <MenuItem key={char._id} value={char._id}>
                    {char.title}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <IconButton
              onClick={() => handleDeleteOption(idx)}
              color="error"
              size="small"
            >
              <CloseIcon />
            </IconButton>
          </Box>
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
export default RadioButtonItem;
