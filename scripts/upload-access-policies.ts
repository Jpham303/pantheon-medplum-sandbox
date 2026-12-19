// Uploads every AccessPolicy JSON file in access-policies/ to Medplum.
// Updates a policy if one with the same name exists, otherwise creates it.
import { MedplumClient } from '@medplum/core';
import type { AccessPolicy } from '@medplum/fhirtypes';
import { readdirSync, readFileSync } from 'node:fs';

const POLICY_FOLDER = 'access-policies';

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

  // 3. Upload each .json file in the folder
  const fileNames = readdirSync(POLICY_FOLDER);

  for (const fileName of fileNames) {
    if (!fileName.endsWith('.json')) {
      continue;
    }

    const text = readFileSync(POLICY_FOLDER + '/' + fileName, 'utf8');
    const policy = JSON.parse(text) as AccessPolicy;

    // Search by name; passing an object lets the client encode spaces safely
    const searchQuery = { name: policy.name as string };
    const saved = await medplum.upsertResource(policy, searchQuery);

    console.log(fileName + ' -> AccessPolicy/' + saved.id + ' (' + saved.name + ')');
  }

  console.log('Done.');
}

main().catch((error) => {
  console.error(JSON.stringify(error.outcome ?? error, null, 2));
  process.exit(1);
});