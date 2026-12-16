const TOKEN_KEY = 'gh.token';

/** sessionStorage keeps each tab separate, so two users can be demonstrated side by side. */
export const token = {
  get: () => sessionStorage.getItem(TOKEN_KEY),
  set: (value) => sessionStorage.setItem(TOKEN_KEY, value),
  clear: () => sessionStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(message, status, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

async function request(path, init = {}) {
  const headers = new Headers(init.headers);
  const current = token.get();
  if (current) headers.set('Authorization', `Bearer ${current}`);
  let response;
  try {
    response = await fetch(`/api${path}`, { ...init, headers });
  } catch {
    throw new ApiError('Cannot reach the server. Check that the backend is running.', 0);
  }
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    if (response.status === 401 && current) window.dispatchEvent(new Event('session-expired'));
    throw new ApiError(body.message ?? 'Something went wrong.', response.status, body.fields);
  }
  return response;
}

async function json(path, init) {
  const response = await request(path, init);
  return response.status === 204 ? undefined : response.json();
}

const withBody = (method, body) => ({
  method,
  headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
  body: body === undefined ? undefined : JSON.stringify(body),
});

export const api = {
  get: (path) => json(path),
  post: (path, body) => json(path, withBody('POST', body)),
  put: (path, body) => json(path, withBody('PUT', body)),
  patch: (path, body) => json(path, withBody('PATCH', body)),
  delete: (path) => json(path, { method: 'DELETE' }),
  upload: (path, form) => json(path, { method: 'POST', body: form }),
  blob: async (path) => (await request(path)).blob(),
};
