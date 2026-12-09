import { useEffect, useState, type SyntheticEvent } from "react";
import {
  Alert,
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  OutlinedInput,
  Checkbox,
  ListItemText
} from "@mui/material";

import {
  HealthCheckRating,
  type Entry,
  type Diagnosis,
  type NewEntryFormValues
} from "../../types";

import diagnosisService from "../../services/diagnoses";

interface Props {
  onSubmit: (values: NewEntryFormValues) => Promise<void>;
}

const AddEntryForm = ({ onSubmit }: Props) => {
  const [type, setType] = useState<Entry["type"]>("HealthCheck");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [specialist, setSpecialist] = useState("");
  const [healthCheckRating, setHealthCheckRating] = useState<HealthCheckRating>(
    HealthCheckRating.Healthy
  );
  const [dischargeDate, setDischargeDate] = useState("");
  const [dischargeCriteria, setDischargeCriteria] = useState("");
  const [employerName, setEmployerName] = useState("");
  const [sickLeaveStart, setSickLeaveStart] = useState("");
  const [sickLeaveEnd, setSickLeaveEnd] = useState("");
  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([]);
  const [diagnosisCodes, setDiagnosisCodes] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDiagnoses = async () => {
      try {
        const result = await diagnosisService.getAll();
        setDiagnoses(result);
      } catch {
        setError("Could not load diagnosis codes.");
      }
    };

    void fetchDiagnoses();
  }, []);

  const submit = async (event: SyntheticEvent) => {
    event.preventDefault();
    setError("");

    if (date > new Date().toISOString().slice(0, 10)) {
      setError("Entry date cannot be in the future.");
      return;
    }

    if (type === "Hospital" && dischargeDate < date) {
      setError("Discharge date cannot be before the entry date.");
      return;
    }

    if (
      type === "OccupationalHealthcare" &&
      Boolean(sickLeaveStart) !== Boolean(sickLeaveEnd)
    ) {
      setError("Enter both sick-leave dates, or leave both empty.");
      return;
    }

    if (
      type === "OccupationalHealthcare" &&
      sickLeaveStart &&
      sickLeaveEnd &&
      sickLeaveEnd < sickLeaveStart
    ) {
      setError("Sick-leave end date cannot be before its start date.");
      return;
    }

    let values: NewEntryFormValues;

    const commonFields = {
      description,
      date,
      specialist,
      ...(diagnosisCodes.length > 0 ? { diagnosisCodes } : {})
    };

    switch (type) {
      case "HealthCheck":
        values = {
          type: "HealthCheck",
          ...commonFields,
          healthCheckRating
        };
        break;

      case "Hospital":
        values = {
          type: "Hospital",
          ...commonFields,
          discharge: {
            date: dischargeDate,
            criteria: dischargeCriteria
          }
        };
        break;

      case "OccupationalHealthcare":
        values = {
          type: "OccupationalHealthcare",
          ...commonFields,
          employerName,
          ...(sickLeaveStart && sickLeaveEnd
            ? {
                sickLeave: {
                  startDate: sickLeaveStart,
                  endDate: sickLeaveEnd
                }
              }
            : {})
        };
        break;
    }

    try {
      await onSubmit(values);

      setDescription("");
      setDate("");
      setSpecialist("");
      setHealthCheckRating(HealthCheckRating.Healthy);
      setDischargeDate("");
      setDischargeCriteria("");
      setEmployerName("");
      setSickLeaveStart("");
      setSickLeaveEnd("");
      setDiagnosisCodes([]);
    } catch {
      setError("Could not save the entry. Please check the information.");
    }
  };

  return (
    <Box component="form" onSubmit={submit} sx={{ mb: 3 }}>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <FormControl fullWidth margin="normal">
        <InputLabel id="entry-type-label">Entry type</InputLabel>
        <Select
          labelId="entry-type-label"
          label="Entry type"
          value={type}
          onChange={({ target }) => setType(target.value as Entry["type"])}
        >
          <MenuItem value="HealthCheck">HealthCheck</MenuItem>
          <MenuItem value="Hospital">Hospital</MenuItem>
          <MenuItem value="OccupationalHealthcare">
            OccupationalHealthcare
          </MenuItem>
        </Select>
      </FormControl>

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
        slotProps={{
          inputLabel: { shrink: true },
          htmlInput: { max: new Date().toISOString().slice(0, 10) }
        }}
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
        <InputLabel id="diagnosis-codes-label">Diagnosis codes</InputLabel>
        <Select
          multiple
          labelId="diagnosis-codes-label"
          value={diagnosisCodes}
          onChange={({ target }) => {
            const value = target.value;
            setDiagnosisCodes(
              typeof value === "string" ? value.split(",") : value
            );
          }}
          input={<OutlinedInput label="Diagnosis codes" />}
          renderValue={(selected) => selected.join(", ")}
        >
          {diagnoses.map((diagnosis) => (
            <MenuItem key={diagnosis.code} value={diagnosis.code}>
              <Checkbox checked={diagnosisCodes.includes(diagnosis.code)} />
              <ListItemText
                primary={`${diagnosis.code} - ${diagnosis.name}`}
              />
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {type === "HealthCheck" && (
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
            <MenuItem value={HealthCheckRating.CriticalRisk}>
              Critical risk (3)
            </MenuItem>
          </Select>
        </FormControl>
      )}

      {type === "Hospital" && (
        <>
          <TextField
            label="Discharge date"
            type="date"
            fullWidth
            required
            margin="normal"
            slotProps={{ inputLabel: { shrink: true } }}
            value={dischargeDate}
            onChange={({ target }) => setDischargeDate(target.value)}
          />

          <TextField
            label="Discharge criteria"
            fullWidth
            required
            margin="normal"
            value={dischargeCriteria}
            onChange={({ target }) => setDischargeCriteria(target.value)}
          />
        </>
      )}

      {type === "OccupationalHealthcare" && (
        <>
          <TextField
            label="Employer name"
            fullWidth
            required
            margin="normal"
            value={employerName}
            onChange={({ target }) => setEmployerName(target.value)}
          />

          <TextField
            label="Sick leave start date (optional)"
            type="date"
            fullWidth
            margin="normal"
            slotProps={{ inputLabel: { shrink: true } }}
            value={sickLeaveStart}
            onChange={({ target }) => setSickLeaveStart(target.value)}
          />

          <TextField
            label="Sick leave end date (optional)"
            type="date"
            fullWidth
            margin="normal"
            slotProps={{ inputLabel: { shrink: true } }}
            value={sickLeaveEnd}
            onChange={({ target }) => setSickLeaveEnd(target.value)}
          />
        </>
      )}

      <Button type="submit" variant="contained" sx={{ mt: 2 }}>
        Add entry
      </Button>
    </Box>
  );
};

export default AddEntryForm;