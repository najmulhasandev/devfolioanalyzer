import React, { useState } from 'react';
import api from '../utils/api';
import { showRewardedAd } from '../utils/rewardedAd';

export default function QuotaGate({ quota, onRefill }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!quota) return null;

  const { remaining, adsLeft } = quota;

  const watchAd = async () => {
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post('/api/quota/ad/start');
      if (await showRewardedAd()) {
        const res = await api.post('/api/quota/ad/claim', { nonce: data.nonce });
        onRefill(res.data);
      } else {
        setError('Ad closed early, so no checks were added.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (remaining > 0) {
    return <p style={s.count}>{remaining} {remaining === 1 ? 'check' : 'checks'} left today</p>;
  }

  return (
    <div className="glass-card" style={s.card} role="status">
      <div>
        <h2 style={s.title}>You've used your checks</h2>
        <p style={s.text}>
          {adsLeft > 0
            ? 'Watch a short ad to get 3 more.'
            : "You've reached today's limit. It resets at 00:00 UTC."}
        </p>
        {error && <p style={s.error} role="alert">{error}</p>}
      </div>
      {adsLeft > 0 && (
        <button type="button" className="btn-primary" onClick={watchAd} disabled={busy}>
          {busy ? 'Loading ad…' : 'Watch ad for 3 checks'}
        </button>
      )}
    </div>
  );
}

const s = {
  count: { fontSize: 13, color: 'var(--text-500)', textAlign: 'right' },
  card: { display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between', padding: 24 },
  title: { fontSize: 18, marginBottom: 4 },
  text: { fontSize: 14, color: 'var(--text-500)' },
  error: { fontSize: 13, color: '#f87171', marginTop: 8 },
};
