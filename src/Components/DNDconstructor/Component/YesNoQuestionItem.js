import React, { useState, useEffect } from "react";
import Button from "@mui/material/Button";
import {
  Select,
  MenuItem,
  FormControl,
  TextField,
  IconButton,
  InputLabel,
  Grid,
  Box,
  Typography
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { MenuProps } from "./MenuProps";

const YesNoQuestionItem = ({
  characteristics,
  index,
  onDelete,
  onUpdate,
}) => {
  const [answer, setAnswer] = useState(null);
  const [questionName, setQuestionName] = useState("Текст питання");
  const [yesPoints, setYesPoints] = useState(1);
  const [noPoints, setNoPoints] = useState(1);
  const [characteristicsList, setCharacteristicsList] = useState([]);
  const [selectedYesChar, setSelectedYesChar] = useState({ id: "", title: "" });
  const [selectedNoChar, setSelectedNoChar] = useState({ id: "", title: "" });

  useEffect(() => {
    const arrCharacteristics = characteristics.map(el => ({
      _id: el._id,
      title: el.title,
    }));
    setCharacteristicsList(arrCharacteristics);

    if (arrCharacteristics.length > 0) {
      if (!selectedYesChar.id) setSelectedYesChar({ id: arrCharacteristics[0]._id, title: arrCharacteristics[0].title });
      if (!selectedNoChar.id) setSelectedNoChar({ id: arrCharacteristics[0]._id, title: arrCharacteristics[0].title });
    }
  }, [characteristics]);

  const handleUpdate = () => {
    onUpdate(index, {
      content: questionName,
      answers: ["Так", "Ні"],
      points: [yesPoints, noPoints],
      characteristics: [selectedYesChar, selectedNoChar],
    });
  };

  useEffect(() => {
    handleUpdate();
  }, [questionName, yesPoints, noPoints, selectedYesChar, selectedNoChar]);

  const handleYesCharChange = (event) => {
    const charId = event.target.value;
    const char = characteristicsList.find((c) => c._id === charId);
    setSelectedYesChar({ id: char._id, title: char.title });
  };

  const handleNoCharChange = (event) => {
    const charId = event.target.value;
    const char = characteristicsList.find((c) => c._id === charId);
    setSelectedNoChar({ id: char._id, title: char.title });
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

      <Grid container spacing={4} alignItems="center" justifyContent="center">
        {/* Yes Section */}
        <Grid item xs={12} md={5}>
          <Box display="flex" flexDirection="column" gap={2} p={2} border="1px solid #e0e0e0" borderRadius="12px" bgcolor="#f8f9fb">
            <Button
              variant="contained"
              onClick={() => setAnswer("yes")}
              fullWidth
              sx={{
                backgroundColor: answer === "yes" ? "#2f49d1" : "#fff",
                color: answer === "yes" ? "#fff" : "#2f49d1",
                border: "1px solid #2f49d1",
                "&:hover": { backgroundColor: answer === "yes" ? "#2439a8" : "#f0f4ff" },
              }}
            >
              Так
            </Button>

            <Box display="flex" flexDirection="column" width="100%">
              <Typography variant="caption" color="textSecondary" sx={{ mb: 0.5, ml: 0.5 }}>
                Бали
              </Typography>
              <TextField
                type="number"
                size="small"
                fullWidth
                value={yesPoints}
                onChange={(e) => setYesPoints(Math.min(100, Math.max(0, Number(e.target.value))))}
                InputProps={{ inputProps: { min: 0, max: 100 } }}
              />
            </Box>

            <FormControl fullWidth size="small">
              <InputLabel>Характеристика</InputLabel>
              <Select
                value={selectedYesChar.id || ""}
                label="Характеристика"
                onChange={handleYesCharChange}
                MenuProps={MenuProps}
              >
                {characteristicsList.map((char) => (
                  <MenuItem key={char._id} value={char._id}>
                    {char.title}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Grid>

        {/* No Section */}
        <Grid item xs={12} md={5}>
          <Box display="flex" flexDirection="column" gap={2} p={2} border="1px solid #e0e0e0" borderRadius="12px" bgcolor="#f8f9fb">
            <Button
              variant="contained"
              onClick={() => setAnswer("no")}
              fullWidth
              sx={{
                backgroundColor: answer === "no" ? "#2f49d1" : "#fff",
                color: answer === "no" ? "#fff" : "#2f49d1",
                border: "1px solid #2f49d1",
                "&:hover": { backgroundColor: answer === "no" ? "#2439a8" : "#f0f4ff" },
              }}
            >
              Ні
            </Button>

            <Box display="flex" flexDirection="column" width="100%">
              <Typography variant="caption" color="textSecondary" sx={{ mb: 0.5, ml: 0.5 }}>
                Бали
              </Typography>
              <TextField
                type="number"
                size="small"
                fullWidth
                value={noPoints}
                onChange={(e) => setNoPoints(Math.min(100, Math.max(0, Number(e.target.value))))}
                InputProps={{ inputProps: { min: 0, max: 100 } }}
              />
            </Box>

            <FormControl fullWidth size="small">
              <InputLabel>Характеристика</InputLabel>
              <Select
                value={selectedNoChar.id || ""}
                label="Характеристика"
                onChange={handleNoCharChange}
                MenuProps={MenuProps}
              >
                {characteristicsList.map((char) => (
                  <MenuItem key={char._id} value={char._id}>
                    {char.title}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Grid>
      </Grid>
    </div>
  );
};
export default YesNoQuestionItem;
