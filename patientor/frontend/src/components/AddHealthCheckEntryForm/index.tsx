import { useState, type SyntheticEvent } from "react";
import {
  Alert,
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField
} from "@mui/material";

import {
  HealthCheckRating,
  type HealthCheckEntryFormValues
} from "../../types";

interface Props {
  onSubmit: (values: HealthCheckEntryFormValues) => Promise<void>;
}

const AddHealthCheckEntryForm = ({ onSubmit }: Props) => {
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [specialist, setSpecialist] = useState("");
  const [healthCheckRating, setHealthCheckRating] = useState<HealthCheckRating>(
    HealthCheckRating.Healthy
  );
  const [error, setError] = useState("");

  const submit = async (event: SyntheticEvent) => {
    event.preventDefault();
    setError("");

    try {
      await onSubmit({
        type: "HealthCheck",
        description,
        date,
        specialist,
        healthCheckRating
      });

      setDescription("");
      setDate("");
      setSpecialist("");
      setHealthCheckRating(HealthCheckRating.Healthy);
    } catch {
      setError("Could not save the HealthCheck entry.");
    }
  };

  return (
    <Box component="form" onSubmit={submit} sx={{ mb: 3 }}>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TextField
        label="Description"
        fullWidth
        required
        margin="normal"
        value={description}
        onChange={({ target }) => setDescription(target.value)}
      />

      <TextField
        label="Date"
        type="date"
        fullWidth
        required
        margin="normal"
        slotProps={{ inputLabel: { shrink: true } }}
        value={date}
        onChange={({ target }) => setDate(target.value)}
      />

      <TextField
        label="Specialist"
        fullWidth
        required
        margin="normal"
        value={specialist}
        onChange={({ target }) => setSpecialist(target.value)}
      />

      <FormControl fullWidth margin="normal">
        <InputLabel id="health-check-rating-label">
          Health check rating
        </InputLabel>
        <Select
          labelId="health-check-rating-label"
          label="Health check rating"
          value={healthCheckRating}
          onChange={({ target }) =>
            setHealthCheckRating(Number(target.value) as HealthCheckRating)
          }
        >
          <MenuItem value={HealthCheckRating.Healthy}>Healthy (0)</MenuItem>
          <MenuItem value={HealthCheckRating.LowRisk}>Low risk (1)</MenuItem>
          <MenuItem value={HealthCheckRating.HighRisk}>High risk (2)</MenuItem>
          <MenuItem value={HealthCheckRating.CriticalRisk}>Critical risk (3)</MenuItem>
        </Select>
      </FormControl>

      <Button type="submit" variant="contained" sx={{ mt: 2 }}>
        Add HealthCheck entry
      </Button>
    </Box>
  );
};

export default AddHealthCheckEntryForm;