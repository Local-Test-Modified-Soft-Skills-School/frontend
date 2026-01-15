import { Select, MenuItem, FormControl, IconButton, TextField, Checkbox, FormControlLabel, Box, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { MenuProps } from "./MenuProps"

const CheckboxWithFormControl = ({
  option,
  handleOptionChange,
  characteristicList,
  handleDeleteOption,
}) => {
  const handleCharacteristicChange = (event) => {
    const selectedId = event.target.value;
    handleOptionChange(option.id, "characteristicId", selectedId);
  };

  return (
    <Box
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
        control={
          <Checkbox
            color="primary"
            checked={option.checked || false}
            onChange={(e) =>
              handleOptionChange(option.id, "checked", e.target.checked)
            }
          />
        }
        label=""
        sx={{ mr: 0 }}
      />

      <TextField
        fullWidth
        size="small"
        placeholder="Текст варіанту"
        variant="outlined"
        value={option.label}
        onChange={(e) => handleOptionChange(option.id, "label", e.target.value)}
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
          onChange={(e) => handleOptionChange(option.id, "points", Math.min(100, Math.max(0, Number(e.target.value))))}
          sx={{ width: '80px' }}
          InputProps={{ inputProps: { min: 0, max: 100 } }}
        />
      </Box>

      <FormControl style={{ width: "200px" }} size="small">
        <Select
          displayEmpty
          value={option.characteristicId || ""}
          onChange={handleCharacteristicChange}
          renderValue={(selected) => {
            if (!selected) return <em>Характеристика</em>;
            const selectedChar = characteristicList.find((char) => char._id === selected);
            return selectedChar ? selectedChar.title : <em>Характеристика</em>;
          }}
          MenuProps={MenuProps}
        >
          <MenuItem disabled value="">
            <em>Оберіть характеристику</em>
          </MenuItem>

          {characteristicList.map((char) => (
            <MenuItem key={char._id} value={char._id}>
              {char.title}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <IconButton
        onClick={() => handleDeleteOption(option.id)}
        color="error"
        size="small"
      >
        <CloseIcon />
      </IconButton>
    </Box>
  );
};
export default CheckboxWithFormControl;
