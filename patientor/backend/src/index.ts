import express from 'express';
import cors from 'cors';
import { randomUUID } from 'node:crypto';
import diagnoses from './data/diagnoses.ts';
import patients from './data/patients.ts';
import type { Patient, Entry } from './types.ts';
import { newPatientSchema, newEntrySchema } from './types.ts';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.get('/api/ping', (_request, response) => {
  response.send('pong');
});

app.get('/api/diagnoses', (_request, response) => {
  response.json(diagnoses);
});

app.get('/api/patients', (_request, response) => {
  const patientsWithoutSsn = patients.map((patient) => ({
    id: patient.id,
    name: patient.name,
    dateOfBirth: patient.dateOfBirth,
    gender: patient.gender,
    occupation: patient.occupation
  }));

  response.json(patientsWithoutSsn);
});

app.get('/api/patients/:id', (request, response) => {
  const patient = patients.find((p) => p.id === request.params.id);

  if (!patient) {
    return response.status(404).json({ error: 'Patient not found' });
  }

  return response.json(patient);
});

app.post('/api/patients', (request, response) => {
  const result = newPatientSchema.safeParse(request.body);

  if (!result.success) {
    return response.status(400).json({ error: result.error });
  }

  const patient: Patient = {
    id: randomUUID(),
    ...result.data,
    entries: []
  };

  patients.push(patient);

  return response.json(patient);
});

app.post('/api/patients/:id/entries', (request, response) => {
  const patient = patients.find((p) => p.id === request.params.id);

  if (!patient) {
    return response.status(404).json({ error: 'Patient not found' });
  }

  const result = newEntrySchema.safeParse(request.body);

  if (!result.success) {
    return response.status(400).json({ error: result.error });
  }

  const entry: Entry = {
    ...result.data,
    id: randomUUID()
  };

  patient.entries.push(entry);

  return response.status(201).json(entry);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});