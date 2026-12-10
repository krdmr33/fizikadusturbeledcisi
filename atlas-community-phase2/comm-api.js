const base = new URL(location.pathname.startsWith('/_atlas-community/') ? '/_atlas-community/api/' : '/api/', location.origin);

function endpoint(route, params) {
  const url = new URL(route, base);
  if (params) for (const [key, value] of Object.entries(params)) {
    if (value !== null && value !== undefined && value !== '') url.searchParams.set(key, String(value));
  }
  return url;
}

export async function api(route, { params, body } = {}) {
  const response = await fetch(endpoint(route, params), {
    cache: 'no-store',
    credentials: 'same-origin',
    signal: AbortSignal.timeout(14_000),
    ...(body !== undefined && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !response.headers.get('Content-Type')?.includes('application/json')) {
    const code = data.error || (data.status === 'held' ? 'content_held' : 'generic_error');
    throw Object.assign(new Error(code), { status: response.status, code });
  }
  return data;
}

export function realtime({ lang, room }, update, report) {
  const url = endpoint('live', { lang, room });
  url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  let reconnect, renew, socket, stopped = false, delay = 1000;
  function later() {
    report('fallback');
    reconnect = setTimeout(connect, delay);
    delay = Math.min(16_000, delay * 2);
  }
  function connect() {
    if (stopped) return;
    try {
      socket = new WebSocket(url);
    } catch {
      later();
      return;
    }
    socket.onmessage = ({ data }) => {
      if (stopped || (data !== 'ready' && data !== 'refresh')) return;
      delay = 1000;
      report('live');
      update();
    };
    socket.onopen = () => {
      if (!stopped && location.protocol === 'https:') renew = setTimeout(() => socket?.close(), 105_000);
    };
    socket.onclose = () => {
      clearTimeout(renew);
      if (!stopped) later();
    };
  }
  connect();
  return () => {
    stopped = true;
    clearTimeout(reconnect);
    clearTimeout(renew);
    if (socket && socket.readyState <= WebSocket.OPEN) socket.close();
  };
}
