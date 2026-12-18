// Creates 4 simple test patients for Milestone 1 access testing.
// Safe to run more than once: a patient is only created if no patient
// with the same test ID exists yet.
import { MedplumClient } from '@medplum/core';
import type { Patient } from '@medplum/fhirtypes';

// The ID system that marks these as Pantheon test patients
const TEST_ID_SYSTEM = 'https://pantheon.example/fhir/test-patient';

// One entry per test patient
const testPatients = [
  { testId: 'TEST-0001', given: 'Alice', family: 'Testwell', gender: 'female', birthDate: '1980-03-14' },
  { testId: 'TEST-0002', given: 'Ben', family: 'Testwell', gender: 'male', birthDate: '1975-07-02' },
  { testId: 'TEST-0003', given: 'Carmen', family: 'Sample', gender: 'female', birthDate: '1992-11-20' },
  { testId: 'TEST-0004', given: 'David', family: 'Sample', gender: 'male', birthDate: '1968-01-09' },
];

async function main(): Promise<void> {
  // 1. Read the login details from .env.local
  const baseUrl = process.env.MEDPLUM_BASE_URL;
  const clientId = process.env.MEDPLUM_SCRIPT_CLIENT_ID;
  const clientSecret = process.env.MEDPLUM_SCRIPT_CLIENT_SECRET;

  if (!baseUrl || !clientId || !clientSecret) {
    throw new Error('Missing MEDPLUM_BASE_URL, MEDPLUM_SCRIPT_CLIENT_ID or MEDPLUM_SCRIPT_CLIENT_SECRET in .env.local');
  }

  // 2. Log in as the script's client application
  const medplum = new MedplumClient({ baseUrl: baseUrl });
  await medplum.startClientLogin(clientId, clientSecret);

  // 3. Create each patient, unless one with the same test ID already exists
  for (const info of testPatients) {
    const newPatient: Patient = {
      resourceType: 'Patient',
      identifier: [{ system: TEST_ID_SYSTEM, value: info.testId }],
      name: [{ given: [info.given], family: info.family }],
      gender: info.gender as Patient['gender'],
      birthDate: info.birthDate,
    };

    // Search query that finds an existing patient with this test ID
    const searchQuery = 'identifier=' + TEST_ID_SYSTEM + '|' + info.testId;

    const patient = await medplum.createResourceIfNoneExist(newPatient, searchQuery);
    console.log(info.testId + ' ' + info.given + ' ' + info.family + ' -> Patient/' + patient.id);
  }

  console.log('Done.');
}

main().catch((error) => {
  console.error(JSON.stringify(error.outcome ?? error, null, 2));
  process.exit(1);
});