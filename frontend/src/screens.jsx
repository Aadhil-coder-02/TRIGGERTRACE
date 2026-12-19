import React, { useState, useEffect, useCallback } from 'react';
import {
  Button,
  Card,
  Pill,
  ChoiceCard,
  RingProgress,
  RangeBar,
  DayStrip,
  DocThumbnail,
  ConfirmDialog,
  SyncBanner,
  AirCard,
  RiskAlert,
  StreakCard,
  Icon
} from './components';
import {
  api,
  logAttack,
  saveFollowUp,
  saveCheckin,
  flushQueue,
  pendingCount,
  setSafetyAcked,
  setGuestMode
} from './api';
import { isFirebaseConfigured, signInWithGoogle } from './firebase';
import { useT } from './i18n';

const RISK_DISMISSED_KEY = 'tt_risk_dismissed';
const CHECKIN_SEVERITY_KEY = 'tt_checkin_severity';

function getCheckinSeverities() {
  try {
    return JSON.parse(localStorage.getItem(CHECKIN_SEVERITY_KEY) || '{}');
  } catch {
    return {};
  }
}

function setCheckinSeverityStorage(profileId, dateStr, severity) {
  try {
    const all = getCheckinSeverities();
    const key = `${profileId}:${dateStr}`;
    if (severity) {
      all[key] = severity;
    } else {
      delete all[key];
    }
    localStorage.setItem(CHECKIN_SEVERITY_KEY, JSON.stringify(all));
    return all;
  } catch {
    return {};
  }
}

// Local calendar date helper (prevents UTC timezone shift bug)
export function toLocalDateString(d = new Date()) {
  const dt = typeof d === 'string' ? new Date(d) : d;
  const year = dt.getFullYear();
  const month = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function toLocalDateTimeInput(d = new Date()) {
  const datePart = toLocalDateString(d);
  const hours = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${datePart}T${hours}:${mins}`;
}

// ============================================================================
// 00 Google OAuth 2.0 Sign-In (Firebase Auth + Optional Guest/Demo)
// ============================================================================
function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
      <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
      <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
      <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
    </svg>
  );
}

export function Screen00Auth({ onGuestContinue, onSignedIn }) {
  const { t } = useT();
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    setError('');
    setSigningIn(true);
    try {
      const user = await signInWithGoogle();
      if (user) {
        setGuestMode(false);
        onSignedIn?.(user);
      }
    } catch (err) {
      setError(t('auth.error', { message: err?.message || 'Unknown error' }));
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'center', padding: '16px 0' }}>
      <Card style={{ borderTop: '4px solid #178578', padding: '24px 20px' }}>
        <div style={{
          width: 52,
          height: 52,
          borderRadius: '50%',
          backgroundColor: '#E3F3F1',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 16,
          color: '#178578'
        }}>
          <Icon name="pulse" size={28} />
        </div>

        <h1 className="screen-title" style={{ fontSize: 22, marginBottom: 8 }}>
          {t('auth.title')}
        </h1>
        <p className="body-text" style={{ marginBottom: 18 }}>
          {isFirebaseConfigured ? t('auth.subtitleRequired') : t('auth.subtitle')}
        </p>

        {!isFirebaseConfigured && (
          <div style={{
            padding: '10px 12px',
            backgroundColor: '#FFFBEB',
            border: '1px solid #FDE68A',
            borderRadius: 10,
            color: '#B45309',
            fontSize: 12,
            lineHeight: 1.45,
            marginBottom: 14
          }}>
            {t('auth.notConfigured')}
          </div>
        )}

        {error && (
          <div style={{
            padding: '10px 12px',
            backgroundColor: '#FEF2F2',
            borderRadius: 10,
            color: '#B91C1C',
            fontSize: 12,
            marginBottom: 14
          }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            type="button"
            className="tt-btn w-full"
            onClick={handleGoogleSignIn}
            disabled={signingIn || !isFirebaseConfigured}
            style={{
              backgroundColor: '#FFFFFF',
              color: '#102A38',
              border: '1.5px solid #CBD5E1',
              opacity: isFirebaseConfigured ? 1 : 0.6
            }}
          >
            <GoogleLogo />
            <span>{signingIn ? t('auth.signingIn') : t('auth.googleBtn')}</span>
          </button>

          {!isFirebaseConfigured && (
            <Button
              variant="outline"
              fullWidth
              onClick={() => {
                setGuestMode(true);
                onGuestContinue?.();
              }}
            >
              {t('auth.guestBtn')}
            </Button>
          )}
        </div>

        <div style={{ fontSize: 11, color: '#526773', textAlign: 'center', marginTop: 14 }}>
          {t('auth.privacyNote')}
        </div>
      </Card>
    </div>
  );
}

// ============================================================================
// 01 Safety Notice
// ============================================================================
export function Screen01Safety({ onAcknowledge }) {
  const { t } = useT();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'center', padding: '16px 0' }}>
      <Card style={{ borderTop: '4px solid #B91C1C', padding: '24px 20px' }}>
        <div style={{
          width: 52,
          height: 52,
          borderRadius: '50%',
          backgroundColor: '#FEF2F2',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 16,
          color: '#B91C1C'
        }}>
          <Icon name="shield" size={28} />
        </div>

        <h1 className="screen-title" style={{ fontSize: 22, marginBottom: 16 }}>
          {t('safety.title')}
        </h1>

        <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 20 }}>
          <li style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <span style={{ color: '#178578', marginTop: 2 }}><Icon name="check" size={18} /></span>
            <span style={{ fontSize: 13, color: '#102A38', fontWeight: 500 }}>{t('safety.point1')}</span>
          </li>
          <li style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <span style={{ color: '#178578', marginTop: 2 }}><Icon name="check" size={18} /></span>
            <span style={{ fontSize: 13, color: '#102A38', fontWeight: 500 }}>{t('safety.point2')}</span>
          </li>
          <li style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <span style={{ color: '#178578', marginTop: 2 }}><Icon name="check" size={18} /></span>
            <span style={{ fontSize: 13, color: '#102A38', fontWeight: 500 }}>{t('safety.point3')}</span>
          </li>
          <li style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <span style={{ color: '#178578', marginTop: 2 }}><Icon name="check" size={18} /></span>
            <span style={{ fontSize: 13, color: '#102A38', fontWeight: 500 }}>{t('safety.point4')}</span>
          </li>
        </ul>

        <div style={{
          color: '#B91C1C',
          fontSize: 12,
          fontWeight: 600,
          lineHeight: 1.45,
          marginBottom: 24,
          padding: '8px 0'
        }}>
          {t('emergency.safetyNotice')}
        </div>

        <Button
          variant="ink"
          fullWidth
          onClick={() => {
            setSafetyAcked(true);
            onAcknowledge?.();
          }}
        >
          {t('safety.understand')}
        </Button>
      </Card>
    </div>
  );
}

// ============================================================================
// 02 & 06 Home & Offline Queue
// ============================================================================
export function Screen02Home({
  profile,
  attacks = [],
  streak = null,
  isOnline = true,
  onAttackLogged,
  onEditAttack,
  onNavigate
}) {
  const { t, formatDateTime } = useT();
  const [loading, setLoading] = useState(false);
  const [liveData, setLiveData] = useState(null);
  const [liveLoading, setLiveLoading] = useState(true);
  const [liveUnavailable, setLiveUnavailable] = useState(false);
  const [riskData, setRiskData] = useState(null);
  const [riskDismissed, setRiskDismissed] = useState(() => {
    try {
      return localStorage.getItem(RISK_DISMISSED_KEY) === toLocalDateString(new Date());
    } catch {
      return false;
    }
  });

  const unsyncedCount = pendingCount();

  const fetchLiveAndRisk = useCallback(async () => {
    if (!navigator.onLine) {
      setLiveData(null);
      setLiveUnavailable(true);
      setLiveLoading(false);
      return;
    }

    setLiveLoading(true);
    try {
      const liveRes = await api.getLive(profile.id, profile.district);
      setLiveData(liveRes);
      setLiveUnavailable(false);
    } catch {
      setLiveData(null);
      setLiveUnavailable(true);
    } finally {
      setLiveLoading(false);
    }

    try {
      const riskRes = await api.getRisk(profile.id);
      setRiskData(riskRes);
    } catch {
      setRiskData({ status: 'unavailable' });
    }
  }, [profile.id, profile.district]);

  useEffect(() => {
    fetchLiveAndRisk();

    // Refresh every 10 minutes while Home is open
    const intervalId = setInterval(fetchLiveAndRisk, 10 * 60 * 1000);

    // Refresh when the app comes back to the foreground
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchLiveAndRisk();
      }
    };
    const handleFocus = () => {
      fetchLiveAndRisk();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleFocus);
    };
  }, [fetchLiveAndRisk, isOnline]);

  const handleDismissRisk = () => {
    try {
      localStorage.setItem(RISK_DISMISSED_KEY, toLocalDateString(new Date()));
    } catch {}
    setRiskDismissed(true);
  };

  const handleAttackNow = async () => {
    setLoading(true);
    try {
      const res = await logAttack({
        profileId: profile.id,
        district: profile.district || 'Coimbatore',
        live: true
      });
      onAttackLogged(res);
    } catch (err) {
      alert(t('home.logError', { message: err.message }));
    } finally {
      setLoading(false);
    }
  };

  const formatSeverity = (sev) => {
    if (!sev) return t('common.notSpecified');
    const key = `home.severity.${sev}`;
    return t(key) !== key ? t(key) : sev;
  };

  return (
    <div>
      <SyncBanner count={unsyncedCount} onUploadClick={flushQueue} />

      {/* Feature 1: Live Air-Quality Card */}
      <AirCard live={liveData} loading={liveLoading} unavailable={liveUnavailable} />

      {/* Feature 2: Daily Risk Alert (Non-Diagnostic) */}
      <RiskAlert risk={riskData} dismissed={riskDismissed} onDismiss={handleDismissRisk} />

      {/* Feature 3: Streak badge when current >= 7 */}
      {streak && streak.current >= 7 && (
        <div className="streak-badge-row">
          <Pill variant="teal">{t('home.streakBadge', { count: streak.current })}</Pill>
        </div>
      )}

      {/* Hero "Attack now" Button with concentric rings */}
      <div className="hero-attack-container">
        <div className="pulse-rings-wrapper">
          <div className="pulse-ring-outer" />
          <div className="pulse-ring-middle" />
          <button
            className="attack-now-btn"
            onClick={handleAttackNow}
            disabled={loading}
            aria-label={t('home.attackNowAria')}
          >
            <Icon name="pulse" size={32} />
            <span className="attack-now-text">{t('home.attackNow')}</span>
          </button>
        </div>
        <span className="hero-subtext">{t('home.tapOnce')}</span>
      </div>

      {/* Two action cards: Past attack & Check-in */}
      <div className="quick-actions-row">
        <div className="action-card" onClick={() => onNavigate('add-past')}>
          <div style={{ color: '#178578' }}><Icon name="clock" size={24} /></div>
          <span>{t('home.pastAttack')}</span>
        </div>
        <div className="action-card" onClick={() => onNavigate('checkin')}>
          <div style={{ color: '#178578' }}><Icon name="check-circle" size={24} /></div>
          <span>{t('home.checkin')}</span>
        </div>
      </div>

      {/* Recent attacks card */}
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <h2 className="card-title" style={{ margin: 0 }}>{t('home.recentAttacks')}</h2>
          {attacks.length > 0 && onEditAttack && (
            <span style={{ fontSize: 11, color: '#526773', fontWeight: 500 }}>{t('home.tapToEdit')}</span>
          )}
        </div>
        {attacks.length === 0 ? (
          <p className="body-text" style={{ fontStyle: 'italic' }}>{t('home.noAttacks')}</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {attacks.slice(0, 3).map((att) => (
              <div
                key={att.id}
                onClick={() => onEditAttack?.(att)}
                role={onEditAttack ? 'button' : undefined}
                tabIndex={onEditAttack ? 0 : undefined}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: '1px solid #F1F5F9',
                  cursor: onEditAttack ? 'pointer' : 'default'
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13, color: '#102A38' }}>
                    {formatDateTime(att.attacked_at)}
                  </div>
                  <div style={{ fontSize: 12, color: '#526773' }}>
                    {t('home.severityLabel', { value: formatSeverity(att.severity) })}
                  </div>
                </div>
                <div>
                  {att.queued ? (
                    <Pill variant="grey">{t('home.waiting')}</Pill>
                  ) : att.logged_later ? (
                    <Pill variant="amber">{t('home.loggedLater')}</Pill>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

// ============================================================================
// 03 Follow-up
// ============================================================================
export function Screen03FollowUp({ attack, onFinished }) {
  const { t } = useT();
  const isEditing = Boolean(attack && (attack.severity || attack.inhaler_used !== null && attack.inhaler_used !== undefined));
  const [severity, setSeverity] = useState(attack?.severity || 'moderate');
  const [inhalerUsed, setInhalerUsed] = useState(
    attack?.inhaler_used !== null && attack?.inhaler_used !== undefined
      ? Boolean(attack.inhaler_used)
      : true
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (attack) {
      setSeverity(attack.severity || 'moderate');
      setInhalerUsed(
        attack.inhaler_used !== null && attack.inhaler_used !== undefined
          ? Boolean(attack.inhaler_used)
          : true
      );
    }
  }, [attack]);

  const handleSave = async () => {
    setSubmitting(true);
    try {
      if (attack && attack.id) {
        await saveFollowUp(attack.id, {
          severity,
          inhaler_used: inhalerUsed
        });
      }
      onFinished();
    } catch (err) {
      alert(t('followup.saveError', { message: err.message }));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h1 className="screen-title" style={{ marginBottom: 4 }}>
          {isEditing ? t('followup.editTitle') : t('followup.title')}
        </h1>
        <p className="body-text">{t('followup.subtitle')}</p>
      </div>

      <div>
        <label style={{ fontSize: 13, fontWeight: 600, color: '#102A38' }}>{t('followup.severity')}</label>
        <div className="choice-card-grid">
          <ChoiceCard
            selected={severity === 'mild'}
            onClick={() => setSeverity('mild')}
            title={t('home.severity.mild')}
          >
            <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#178578' }} />
              <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#CBD5E1' }} />
              <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#CBD5E1' }} />
            </div>
          </ChoiceCard>

          <ChoiceCard
            selected={severity === 'moderate'}
            onClick={() => setSeverity('moderate')}
            title={t('home.severity.moderate')}
          >
            <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#178578' }} />
              <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#178578' }} />
              <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#CBD5E1' }} />
            </div>
          </ChoiceCard>

          <ChoiceCard
            selected={severity === 'severe'}
            onClick={() => setSeverity('severe')}
            title={t('home.severity.severe')}
          >
            <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#178578' }} />
              <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#178578' }} />
              <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#178578' }} />
            </div>
          </ChoiceCard>
        </div>
      </div>

      <div>
        <label style={{ fontSize: 13, fontWeight: 600, color: '#102A38' }}>{t('followup.inhalerQuestion')}</label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 8 }}>
          <ChoiceCard
            selected={inhalerUsed === true}
            onClick={() => setInhalerUsed(true)}
            title={t('common.yes')}
            icon={<Icon name="check" size={18} color="#178578" />}
          />
          <ChoiceCard
            selected={inhalerUsed === false}
            onClick={() => setInhalerUsed(false)}
            title={t('common.no')}
          />
        </div>
      </div>

      <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Button variant="primary" fullWidth onClick={handleSave} disabled={submitting}>
          {t('followup.save')}
        </Button>
        <Button variant="ghost" fullWidth onClick={onFinished}>
          {t('followup.skip')}
        </Button>
      </div>
    </div>
  );
}

// ============================================================================
// 04 Add Past Attack
// ============================================================================
export function Screen04AddPast({ profile, onSaved, onCancel }) {
  const { t } = useT();
  const [attackedAt, setAttackedAt] = useState(() => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - 30);
    return toLocalDateTimeInput(d);
  });
  const [severity, setSeverity] = useState('moderate');
  const [inhalerUsed, setInhalerUsed] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const applyRelativeChip = (minutesAgo) => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - minutesAgo);
    setAttackedAt(toLocalDateTimeInput(d));
    setError('');
  };

  const applyLastNight = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    d.setHours(22, 0, 0, 0);
    setAttackedAt(toLocalDateTimeInput(d));
    setError('');
  };

  const handleSave = async () => {
    setError('');
    const chosen = new Date(attackedAt);
    if (isNaN(chosen.getTime())) {
      setError(t('past.invalidDate'));
      return;
    }
    if (chosen > new Date()) {
      setError(t('past.futureError'));
      return;
    }

    setSubmitting(true);
    try {
      const att = await logAttack({
        profileId: profile.id,
        district: profile.district || 'Coimbatore',
        attacked_at: attackedAt + ':00',
        live: false
      });
      if (att && att.id) {
        await saveFollowUp(att.id, {
          severity,
          inhaler_used: inhalerUsed
        });
      }
      onSaved();
    } catch (err) {
      setError(err.message || t('past.saveError'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <h1 className="screen-title" style={{ marginBottom: 0 }}>{t('past.title')}</h1>
        <Pill variant="amber">{t('past.loggedLaterPill')}</Pill>
      </div>

      {error && (
        <div style={{ padding: '8px 12px', backgroundColor: '#FEF2F2', color: '#B91C1C', borderRadius: 8, fontSize: 13 }}>
          {error}
        </div>
      )}

      {/* Quick Chips */}
      <div>
        <label style={{ fontSize: 12, fontWeight: 500, color: '#526773' }}>{t('past.quickPick')}</label>
        <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="tt-pill pill-grey"
            style={{ cursor: 'pointer', border: 'none', padding: '6px 12px' }}
            onClick={() => applyRelativeChip(30)}
          >
            {t('past.mins30')}
          </button>
          <button
            type="button"
            className="tt-pill pill-grey"
            style={{ cursor: 'pointer', border: 'none', padding: '6px 12px' }}
            onClick={() => applyRelativeChip(120)}
          >
            {t('past.hrs2')}
          </button>
          <button
            type="button"
            className="tt-pill pill-grey"
            style={{ cursor: 'pointer', border: 'none', padding: '6px 12px' }}
            onClick={applyLastNight}
          >
            {t('past.lastNight')}
          </button>
        </div>
      </div>

      {/* Date & Time Picker */}
      <Card style={{ padding: '14px 16px' }}>
        <label style={{ fontSize: 12, fontWeight: 600, color: '#102A38', display: 'block', marginBottom: 6 }}>
          {t('past.dateTime')}
        </label>
        <input
          type="datetime-local"
          value={attackedAt}
          onChange={(e) => {
            setAttackedAt(e.target.value);
            setError('');
          }}
          max={toLocalDateTimeInput(new Date())}
          style={{
            width: '100%',
            padding: '10px 12px',
            border: '1px solid #CBD5E1',
            borderRadius: 10,
            fontSize: 16,
            fontFamily: 'inherit',
            color: '#102A38'
          }}
        />
      </Card>

      {/* Severity Selector */}
      <div>
        <label style={{ fontSize: 13, fontWeight: 600, color: '#102A38' }}>{t('followup.severity')}</label>
        <div className="choice-card-grid">
          <ChoiceCard selected={severity === 'mild'} onClick={() => setSeverity('mild')} title={t('home.severity.mild')} />
          <ChoiceCard selected={severity === 'moderate'} onClick={() => setSeverity('moderate')} title={t('home.severity.moderate')} />
          <ChoiceCard selected={severity === 'severe'} onClick={() => setSeverity('severe')} title={t('home.severity.severe')} />
        </div>
      </div>

      {/* Inhaler Selector */}
      <div>
        <label style={{ fontSize: 13, fontWeight: 600, color: '#102A38' }}>{t('followup.inhalerQuestion')}</label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 6 }}>
          <ChoiceCard selected={inhalerUsed === true} onClick={() => setInhalerUsed(true)} title={t('common.yes')} />
          <ChoiceCard selected={inhalerUsed === false} onClick={() => setInhalerUsed(false)} title={t('common.no')} />
        </div>
      </div>

      <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Button variant="primary" fullWidth onClick={handleSave} disabled={submitting}>
          {t('past.save')}
        </Button>
        <Button variant="ghost" fullWidth onClick={onCancel}>
          {t('common.cancel')}
        </Button>
      </div>
    </div>
  );
}

// ============================================================================
// 05 Check-in
// ============================================================================
export function Screen05CheckIn({ profile, checkins = [], attacks = [], streak = null, onSaved }) {
  const { t, formatDate, formatDateTime } = useT();
  const [submitting, setSubmitting] = useState(false);
  const [savingAttackId, setSavingAttackId] = useState(null);
  const [localStreak, setLocalStreak] = useState(streak);
  const [checkinSeverities, setCheckinSeverities] = useState(() => getCheckinSeverities());
  const todayStr = toLocalDateString(new Date());
  const [selectedDate, setSelectedDate] = useState(todayStr);

  useEffect(() => {
    setLocalStreak(streak);
  }, [streak]);

  useEffect(() => {
    let mounted = true;
    api.getStreak(profile.id)
      .then((res) => { if (mounted && res) setLocalStreak(res); })
      .catch(() => {});
    return () => { mounted = false; };
  }, [profile.id]);

  // Record for currently selected date
  const activeRecord = checkins.find(c => c.checkin_date === selectedDate);
  const isSelectedSymptomFree = activeRecord ? activeRecord.had_symptoms === 0 : false;
  const isSelectedSymptoms = activeRecord ? activeRecord.had_symptoms === 1 : false;
  const selectedCheckinSeverity = checkinSeverities[`${profile.id}:${selectedDate}`] || null;
  const dayAttacks = attacks.filter(a => (a.attacked_at || '').slice(0, 10) === selectedDate);

  const handleSelect = async (hadSymptoms) => {
    setSubmitting(true);
    try {
      await saveCheckin({
        profile_id: profile.id,
        checkin_date: selectedDate,
        had_symptoms: hadSymptoms
      });
      if (!hadSymptoms) {
        const nextSev = setCheckinSeverityStorage(profile.id, selectedDate, null);
        setCheckinSeverities({ ...nextSev });
      }
      // Refresh streak immediately after check-in is saved
      try {
        const freshStreak = await api.getStreak(profile.id);
        setLocalStreak(freshStreak);
      } catch {}
      onSaved();
    } catch (err) {
      alert(t('checkin.saveError', { message: err.message }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckinSeverityChange = (sev) => {
    const next = setCheckinSeverityStorage(profile.id, selectedDate, sev);
    setCheckinSeverities({ ...next });
  };

  const handleAttackUpdate = async (att, updates) => {
    setSavingAttackId(att.id);
    try {
      await saveFollowUp(att.id, {
        severity: updates.severity !== undefined ? updates.severity : att.severity,
        inhaler_used: updates.inhaler_used !== undefined ? updates.inhaler_used : att.inhaler_used
      });
      onSaved();
    } catch (err) {
      alert(t('followup.saveError', { message: err.message }));
    } finally {
      setSavingAttackId(null);
    }
  };

  const formatSeverity = (sev) => {
    if (!sev) return t('common.notSpecified');
    const key = `home.severity.${sev}`;
    return t(key) !== key ? t(key) : sev;
  };

  // Generate 7-day strip data using local calendar dates
  const attackDateSet = new Set(attacks.map(a => (a.attacked_at || '').slice(0, 10)));
  const stripDays = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dStr = toLocalDateString(d);
    const record = checkins.find(c => c.checkin_date === dStr);
    let status = 'unanswered';
    if (record) {
      status = record.had_symptoms === 1 ? 'symptoms' : 'symptom-free';
    }
    stripDays.push({
      dayNum: d.getDate(),
      dateStr: dStr,
      status,
      hasAttack: attackDateSet.has(dStr)
    });
  }

  // Format active date label with localized month & Western digits
  const isToday = selectedDate === todayStr;
  const formattedDate = formatDate(selectedDate, { day: 'numeric', month: 'short' });

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4, gap: 8, flexWrap: 'wrap' }}>
        <h1 className="screen-title" style={{ marginBottom: 0 }}>
          {isToday ? t('checkin.titleToday') : t('checkin.titleForDate', { date: formattedDate })}
        </h1>
        {!isToday && (
          <button
            type="button"
            className="tt-pill pill-teal"
            style={{ cursor: 'pointer', border: 'none' }}
            onClick={() => setSelectedDate(todayStr)}
          >
            {t('checkin.jumpToday')}
          </button>
        )}
      </div>

      <p className="body-text" style={{ marginBottom: 16 }}>
        {isToday
          ? t('checkin.subtitleToday')
          : t('checkin.subtitleEdit', { date: formattedDate })}
      </p>

      {/* Two large choice cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 14 }}>
        <ChoiceCard
          selected={isSelectedSymptomFree}
          onClick={() => !submitting && handleSelect(false)}
          className="choice-card"
          style={{ minHeight: 80, alignItems: 'flex-start', padding: '16px 20px', flexDirection: 'row', gap: 14 }}
        >
          <div style={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            backgroundColor: '#E3F3F1',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#178578',
            flexShrink: 0
          }}>
            <Icon name="check" size={22} />
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#102A38' }}>{t('checkin.symptomFree')}</div>
            <div style={{ fontSize: 12, color: '#526773' }}>
              {isToday ? t('checkin.noSymptomsToday') : t('checkin.noSymptomsOnDate', { date: formattedDate })}
            </div>
          </div>
        </ChoiceCard>

        <ChoiceCard
          selected={isSelectedSymptoms}
          onClick={() => !submitting && handleSelect(true)}
          className="choice-card"
          style={{ minHeight: 80, alignItems: 'flex-start', padding: '16px 20px', flexDirection: 'row', gap: 14 }}
        >
          <div style={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            backgroundColor: '#FDEDE8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#E76F51',
            flexShrink: 0
          }}>
            <Icon name="alert" size={22} />
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#102A38' }}>{t('checkin.yesSymptoms')}</div>
            <div style={{ fontSize: 12, color: '#526773' }}>
              {isToday ? t('checkin.logFelt') : t('checkin.hadSymptomsOnDate', { date: formattedDate })}
            </div>
          </div>
        </ChoiceCard>
      </div>

      {/* Editable symptom severity when selected day has symptoms */}
      {isSelectedSymptoms && (
        <Card style={{ marginBottom: 14, padding: '14px 16px' }}>
          <h2 className="card-title" style={{ marginBottom: 6 }}>
            {t('checkin.editCheckinSeverity', { date: formattedDate })}
          </h2>
          <div className="choice-card-grid" style={{ margin: '6px 0 0' }}>
            <ChoiceCard
              selected={selectedCheckinSeverity === 'mild'}
              onClick={() => handleCheckinSeverityChange('mild')}
              title={t('home.severity.mild')}
            />
            <ChoiceCard
              selected={selectedCheckinSeverity === 'moderate'}
              onClick={() => handleCheckinSeverityChange('moderate')}
              title={t('home.severity.moderate')}
            />
            <ChoiceCard
              selected={selectedCheckinSeverity === 'severe'}
              onClick={() => handleCheckinSeverityChange('severe')}
              title={t('home.severity.severe')}
            />
          </div>
        </Card>
      )}

      {/* Logged attacks on selectedDate with inline severity & inhaler editor */}
      {dayAttacks.length > 0 && (
        <Card style={{ marginBottom: 14, padding: '14px 16px', borderLeft: '4px solid #B91C1C' }}>
          <h2 className="card-title" style={{ marginBottom: 8 }}>
            {t('checkin.attacksOnDate', { date: formattedDate })}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {dayAttacks.map((att) => (
              <div key={att.id} style={{ borderTop: '1px solid #F1F5F9', paddingTop: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#102A38' }}>
                    {formatDateTime(att.attacked_at)}
                  </span>
                  <Pill variant="crimson">{formatSeverity(att.severity)}</Pill>
                </div>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#526773', marginBottom: 6 }}>
                  {t('checkin.editSeverity')}
                </div>
                <div className="choice-card-grid" style={{ margin: '0 0 8px' }}>
                  {['mild', 'moderate', 'severe'].map((sev) => (
                    <ChoiceCard
                      key={sev}
                      selected={att.severity === sev}
                      onClick={() => savingAttackId !== att.id && handleAttackUpdate(att, { severity: sev })}
                      title={t(`home.severity.${sev}`)}
                    />
                  ))}
                </div>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#526773', marginBottom: 6 }}>
                  {t('followup.inhalerQuestion')}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <ChoiceCard
                    selected={att.inhaler_used === 1 || att.inhaler_used === true}
                    onClick={() => savingAttackId !== att.id && handleAttackUpdate(att, { inhaler_used: true })}
                    title={t('common.yes')}
                  />
                  <ChoiceCard
                    selected={att.inhaler_used === 0 || att.inhaler_used === false}
                    onClick={() => savingAttackId !== att.id && handleAttackUpdate(att, { inhaler_used: false })}
                    title={t('common.no')}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Feature 3: Symptom-Free Streak Card above 7-day strip */}
      <StreakCard streak={localStreak} />

      {/* 7-day strip (Tap any day to edit) */}
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="card-title" style={{ margin: 0 }}>{t('checkin.last7Days')}</h2>
          <span style={{ fontSize: 11, color: '#526773', fontWeight: 500 }}>{t('checkin.tapToEdit')}</span>
        </div>
        <DayStrip
          days={stripDays}
          selectedDate={selectedDate}
          onSelectDate={(dStr) => setSelectedDate(dStr)}
        />
      </Card>

      {/* Last 3 days history list */}
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <h2 className="card-title" style={{ margin: 0 }}>{t('checkin.recentHistory')}</h2>
          <span style={{ fontSize: 11, color: '#526773', fontWeight: 500 }}>{t('checkin.last3DaysTap')}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {[...stripDays].reverse().slice(0, 3).map((item, idx) => {
            const formattedItem = formatDate(item.dateStr, { day: 'numeric', month: 'short' });
            const label = `${formattedItem}${item.dateStr === todayStr ? ` (${t('common.today')})` : ''}`;
            const isRowSelected = item.dateStr === selectedDate;
            const rowSev = checkinSeverities[`${profile.id}:${item.dateStr}`];

            return (
              <div
                key={idx}
                onClick={() => setSelectedDate(item.dateStr)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  borderRadius: 10,
                  cursor: 'pointer',
                  backgroundColor: isRowSelected ? '#E3F3F1' : 'transparent',
                  border: isRowSelected ? '1px solid #178578' : '1px solid transparent',
                  transition: 'background 0.15s ease',
                  gap: 6,
                  flexWrap: 'wrap'
                }}
              >
                <span style={{ fontWeight: isRowSelected ? 700 : 600, fontSize: 13, color: '#102A38' }}>
                  {label}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  {item.hasAttack && (
                    <Pill variant="crimson">{t('checkin.attackLoggedPill')}</Pill>
                  )}
                  {item.status === 'symptom-free' ? (
                    <Pill variant="teal">{t('checkin.pillSymptomFree')}</Pill>
                  ) : item.status === 'symptoms' ? (
                    <Pill variant="coral">
                      {t('checkin.pillSymptoms')}{rowSev ? ` • ${formatSeverity(rowSev)}` : ''}
                    </Pill>
                  ) : (
                    <Pill variant="grey">{t('checkin.pillUnanswered')}</Pill>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

// ============================================================================
// 07 & 08 Patterns (Ok / Not Enough Data)
// ============================================================================
export function Screen07Patterns({ profile, attacks = [] }) {
  const { t, translateVerdict, translateFactor } = useT();
  const [patterns, setPatterns] = useState(null);
  const [demoPatterns, setDemoPatterns] = useState(null);
  const [showingDemo, setShowingDemo] = useState(false);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError('');
    setShowingDemo(false);
    api.getPatterns(profile.id)
      .then((data) => {
        if (mounted) {
          setPatterns(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(err.message || t('patterns.loadError'));
          setLoading(false);
        }
      });
    return () => { mounted = false; };
  }, [profile.id]);

  const handleOpenDemo = async () => {
    if (demoPatterns) {
      setShowingDemo(true);
      return;
    }
    setLoadingDemo(true);
    setError('');
    try {
      const data = await api.getDemoPatterns();
      setDemoPatterns(data);
      setShowingDemo(true);
    } catch (err) {
      setError(err.message || t('patterns.loadError'));
    } finally {
      setLoadingDemo(false);
    }
  };

  if (loading || loadingDemo) {
    return (
      <div>
        <h1 className="screen-title">{t('patterns.title')}</h1>
        <Card style={{ padding: '36px 20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <div style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            border: '3px solid #E2E8F0',
            borderTopColor: '#178578',
            animation: 'spin 0.8s linear infinite'
          }} />
          <div>
            <div style={{ fontWeight: 600, fontSize: 15, color: '#102A38', marginBottom: 4 }}>
              {t('patterns.loadingTitle')}
            </div>
            <p className="body-text" style={{ fontSize: 13, color: '#526773' }}>
              {t('patterns.loadingSubtitle')}
            </p>
          </div>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <Card style={{ borderLeft: '4px solid #B91C1C' }}>
        <h2 className="card-title">{t('patterns.unavailableTitle')}</h2>
        <p className="body-text">{error}</p>
        {showingDemo && (
          <Button variant="outline" style={{ marginTop: 10 }} onClick={() => { setShowingDemo(false); setError(''); }}>
            {t('patterns.demoBackBtn')}
          </Button>
        )}
      </Card>
    );
  }

  const activePatterns = showingDemo ? demoPatterns : patterns;

  // Screen 08: Not enough data
  if (!showingDemo && (!activePatterns || activePatterns.status === 'not_enough_data')) {
    const nAttacks = activePatterns?.n_attack_days || 0;
    const nCheckins = activePatterns?.n_checkin_days || 0;
    const totalSyncedAttacks = attacks.filter(a => !a.queued).length;

    return (
      <div>
        <h1 className="screen-title">{t('patterns.title')}</h1>

        <Card style={{ padding: '24px 20px', textAlign: 'center' }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#102A38', marginBottom: 6 }}>
            {t('patterns.almostThere')}
          </h2>
          <p className="body-text" style={{ marginBottom: 24 }}>
            {t('patterns.waitingDesc')}
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 40, marginBottom: totalSyncedAttacks > nAttacks ? 16 : 20 }}>
            <RingProgress value={nAttacks} max={10} label={t('patterns.attacksLabel')} color="#B91C1C" />
            <RingProgress value={nCheckins} max={30} label={t('patterns.checkinDaysLabel')} color="#178578" />
          </div>

          {totalSyncedAttacks > nAttacks && (
            <div style={{
              fontSize: 12,
              color: '#526773',
              backgroundColor: '#F2F6F8',
              borderRadius: 10,
              padding: '8px 12px',
              lineHeight: 1.45
            }}>
              {t('patterns.distinctDaysNote', { total: totalSyncedAttacks, days: nAttacks })}
            </div>
          )}
        </Card>

        {/* Disclaimer card */}
        <Card style={{ backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <span style={{ color: '#B45309', marginTop: 2 }}><Icon name="alert" size={18} /></span>
            <div style={{ fontSize: 12, color: '#B45309', lineHeight: 1.45 }}>
              {t('patterns.waitingDisclaimer')}
            </div>
          </div>
        </Card>

        {/* Optional demo pattern analysis preview */}
        <Card style={{ padding: '16px 18px', borderLeft: '4px solid #178578' }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#102A38', marginBottom: 4 }}>
            {t('patterns.demoPreviewTitle')}
          </div>
          <p className="body-text" style={{ fontSize: 12, marginBottom: 12 }}>
            {t('patterns.demoPreviewDesc')}
          </p>
          <Button variant="outline" fullWidth icon="patterns" onClick={handleOpenDemo}>
            {t('patterns.demoPreviewBtn')}
          </Button>
        </Card>
      </div>
    );
  }

  // Screen 07: Enough data (or active demo preview)
  const { n_attack_days = 0, n_checkin_days = 0, factors = [], simple_check = {} } = activePatterns || {};

  return (
    <div>
      <h1 className="screen-title">{t('patterns.title')}</h1>

      {showingDemo && (
        <Card style={{ backgroundColor: '#FFFBEB', borderColor: '#FDE68A', borderLeft: '4px solid #F59E0B', padding: '14px 16px', marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 180 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#92400E', marginBottom: 2 }}>
                {t('patterns.demoBannerTitle')}
              </div>
              <div style={{ fontSize: 12, color: '#B45309', lineHeight: 1.4 }}>
                {t('patterns.demoBannerDesc')}
              </div>
            </div>
            <Button
              variant="outline"
              style={{ padding: '6px 12px', fontSize: 12 }}
              onClick={() => setShowingDemo(false)}
            >
              {t('patterns.demoBackBtn')}
            </Button>
          </div>
        </Card>
      )}

      {/* Summary Banner */}
      <Card style={{ backgroundColor: '#E3F3F1', borderColor: '#CCECE7', padding: '14px 16px', marginBottom: 14 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <span style={{ color: '#178578', marginTop: 2 }}><Icon name="patterns" size={20} /></span>
          <div style={{ fontSize: 13, fontWeight: 500, color: '#102A38', lineHeight: 1.45 }}>
            {t('patterns.confidenceNote', { attacks: n_attack_days, checkins: n_checkin_days })}
            {n_attack_days < 20 ? ` ${t('patterns.smallSampleNote')}` : ''}
          </div>
        </div>
      </Card>

      {/* Factor cards */}
      {factors.map((f) => {
        let pillVariant = 'grey';
        if (f.verdict === 'possible higher risk') pillVariant = 'crimson';
        else if (f.verdict === 'possible lower risk') pillVariant = 'teal';

        const isSmallSampleOrHighOr = (f.odds_ratio && f.odds_ratio > 5) || (n_attack_days && n_attack_days < 20);

        let factorIcon = 'pm25';
        if (f.factor === 'humidity') factorIcon = 'humidity';
        else if (f.factor === 'temperature') factorIcon = 'temperature';
        else if (f.factor === 'rainfall') factorIcon = 'rainfall';

        return (
          <Card key={f.factor} style={{ padding: '16px 18px', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6, gap: 8, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ color: '#178578' }}>
                  <Icon name={factorIcon} size={18} />
                </span>
                <span style={{ fontSize: 15, fontWeight: 700, color: '#102A38' }}>
                  {translateFactor(f.factor, f.label)}
                </span>
              </div>
              <Pill variant={pillVariant}>{translateVerdict(f.verdict)}</Pill>
            </div>

            <div style={{ fontSize: 13, fontWeight: 600, color: '#102A38' }}>
              {t('patterns.oddsRatio', { value: f.odds_ratio })}
            </div>
            <div style={{ fontSize: 11, color: '#526773', marginBottom: 6 }}>
              {t('patterns.range', { low: f.range_low, high: f.range_high })}
            </div>

            <RangeBar
              oddsRatio={f.odds_ratio}
              rangeLow={f.range_low}
              rangeHigh={f.range_high}
              verdict={f.verdict}
            />

            {isSmallSampleOrHighOr && (
              <div style={{
                marginTop: 10,
                padding: '8px 10px',
                backgroundColor: '#FFFBEB',
                borderRadius: 8,
                border: '1px solid #FDE68A',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 11,
                color: '#B45309',
                lineHeight: 1.4
              }}>
                <Icon name="alert" size={14} color="#B45309" />
                <span>
                  {f.odds_ratio > 5
                    ? t('patterns.cautionHighOr', { value: f.odds_ratio })
                    : t('patterns.cautionSmallSample', { count: n_attack_days })}
                </span>
              </div>
            )}
          </Card>
        );
      })}

      {/* Simple check card */}
      {simple_check && simple_check.pm25_lag1 && (
        <Card style={{ padding: '16px 18px', marginBottom: 14 }}>
          <h2 className="card-title" style={{ marginBottom: 4 }}>{t('patterns.simpleCheckTitle')}</h2>
          <p style={{ fontSize: 12, color: '#526773', marginBottom: 12 }}>
            {t('patterns.simpleCheckSub')}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, fontWeight: 600, color: '#102A38' }}>
            <span>
              {t('patterns.simpleCheckRates', {
                high: simple_check.pm25_lag1.high_rate,
                low: simple_check.pm25_lag1.low_rate
              })}
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: 140 }}>
              <div style={{ width: `${Math.min(100, simple_check.pm25_lag1.high_rate * 2)}%`, height: 8, backgroundColor: '#B91C1C', borderRadius: 4 }} />
              <div style={{ width: `${Math.min(100, simple_check.pm25_lag1.low_rate * 2)}%`, height: 8, backgroundColor: '#178578', borderRadius: 4 }} />
            </div>
          </div>
        </Card>
      )}

      {/* Disclaimer card */}
      <Card style={{ backgroundColor: '#FFFBEB', borderColor: '#FDE68A', padding: '14px 16px' }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <span style={{ color: '#B45309', marginTop: 2 }}><Icon name="alert" size={18} /></span>
          <div style={{ fontSize: 12, color: '#B45309', lineHeight: 1.45 }}>
            {t('patterns.disclaimer')}
          </div>
        </div>
      </Card>
    </div>
  );
}

// ============================================================================
// 09 Doctor Summary
// ============================================================================
export function Screen09DoctorSummary({ profile, attacks = [], isOnline = true, onEditAttack }) {
  const { t, formatDateTime } = useT();
  const [downloading, setDownloading] = useState(false);
  const [downloadingDemo, setDownloadingDemo] = useState(false);
  const [exportingKind, setExportingKind] = useState(null);
  const [patternsReady, setPatternsReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    api.getPatterns(profile.id)
      .then(res => {
        if (mounted && res && res.status === 'ok') {
          setPatternsReady(true);
        } else if (mounted) {
          setPatternsReady(false);
        }
      })
      .catch(() => {
        if (mounted) setPatternsReady(false);
      });
    return () => { mounted = false; };
  }, [profile.id]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await api.downloadReport(profile.id);
    } catch (err) {
      alert(t('doctor.pdfError', { message: err.message }));
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadDemo = async () => {
    setDownloadingDemo(true);
    try {
      await api.downloadDemoReport();
    } catch (err) {
      alert(t('doctor.pdfError', { message: err.message }));
    } finally {
      setDownloadingDemo(false);
    }
  };

  const handleExportCsv = async (kind) => {
    setExportingKind(kind);
    try {
      await api.downloadCsv(profile.id, kind);
    } catch (err) {
      alert(t('doctor.exportError', { message: err.message }));
    } finally {
      setExportingKind(null);
    }
  };

  const formatSeverity = (sev) => {
    if (!sev) return t('common.notSpecified');
    const key = `home.severity.${sev}`;
    return t(key) !== key ? t(key) : sev;
  };

  return (
    <div>
      <h1 className="screen-title">{t('doctor.title')}</h1>

      {/* Preview Card */}
      <Card style={{ display: 'flex', gap: 16, alignItems: 'center', padding: '18px 20px', marginBottom: 16 }}>
        <DocThumbnail />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#102A38', marginBottom: 4 }}>
            {t('doctor.attacksLogged', { count: attacks.length })}
          </div>
          {patternsReady ? (
            <Pill variant="teal" style={{ marginBottom: 6 }}>{t('doctor.patternsReady')}</Pill>
          ) : (
            <Pill variant="amber" style={{ marginBottom: 6 }}>{t('doctor.patternsProgress')}</Pill>
          )}
          <div style={{ fontSize: 12, color: '#526773', lineHeight: 1.4, marginTop: 4 }}>
            {t('doctor.summaryDesc')}
          </div>
        </div>
      </Card>

      {/* Most recent attacks list */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <h2 className="card-title" style={{ margin: 0 }}>{t('doctor.mostRecent')}</h2>
          {attacks.length > 0 && onEditAttack && (
            <span style={{ fontSize: 11, color: '#526773', fontWeight: 500 }}>{t('home.tapToEdit')}</span>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {attacks.slice(0, 3).map((att) => (
            <Card
              key={att.id}
              onClick={onEditAttack ? () => onEditAttack(att) : undefined}
              style={{ padding: '12px 16px', margin: 0, cursor: onEditAttack ? 'pointer' : 'default' }}
            >
              <div style={{ fontWeight: 600, fontSize: 13, color: '#102A38' }}>
                {formatDateTime(att.attacked_at)}
              </div>
              <div style={{ fontSize: 12, color: '#526773' }}>
                {t('home.severityLabel', { value: formatSeverity(att.severity) })}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Download PDF + CSV Export actions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Button
          variant="primary"
          fullWidth
          icon="file-text"
          onClick={handleDownload}
          disabled={downloading}
        >
          {downloading ? t('doctor.preparingPdf') : t('doctor.downloadPdf')}
        </Button>

        {!isOnline && (
          <span style={{ fontSize: 12, color: '#B45309', textAlign: 'center' }}>
            {t('doctor.pdfOfflineNote')}
          </span>
        )}

        <Button
          variant="outline"
          fullWidth
          icon="file-text"
          onClick={handleDownloadDemo}
          disabled={downloadingDemo}
        >
          {downloadingDemo ? t('doctor.preparingDemoPdf') : t('doctor.downloadDemoPdf')}
        </Button>

        <div style={{ textAlign: 'center', fontSize: 11, color: '#526773' }}>
          {t('doctor.demoPdfHint')}
        </div>

        <Button
          variant="outline"
          fullWidth
          icon="download"
          onClick={() => handleExportCsv('attacks')}
          disabled={exportingKind !== null}
        >
          {exportingKind === 'attacks' ? t('doctor.exporting') : t('doctor.exportAttacks')}
        </Button>

        <Button
          variant="outline"
          fullWidth
          icon="download"
          onClick={() => handleExportCsv('checkins')}
          disabled={exportingKind !== null}
        >
          {exportingKind === 'checkins' ? t('doctor.exporting') : t('doctor.exportCheckins')}
        </Button>

        <Button
          variant="outline"
          fullWidth
          icon="download"
          onClick={() => handleExportCsv('daily')}
          disabled={exportingKind !== null}
        >
          {exportingKind === 'daily' ? t('doctor.exporting') : t('doctor.exportDaily')}
        </Button>

        <div style={{ textAlign: 'center', fontSize: 12, color: '#526773', marginTop: 2 }}>
          {t('doctor.exportHint')}
        </div>
        <div style={{ textAlign: 'center', fontSize: 10, color: '#526773', lineHeight: 1.4 }}>
          <div>{t('air.attribWeather')}</div>
          <div>{t('air.attribCams')}</div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 10 & 11 Settings & Delete Confirmation
// ============================================================================
export function Screen10Settings({
  profiles = [],
  currentProfile,
  onProfileSelect,
  onProfileUpdated,
  onResetSafety,
  deferredPrompt,
  onProfileCreated,
  onProfileDeleted,
  firebaseUser = null,
  onSignOut,
  onSignInRequested
}) {
  const { t, lang, setLang } = useT();
  const [districtInput, setDistrictInput] = useState(currentProfile?.district || 'Coimbatore');
  const [savingDistrict, setSavingDistrict] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null); // 'data' | 'profile' | null
  const [showAddProfile, setShowAddProfile] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileRole, setNewProfileRole] = useState('self');
  const [newProfileDistrict, setNewProfileDistrict] = useState(currentProfile?.district || 'Coimbatore');
  const [isAddingProfile, setIsAddingProfile] = useState(false);
  const [isInstalled, setIsInstalled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(display-mode: standalone)').matches || Boolean(window.navigator.standalone);
  });

  const unsyncedCount = pendingCount();

  useEffect(() => {
    if (currentProfile?.district) setDistrictInput(currentProfile.district);
  }, [currentProfile]);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
    }
  };

  const handleSaveDistrict = async () => {
    setSavingDistrict(true);
    try {
      const res = await api.updateProfile(currentProfile.id, { district: districtInput.trim() });
      onProfileUpdated(res);
      alert(t('settings.districtSaved'));
    } catch (err) {
      alert(t('settings.districtError', { message: err.message }));
    } finally {
      setSavingDistrict(false);
    }
  };

  const handleCreateProfile = async (e) => {
    e.preventDefault();
    if (!newProfileName.trim()) return;
    setIsAddingProfile(true);
    try {
      const created = await api.createProfile({
        name: newProfileName.trim(),
        role: newProfileRole,
        district: newProfileDistrict.trim() || 'Coimbatore'
      });
      setShowAddProfile(false);
      setNewProfileName('');
      onProfileCreated?.(created);
    } catch (err) {
      alert(t('settings.addProfileError', { message: err.message }));
    } finally {
      setIsAddingProfile(false);
    }
  };

  const handleDeleteData = async () => {
    try {
      await api.deleteProfileData(currentProfile.id);
      setConfirmDelete(null);
      alert(t('settings.dataDeleted'));
      window.location.reload();
    } catch (err) {
      alert(t('settings.deleteError', { message: err.message }));
    }
  };

  const handleDeleteProfile = async () => {
    try {
      await api.deleteProfile(currentProfile.id);
      setConfirmDelete(null);
      alert(t('settings.profileDeleted'));
      onProfileDeleted?.();
    } catch (err) {
      alert(t('settings.deleteError', { message: err.message }));
    }
  };

  const formatRole = (role) => {
    if (role === 'caregiver') return t('settings.role.caregiver');
    return t('settings.role.self');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h1 className="screen-title" style={{ marginBottom: 4 }}>{t('settings.title')}</h1>

      {/* Account Card (Google OAuth 2.0 via Firebase / Demo Mode) */}
      <Card style={{ margin: 0, padding: '14px 16px' }}>
        <h2 className="card-title">{t('settings.accountTitle')}</h2>
        {firebaseUser ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {firebaseUser.photoURL ? (
                <img
                  src={firebaseUser.photoURL}
                  alt={firebaseUser.displayName || 'User'}
                  style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover' }}
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  backgroundColor: '#E3F3F1',
                  color: '#178578',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Icon name="user" size={18} />
                </div>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#102A38', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {firebaseUser.displayName || firebaseUser.email}
                </div>
                {firebaseUser.email && (
                  <div style={{ fontSize: 11, color: '#526773', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {firebaseUser.email}
                  </div>
                )}
              </div>
              <Pill variant="teal">{t('settings.signedInGoogle')}</Pill>
            </div>
            <Button variant="outline" fullWidth onClick={onSignOut} style={{ minHeight: 40 }}>
              {t('settings.signOut')}
            </Button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
              <Pill variant="grey">{t('settings.guestBadge')}</Pill>
            </div>
            <p className="body-text" style={{ fontSize: 12 }}>
              {t('settings.guestHint')}
            </p>
            <Button
              variant="outline"
              fullWidth
              onClick={onSignInRequested}
              style={{ minHeight: 42 }}
            >
              {t('auth.googleBtn')}
            </Button>
          </div>
        )}
      </Card>

      {/* Feature 9: Language Toggle ("English | தமிழ்") */}
      <Card style={{ margin: 0, padding: '14px 16px' }}>
        <h2 className="card-title">{t('settings.languageLabel')}</h2>
        <div className="lang-toggle" role="group" aria-label={t('settings.languageLabel')}>
          <button
            type="button"
            className={`lang-toggle-btn ${lang === 'en' ? 'active' : ''}`}
            onClick={() => setLang('en')}
          >
            {t('settings.langEn')}
          </button>
          <button
            type="button"
            className={`lang-toggle-btn ${lang === 'ta' ? 'active' : ''}`}
            onClick={() => setLang('ta')}
          >
            {t('settings.langTa')}
          </button>
        </div>
      </Card>

      {/* Profile Section */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#526773' }}>
            {t('settings.profiles')}
          </label>
          <button
            type="button"
            className="tt-btn btn-ghost"
            style={{ minHeight: 32, minWidth: 32, padding: '4px 8px', fontSize: 12, color: '#178578', fontWeight: 600, gap: 4 }}
            onClick={() => setShowAddProfile(true)}
          >
            <Icon name="plus" size={14} color="#178578" />
            <span>{t('settings.addProfile')}</span>
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {profiles.map((p) => {
            const isSelected = p.id === currentProfile.id;
            return (
              <Card
                key={p.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  margin: 0,
                  cursor: 'pointer',
                  borderColor: isSelected ? '#178578' : 'rgba(226, 232, 240, 0.75)',
                  backgroundColor: isSelected ? '#E3F3F1' : '#FFFFFF'
                }}
                onClick={() => onProfileSelect(p.id)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    backgroundColor: isSelected ? '#FFFFFF' : '#F1F5F9',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: isSelected ? '#178578' : '#526773'
                  }}>
                    <Icon name="user" size={16} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13, color: '#102A38' }}>
                      {p.name} ({formatRole(p.role)})
                    </div>
                    <div style={{ fontSize: 11, color: '#526773' }}>
                      {p.district || t('settings.noDistrict')}
                    </div>
                  </div>
                </div>
                <div style={{
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  border: isSelected ? '5px solid #178578' : '2px solid #CBD5E1',
                  backgroundColor: '#FFFFFF'
                }} />
              </Card>
            );
          })}
        </div>
      </div>

      {/* App Installation Card */}
      <Card style={{ margin: 0, padding: '14px 16px' }}>
        <h2 className="card-title">{t('settings.installTitle')}</h2>
        {isInstalled ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#178578', fontSize: 13, fontWeight: 500 }}>
            <Icon name="check-circle" size={18} color="#178578" />
            <span>{t('settings.installedStandalone')}</span>
          </div>
        ) : deferredPrompt ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <p className="body-text">
              {t('settings.installDesc')}
            </p>
            <Button variant="primary" fullWidth icon="download" onClick={handleInstallClick} style={{ minHeight: 44 }}>
              {t('settings.installBtn')}
            </Button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <p className="body-text">
              {t('settings.installPhoneTitle')}
            </p>
            <div style={{
              backgroundColor: '#F8FAFC',
              borderRadius: 10,
              padding: '10px 12px',
              border: '1px solid #E2E8F0',
              fontSize: 12,
              color: '#102A38',
              lineHeight: 1.4
            }}>
              {t('settings.installIosStep')}
            </div>
          </div>
        )}
      </Card>

      {/* District edit */}
      <Card style={{ margin: 0, padding: '14px 16px' }}>
        <h2 className="card-title">{t('settings.location')}</h2>
        <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
          <input
            type="text"
            value={districtInput}
            onChange={(e) => setDistrictInput(e.target.value)}
            placeholder={t('settings.locationPlaceholder')}
            style={{
              flex: 1,
              minWidth: 0,
              padding: '10px 12px',
              border: '1px solid #CBD5E1',
              borderRadius: 10,
              fontSize: 16,
              fontFamily: 'inherit'
            }}
          />
          <Button variant="primary" onClick={handleSaveDistrict} disabled={savingDistrict} style={{ minHeight: 40, padding: '8px 16px' }}>
            {t('common.save')}
          </Button>
        </div>
      </Card>

      {/* Saved on this phone */}
      <Card style={{ margin: 0, padding: '14px 16px' }}>
        <h2 className="card-title">{t('settings.savedOnPhone')}</h2>
        <p className="body-text" style={{ marginBottom: 10, fontSize: 13 }}>
          {t('settings.itemsWaiting', { count: unsyncedCount })}
        </p>
        <Button variant="outline" fullWidth icon="cloud" onClick={flushQueue} style={{ minHeight: 42 }}>
          {t('settings.uploadNow')}
        </Button>
      </Card>

      {/* Your data actions */}
      <Card style={{ margin: 0, padding: '14px 16px' }}>
        <h2 className="card-title" style={{ marginBottom: 10 }}>{t('settings.yourData')}</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Button
            variant="danger-soft"
            fullWidth
            icon="alert"
            onClick={() => setConfirmDelete('data')}
            style={{ minHeight: 42 }}
          >
            {t('settings.deleteDataBtn')}
          </Button>
          <Button
            variant="danger-soft"
            fullWidth
            icon="alert"
            onClick={() => setConfirmDelete('profile')}
            style={{ minHeight: 42 }}
          >
            {t('settings.deleteProfileBtn')}
          </Button>
        </div>
      </Card>

      {/* Safety notice link */}
      <div style={{ textAlign: 'center', marginTop: 4, marginBottom: 16 }}>
        <button
          onClick={onResetSafety}
          style={{
            background: 'none',
            border: 'none',
            color: '#526773',
            fontSize: 12,
            textDecoration: 'underline',
            cursor: 'pointer'
          }}
        >
          {t('settings.viewSafetyAgain')}
        </button>
      </div>

      {/* Modal: Add Profile */}
      {showAddProfile && (
        <div className="modal-backdrop" onClick={() => setShowAddProfile(false)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'left' }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#102A38', marginBottom: 14 }}>
              {t('settings.modalAddTitle')}
            </h2>
            <form onSubmit={handleCreateProfile} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#526773', display: 'block', marginBottom: 4 }}>
                  {t('settings.nameLabel')}
                </label>
                <input
                  type="text"
                  required
                  value={newProfileName}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  placeholder={t('settings.namePlaceholder')}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 16 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#526773', display: 'block', marginBottom: 4 }}>
                  {t('settings.roleLabel')}
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <ChoiceCard
                    selected={newProfileRole === 'self'}
                    onClick={() => setNewProfileRole('self')}
                    title={t('settings.role.self')}
                  />
                  <ChoiceCard
                    selected={newProfileRole === 'caregiver'}
                    onClick={() => setNewProfileRole('caregiver')}
                    title={t('settings.role.caregiver')}
                  />
                </div>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#526773', display: 'block', marginBottom: 4 }}>
                  {t('settings.districtLabel')}
                </label>
                <input
                  type="text"
                  value={newProfileDistrict}
                  onChange={(e) => setNewProfileDistrict(e.target.value)}
                  placeholder={t('settings.locationPlaceholder')}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 16 }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10 }}>
                <Button variant="outline" onClick={() => setShowAddProfile(false)}>
                  {t('common.cancel')}
                </Button>
                <Button variant="primary" type="submit" disabled={isAddingProfile || !newProfileName.trim()}>
                  {isAddingProfile ? t('common.adding') : t('common.add')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Screen 11: Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmDelete === 'data'}
        title={t('settings.confirmDeleteDataTitle')}
        description={t('settings.confirmDeleteDataDesc')}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleDeleteData}
        confirmText={t('common.delete')}
      />
      <ConfirmDialog
        isOpen={confirmDelete === 'profile'}
        title={t('settings.confirmDeleteProfileTitle')}
        description={t('settings.confirmDeleteProfileDesc')}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleDeleteProfile}
        confirmText={t('common.delete')}
      />
    </div>
  );
}

// ============================================================================
// 12 Design System Showcase (Route /design)
// ============================================================================
export function Screen12DesignSystem() {
  const { t, translateVerdict } = useT();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 className="screen-title" style={{ marginBottom: 4 }}>{t('design.title')}</h1>
        <p className="body-text">{t('design.subtitle')}</p>
      </div>

      {/* Color Tokens */}
      <div>
        <h2 className="card-title">{t('design.colourTokens')}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          {[
            { label: 'Ink #102A38', hex: '#102A38', text: '#FFFFFF' },
            { label: 'Teal #178578', hex: '#178578', text: '#FFFFFF' },
            { label: 'Crimson #B91C1C', hex: '#B91C1C', text: '#FFFFFF' },
            { label: 'Amber #B45309', hex: '#B45309', text: '#FFFFFF' },
            { label: 'Slate #526773', hex: '#526773', text: '#FFFFFF' },
            { label: 'Coral #E76F51', hex: '#E76F51', text: '#FFFFFF' }
          ].map((c) => (
            <div key={c.hex} style={{
              backgroundColor: c.hex,
              borderRadius: 12,
              padding: '16px 8px 10px',
              color: c.text,
              fontSize: 11,
              fontWeight: 600,
              textAlign: 'center'
            }}>
              {c.label}
            </div>
          ))}
        </div>
      </div>

      {/* Typography scale */}
      <Card>
        <h2 className="card-title">{t('design.typeScale')}</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
          <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.02em' }}>{t('design.typeScreen')}</div>
          <div style={{ fontSize: 16, fontWeight: 600 }}>{t('design.typeCard')}</div>
          <div style={{ fontSize: 14, color: '#526773' }}>{t('design.typeBody')}</div>
          <div style={{ fontSize: 11, fontWeight: 500, color: '#526773' }}>{t('design.typeCaption')}</div>
        </div>
      </Card>

      {/* Components preview */}
      <Card>
        <h2 className="card-title" style={{ marginBottom: 12 }}>{t('design.components')}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
          <Button variant="primary">{t('design.primary')}</Button>
          <Button variant="outline">{t('design.outline')}</Button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
          <ChoiceCard selected={true} title={t('design.selected')} />
          <ChoiceCard selected={false} title={t('design.default')} />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
          <Pill variant="crimson">{translateVerdict('possible higher risk')}</Pill>
          <Pill variant="amber">{t('home.loggedLater')}</Pill>
          <Pill variant="grey">{translateVerdict('no clear pattern')}</Pill>
          <Pill variant="teal">{t('checkin.symptomFree')}</Pill>
        </div>

        <div style={{ fontSize: 12, color: '#526773', marginBottom: 6 }}>{t('design.iconsNote')}</div>
        <div style={{ display: 'flex', gap: 14, color: '#178578', marginBottom: 10 }}>
          <Icon name="pulse" size={20} />
          <Icon name="checkin" size={20} />
          <Icon name="patterns" size={20} />
          <Icon name="doctor" size={20} />
          <Icon name="settings" size={20} />
          <Icon name="shield" size={20} />
          <Icon name="humidity" size={20} />
        </div>

        <div style={{ fontSize: 12, fontWeight: 600, color: '#102A38' }}>
          {t('design.touchTargets')}
        </div>
      </Card>
    </div>
  );
}
