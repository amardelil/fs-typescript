import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Typography
} from "@mui/material";

import type {
  Patient,
  Entry,
  Diagnosis,
  NewEntryFormValues
} from "../../types";
import patientService from "../../services/patients";
import diagnosisService from "../../services/diagnoses";
import AddEntryForm from "../AddEntryForm";

const assertNever = (value: never): never => {
  throw new Error(`Unhandled entry type: ${JSON.stringify(value)}`);
};

const EntrySpecificDetails = ({ entry }: { entry: Entry }) => {
  switch (entry.type) {
    case "HealthCheck":
      return (
        <Typography>
          <strong>Health check rating:</strong> {entry.healthCheckRating}
        </Typography>
      );

    case "Hospital":
      return (
        <Box>
          <Typography>
            <strong>Discharge date:</strong> {entry.discharge.date}
          </Typography>
          <Typography>
            <strong>Discharge criteria:</strong> {entry.discharge.criteria}
          </Typography>
        </Box>
      );

    case "OccupationalHealthcare":
      return (
        <Box>
          <Typography>
            <strong>Employer:</strong> {entry.employerName}
          </Typography>

          {entry.sickLeave && (
            <Box>
              <Typography>
                <strong>Sick leave start:</strong> {entry.sickLeave.startDate}
              </Typography>
              <Typography>
                <strong>Sick leave end:</strong> {entry.sickLeave.endDate}
              </Typography>
            </Box>
          )}
        </Box>
      );

    default:
      return assertNever(entry);
  }
};

const EntryDetails = ({
  entry,
  diagnoses
}: {
  entry: Entry;
  diagnoses: Diagnosis[];
}) => (
  <Card variant="outlined" sx={{ marginBottom: 2 }}>
    <CardContent>
      <Typography variant="h6">
        {entry.date} - {entry.type}
      </Typography>

      <Typography>
        <strong>Description:</strong> {entry.description}
      </Typography>

      <Typography>
        <strong>Specialist:</strong> {entry.specialist}
      </Typography>

      <EntrySpecificDetails entry={entry} />

      {entry.diagnosisCodes && entry.diagnosisCodes.length > 0 && (
        <Box sx={{ marginTop: 1 }}>
          <Typography fontWeight="bold">Diagnoses:</Typography>
          {entry.diagnosisCodes.map((code) => {
            const diagnosis = diagnoses.find((d) => d.code === code);

            return (
              <Typography key={code} sx={{ marginLeft: 2 }}>
                {code} - {diagnosis ? diagnosis.name : "Unknown diagnosis"}
              </Typography>
            );
          })}
        </Box>
      )}
    </CardContent>
  </Card>
);

const PatientPage = () => {
  const { id } = useParams<{ id: string }>();

  const [patient, setPatient] = useState<Patient | null>(null);
  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([]);
  const [error, setError] = useState<string>();

  const refreshPatient = async () => {
    if (!id) return;

    const updatedPatient = await patientService.getById(id);
    setPatient(updatedPatient);
  };

  const addEntry = async (
    values: NewEntryFormValues
  ) => {
    if (!id) return;

    await patientService.addEntry(id, values);
    await refreshPatient();
  };

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      try {
        const [patientResult, diagnosisResult] = await Promise.all([
          patientService.getById(id),
          diagnosisService.getAll()
        ]);

        setPatient(patientResult);
        setDiagnoses(diagnosisResult);
        setError(undefined);
      } catch {
        setError("Failed to fetch patient or diagnosis details.");
      }
    };

    void fetchData();
  }, [id]);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!patient) return <CircularProgress />;

  return (
    <Box>
      <Typography variant="h4" sx={{ marginBottom: 2 }}>
        {patient.name}
      </Typography>

      <Typography>
        <strong>Date of birth:</strong> {patient.dateOfBirth}
      </Typography>
      <Typography>
        <strong>SSN:</strong> {patient.ssn}
      </Typography>
      <Typography>
        <strong>Gender:</strong> {patient.gender}
      </Typography>
      <Typography>
        <strong>Occupation:</strong> {patient.occupation}
      </Typography>

      <Divider sx={{ marginY: 3 }} />

      <Typography variant="h5" sx={{ marginBottom: 2 }}>
        Add a new HealthCheck entry
      </Typography>

      <AddEntryForm onSubmit={addEntry} />

      <Divider sx={{ marginY: 3 }} />

      <Typography variant="h5" sx={{ marginBottom: 2 }}>
        Entries
      </Typography>

      {patient.entries && patient.entries.length > 0 ? (
        patient.entries.map((entry) => (
          <EntryDetails
            key={entry.id}
            entry={entry}
            diagnoses={diagnoses}
          />
        ))
      ) : (
        <Typography>No entries recorded for this patient.</Typography>
      )}
    </Box>
  );
};

export default PatientPage;