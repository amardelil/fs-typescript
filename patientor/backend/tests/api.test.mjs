import test from 'node:test';
import assert from 'node:assert/strict';

const API_URL = 'http://localhost:3001/api';

test('GET /ping returns pong', async () => {
  const response = await fetch(`${API_URL}/ping`);

  assert.equal(response.status, 200);
  assert.equal(await response.text(), 'pong');
});

test('GET /diagnoses returns 15 diagnoses', async () => {
  const response = await fetch(`${API_URL}/diagnoses`);
  const diagnoses = await response.json();

  assert.equal(response.status, 200);
  assert.equal(diagnoses.length, 15);
});

test('GET /patients returns patients without SSN', async () => {
  const response = await fetch(`${API_URL}/patients`);
  const patients = await response.json();

  assert.equal(response.status, 200);
  assert.ok(patients.length >= 5);

  patients.forEach((patient) => {
    assert.equal(Object.hasOwn(patient, 'ssn'), false);
  });
});

test('POST /patients creates a valid patient', async () => {
  const newPatient = {
    name: 'API Test Patient',
    dateOfBirth: '1990-01-01',
    ssn: '010190-123A',
    gender: 'male',
    occupation: 'Developer'
  };

  const response = await fetch(`${API_URL}/patients`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(newPatient)
  });

  const createdPatient = await response.json();

  assert.equal(response.status, 200);
  assert.ok(createdPatient.id);
  assert.equal(createdPatient.name, newPatient.name);
  assert.equal(createdPatient.ssn, newPatient.ssn);
});

test('POST /patients rejects invalid patient data', async () => {
  const invalidPatient = {
    name: 'Invalid Patient',
    dateOfBirth: 'not-a-date',
    ssn: '123456',
    gender: 'unknown',
    occupation: 'Developer'
  };

  const response = await fetch(`${API_URL}/patients`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(invalidPatient)
  });

  const result = await response.json();

  assert.equal(response.status, 400);
  assert.equal(result.error.name, 'ZodError');
});
