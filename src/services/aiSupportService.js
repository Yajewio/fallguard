// Your deployed backend URL — update this after deploying
const BACKEND_URL = 'https://disciplined-kindness-production-c4a0.up.railway.app';

export async function getAISupportResponse(messages) {
  const response = await fetch(`${BACKEND_URL}/api/support`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages }),
  });

  if (!response.ok) {
    throw new Error(`Server error: ${response.status}`);
  }

  const data = await response.json();
  return data.reply;
}
