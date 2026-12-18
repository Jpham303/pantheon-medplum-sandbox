// Labels every test patient with a clinic (Organization), so access
// policies can limit each user to their own clinic's patients.
// Patients alternate between Clinic A and Clinic B.
import { MedplumClient } from '@medplum/core';

const CLINIC_A = 'Organization/a5d4d1a4-3866-4591-8367-51fde9c011f4';
const CLINIC_B = 'Organization/e95f5258-b52a-4d22-8ff6-4ef47f0c013b';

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

  // 3. Get all patients (up to 100; enough for test data)
  const patients = await medplum.searchResources('Patient', { _count: '100' });
  console.log('Found ' + patients.length + ' patients');

  // 4. Label each patient with a clinic, alternating A and B
  for (let i = 0; i < patients.length; i++) {
    const patient = patients[i];

    let clinic = CLINIC_A;
    if (i % 2 === 1) {
      clinic = CLINIC_B;
    }

    const url = medplum.fhirUrl('Patient', patient.id as string, '$set-accounts');
    await medplum.post(url, {
      resourceType: 'Parameters',
      parameter: [
        { name: 'accounts', valueReference: { reference: clinic } },
        // propagate: also label everything in this patient's chart
        { name: 'propagate', valueBoolean: true },
      ],
    });

    console.log('Patient ' + patient.id + ' -> ' + clinic);
  }

  console.log('Done.');
}

main().catch((error) => {
  console.error(JSON.stringify(error.outcome, null, 2));
  process.exit(1);
});