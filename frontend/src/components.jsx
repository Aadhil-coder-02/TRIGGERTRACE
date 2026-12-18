import React from 'react';
import {
  Activity,
  CalendarCheck,
  BarChart2,
  FileText,
  Sliders,
  AlertTriangle,
  Clock,
  CheckCircle2,
  ShieldAlert,
  ChevronLeft,
  UploadCloud,
  User,
  Droplets,
  Wind,
  Check,
  X,
  Thermometer,
  CloudRain,
  Plus,
  Download,
  Flame
} from 'lucide-react';
import { useT } from './i18n';

// Central Icon mapping
export function Icon({ name, size = 20, strokeWidth = 2, className = '', color }) {
  const iconProps = { size, strokeWidth, className, color };
  switch (name) {
    case 'activity':
    case 'pulse':
      return <Activity {...iconProps} />;
    case 'calendar-check':
    case 'checkin':
      return <CalendarCheck {...iconProps} />;
    case 'bar-chart-2':
    case 'patterns':
      return <BarChart2 {...iconProps} />;
    case 'file-text':
    case 'doctor':
      return <FileText {...iconProps} />;
    case 'sliders':
    case 'settings':
      return <Sliders {...iconProps} />;
    case 'alert':
    case 'alert-triangle':
      return <AlertTriangle {...iconProps} />;
    case 'clock':
      return <Clock {...iconProps} />;
    case 'check-circle':
      return <CheckCircle2 {...iconProps} />;
    case 'shield':
      return <ShieldAlert {...iconProps} />;
    case 'back':
    case 'chevron-left':
      return <ChevronLeft {...iconProps} />;
    case 'upload':
    case 'cloud':
      return <UploadCloud {...iconProps} />;
    case 'user':
      return <User {...iconProps} />;
    case 'droplets':
    case 'humidity':
      return <Droplets {...iconProps} />;
    case 'wind':
    case 'pm25':
    case 'pm25_lag1':
      return <Wind {...iconProps} />;
    case 'thermometer':
    case 'temperature':
      return <Thermometer {...iconProps} />;
    case 'cloud-rain':
    case 'rainfall':
    case 'rain':
      return <CloudRain {...iconProps} />;
    case 'plus':
      return <Plus {...iconProps} />;
    case 'download':
      return <Download {...iconProps} />;
    case 'flame':
      return <Flame {...iconProps} />;
    case 'check':
      return <Check {...iconProps} />;
    case 'x':
      return <X {...iconProps} />;
    default:
      return <Activity {...iconProps} />;
  }
}

// Button component
export function Button({
  children,
  variant = 'primary', // primary | ink | outline | danger | danger-soft | ghost
  icon,
  iconRight,
  fullWidth = false,
  className = '',
  disabled = false,
  onClick,
  type = 'button',
  ariaLabel
}) {
  const variantClass = `btn-${variant}`;
  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <button
      type={type}
      className={`tt-btn ${variantClass} ${widthClass} ${className}`}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel || (typeof children === 'string' ? children : undefined)}
    >
      {icon && <Icon name={icon} size={18} />}
      {children}
      {iconRight && <Icon name={iconRight} size={18} />}
    </button>
  );
}

// Card container
export function Card({ children, className = '', style = {}, onClick }) {
  return (
    <div
      className={`tt-card ${className}`}
      style={style}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {children}
    </div>
  );
}

// Pill component
export function Pill({ children, variant = 'neutral', className = '' }) {
  // teal | crimson | amber | coral | grey | neutral
  return (
    <span className={`tt-pill pill-${variant} ${className}`}>
      {children}
    </span>
  );
}

// Choice card for options (Severity, Check-in, etc.)
export function ChoiceCard({
  selected = false,
  onClick,
  title,
  subtitle,
  icon,
  children,
  className = ''
}) {
  return (
    <div
      className={`choice-card ${selected ? 'selected' : ''} ${className}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onClick?.(); }}
    >
      {icon && <div className="choice-icon">{icon}</div>}
      {title && <span className="choice-title">{title}</span>}
      {subtitle && <span className="choice-sub" style={{ fontSize: 11, color: '#526773' }}>{subtitle}</span>}
      {children}
    </div>
  );
}

// Circular progress ring (for 08 Patterns waiting)
export function RingProgress({ value, max, label, color = '#178578', size = 80, strokeWidth = 8 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = Math.min(1, Math.max(0, value / max));
  const strokeDashoffset = circumference - (ratio * circumference);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="#E2E8F0"
            strokeWidth={strokeWidth}
          />
          {/* Progress arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.3s ease' }}
          />
        </svg>
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 14,
          fontWeight: 700,
          color: '#102A38'
        }}>
          {value}/{max}
        </div>
      </div>
      <span style={{ fontSize: 12, fontWeight: 500, color: '#526773' }}>{label}</span>
    </div>
  );
}

// Range Bar (0 to 4 scale, interval segment, point marker at odds_ratio, 1.0 vertical tick)
export function RangeBar({ oddsRatio, rangeLow, rangeHigh, verdict }) {
  // Scale mapping: 0 to 4.0 mapped to 0% to 100%
  const clamp = (val) => Math.max(0, Math.min(4.0, val));
  const toPercent = (val) => `${(clamp(val) / 4.0) * 100}%`;

  const leftPercent = (clamp(rangeLow) / 4.0) * 100;
  const rightPercent = (clamp(rangeHigh) / 4.0) * 100;
  const widthPercent = Math.max(2, rightPercent - leftPercent);

  // Interval color based on verdict
  let intervalColor = '#94A3B8'; // grey
  if (verdict === 'possible higher risk') {
    intervalColor = '#B91C1C'; // crimson
  } else if (verdict === 'possible lower risk') {
    intervalColor = '#178578'; // teal
  }

  return (
    <div className="range-bar-wrapper">
      <div className="range-bar-track">
        {/* Baseline 1.0 vertical line */}
        <div className="range-bar-tick-1" title="Baseline (1.0)" />

        {/* Interval bar */}
        <div
          className="range-bar-interval"
          style={{
            left: `${leftPercent}%`,
            width: `${widthPercent}%`,
            backgroundColor: intervalColor
          }}
        />

        {/* Point estimate marker */}
        <div
          className="range-bar-point"
          style={{ left: toPercent(oddsRatio) }}
          title={`Odds Ratio: ${oddsRatio}`}
        />
      </div>
    </div>
  );
}

// 7-day strip (Screen 05 Check-in)
// days: array of 7 items [{ dayNum, dateStr, status: 'symptom-free' | 'symptoms' | 'unanswered' }]
export function DayStrip({ days = [], selectedDate, onSelectDate }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '14px 0' }}>
      {days.map((d, idx) => {
        const isSelected = selectedDate === d.dateStr;
        let style = {
          width: 32,
          height: 32,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 11,
          fontWeight: 600,
          cursor: onSelectDate ? 'pointer' : 'default',
          transition: 'all 0.15s ease'
        };

        if (d.status === 'symptom-free') {
          // filled teal dot
          style.backgroundColor = '#178578';
          style.color = '#FFFFFF';
        } else if (d.status === 'symptoms') {
          // filled coral dot
          style.backgroundColor = '#E76F51';
          style.color = '#FFFFFF';
        } else {
          // unanswered: solid soft muted filled dot
          style.backgroundColor = '#E2E8F0';
          style.color = '#64748B';
        }

        if (isSelected) {
          style.boxShadow = '0 0 0 3px #178578';
          style.transform = 'scale(1.1)';
        }

        return (
          <div
            key={idx}
            onClick={() => onSelectDate?.(d.dateStr)}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, cursor: onSelectDate ? 'pointer' : 'default' }}
          >
            <span style={{ fontSize: 11, color: isSelected ? '#178578' : '#526773', fontWeight: isSelected ? 700 : 500 }}>
              {d.dayNum}
            </span>
            <div style={{ ...style, position: 'relative' }}>
              {d.status === 'symptom-free' && <Icon name="check" size={13} color="#FFF" />}
              {d.status === 'symptoms' && <Icon name="alert" size={13} color="#FFF" />}
              {d.hasAttack && (
                <span
                  style={{
                    position: 'absolute',
                    top: -2,
                    right: -2,
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    backgroundColor: '#B91C1C',
                    border: '2px solid #FFFFFF'
                  }}
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// PDF Document Thumbnail Preview
export function DocThumbnail() {
  return (
    <div style={{
      width: 76,
      height: 96,
      backgroundColor: '#FFFFFF',
      borderRadius: 8,
      border: '1px solid #E2E8F0',
      boxShadow: '0 4px 10px rgba(16,42,56,0.08)',
      padding: '8px 6px',
      display: 'flex',
      flexDirection: 'column',
      gap: 5
    }}>
      {/* Top teal header band */}
      <div style={{ width: '100%', height: 14, backgroundColor: '#178578', borderRadius: 3 }} />
      {/* Mock paragraph lines */}
      <div style={{ width: '85%', height: 4, backgroundColor: '#CBD5E1', borderRadius: 2 }} />
      <div style={{ width: '95%', height: 4, backgroundColor: '#E2E8F0', borderRadius: 2 }} />
      <div style={{ width: '90%', height: 4, backgroundColor: '#CBD5E1', borderRadius: 2 }} />
      <div style={{ width: '70%', height: 4, backgroundColor: '#E2E8F0', borderRadius: 2 }} />
      <div style={{ width: '80%', height: 4, backgroundColor: '#CBD5E1', borderRadius: 2 }} />
    </div>
  );
}

// Confirm Dialog (Screen 11)
export function ConfirmDialog({
  isOpen,
  title,
  description,
  onCancel,
  onConfirm,
  confirmText,
  cancelText
}) {
  const { t } = useT();
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div style={{
          width: 52,
          height: 52,
          borderRadius: '50%',
          backgroundColor: '#FEF2F2',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 16px',
          color: '#B91C1C'
        }}>
          <AlertTriangle size={28} />
        </div>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#102A38', marginBottom: 8 }}>
          {title}
        </h2>
        <p style={{ fontSize: 13, color: '#526773', marginBottom: 24, lineHeight: 1.45 }}>
          {description}
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Button variant="outline" onClick={onCancel}>
            {cancelText || t('common.cancel')}
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            {confirmText || t('common.delete')}
          </Button>
        </div>
      </div>
    </div>
  );
}

// Emergency Banner (Home screen)
export function EmergencyBanner() {
  const { t } = useT();
  return (
    <div className="emergency-banner" role="alert">
      <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
      <div>
        {t('emergency.banner')}
      </div>
    </div>
  );
}

// Sync Banner (When items are waiting to upload)
export function SyncBanner({ count, onUploadClick }) {
  const { t } = useT();
  if (!count || count <= 0) return null;

  return (
    <div className="sync-banner">
      <UploadCloud size={18} style={{ flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        {t('sync.waiting', { count })}
      </div>
      {onUploadClick && (
        <button
          onClick={onUploadClick}
          style={{
            background: 'none',
            border: 'none',
            color: '#B45309',
            textDecoration: 'underline',
            fontWeight: 600,
            fontSize: 12,
            cursor: 'pointer'
          }}
        >
          {t('sync.uploadNow')}
        </button>
      )}
    </div>
  );
}

// Live Air-Quality & Weather Card (Feature 1)
export function AirCard({ live, loading = false, unavailable = false }) {
  const { t } = useT();

  if (loading) {
    return (
      <Card className="air-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#102A38' }}>{t('air.title')}</span>
          <span style={{ fontSize: 12, color: '#526773' }}>{t('air.loading')}</span>
        </div>
      </Card>
    );
  }

  if (unavailable || !live) {
    return (
      <Card className="air-card" style={{ backgroundColor: '#F8FAFC' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon name="pm25" size={16} color="#526773" />
            <span style={{ fontSize: 13, fontWeight: 600, color: '#102A38' }}>{t('air.title')}</span>
          </div>
          <Pill variant="grey">{t('air.unavailable')}</Pill>
        </div>
      </Card>
    );
  }

  const cat = live.pm2_5_category;
  let pillVariant = 'grey';
  if (cat === 'good') pillVariant = 'teal';
  else if (cat === 'moderate') pillVariant = 'amber';
  else if (cat === 'sensitive' || cat === 'unhealthy' || cat === 'very_unhealthy') pillVariant = 'crimson';

  const categoryLabel = cat ? t(`air.category.${cat}`) : t('common.unknown');
  const tipText = cat ? t(`air.tip.${cat}`) : null;

  const fmtVal = (v, unit) => (v !== null && v !== undefined ? `${v}${unit}` : '--');
  const rainVal = live.rainfall !== undefined ? live.rainfall : live.rain;

  return (
    <Card className={`air-card ${cat === 'very_unhealthy' ? 'very-unhealthy' : ''}`}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Icon name="pm25" size={16} color="#178578" />
          <span style={{ fontSize: 13, fontWeight: 700, color: '#102A38' }}>{t('air.title')}</span>
        </div>
        <Pill variant={pillVariant}>{categoryLabel}</Pill>
      </div>

      <div className="air-metrics-grid">
        <div className="air-metric-box">
          <div className="air-metric-value">{fmtVal(live.temperature, '°C')}</div>
          <div className="air-metric-label">{t('air.temperature')}</div>
        </div>
        <div className="air-metric-box">
          <div className="air-metric-value">{fmtVal(live.humidity, '%')}</div>
          <div className="air-metric-label">{t('air.humidity')}</div>
        </div>
        <div className="air-metric-box">
          <div className="air-metric-value">{fmtVal(rainVal, ' mm')}</div>
          <div className="air-metric-label">{t('air.rain')}</div>
        </div>
        <div className="air-metric-box">
          <div className="air-metric-value">{fmtVal(live.pm2_5, '')}</div>
          <div className="air-metric-label">{t('air.pm25')} (µg/m³)</div>
        </div>
      </div>

      {tipText && (
        <div className="air-tip">
          {tipText}
        </div>
      )}

      <div className="air-attribution">
        <div>{t('air.attribWeather')}</div>
        <div>{t('air.attribCams')}</div>
      </div>
    </Card>
  );
}

// Daily Risk Alert Component (Feature 2, non-diagnostic)
export function RiskAlert({ risk, dismissed = false, onDismiss }) {
  const { t, lang } = useT();

  if (!risk) return null;

  if (risk.status === 'not_enough_data') {
    return (
      <Card className="risk-muted-card">
        {t('risk.notEnoughData')}
      </Card>
    );
  }

  if (risk.status === 'no_alert' || risk.status === 'unavailable') {
    return null;
  }

  if (risk.status !== 'alert' || dismissed) {
    return null;
  }

  const factors = Array.isArray(risk.factors) ? risk.factors : [];
  const factorNames = factors.map((f) => {
    if (f.factor === 'pm25_lag1') {
      return f.is_proxy ? t('risk.factor.pm25') : t('risk.factor.pm25_lag1');
    }
    return t(`risk.factor.${f.factor}`);
  });

  const joiner = lang === 'ta' ? ', ' : ' & ';
  const factorText = factorNames.join(joiner);

  return (
    <Card className="risk-alert-card">
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <AlertTriangle size={18} color="#B45309" style={{ flexShrink: 0, marginTop: 2 }} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#92400E', marginBottom: 4 }}>
            {t('risk.title')}
          </div>
          <p style={{ fontSize: 12, color: '#102A38', lineHeight: 1.45, marginBottom: 8 }}>
            {t('risk.alertMessage', { factors: factorText })}
          </p>
          {factors.length > 0 && (
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: '#92400E', marginBottom: 4 }}>
                {t('risk.factorsLabel')}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {factors.map((f) => {
                  const name = f.factor === 'pm25_lag1'
                    ? (f.is_proxy ? t('risk.factor.pm25') : t('risk.factor.pm25_lag1'))
                    : t(`risk.factor.${f.factor}`);
                  return (
                    <Pill key={f.factor} variant="amber">
                      {name}: {f.live_value} &gt; {f.attack_median}
                    </Pill>
                  );
                })}
              </div>
            </div>
          )}
          {risk.note && (
            <div style={{ fontSize: 11, color: '#92400E', marginBottom: 6 }}>
              {t('risk.proxyNote')}
            </div>
          )}
          <div style={{ fontSize: 11, color: '#526773', marginBottom: 8, lineHeight: 1.35 }}>
            {t('patterns.disclaimer')}
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={onDismiss}
              className="tt-btn btn-outline"
              style={{ minHeight: 34, padding: '4px 14px', fontSize: 12, borderColor: '#B45309', color: '#B45309', backgroundColor: '#FFFFFF' }}
            >
              {t('risk.gotIt')}
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
}

// Symptom-Free Streak Card (Feature 3)
export function StreakCard({ streak }) {
  const { t } = useT();
  const current = streak?.current ?? 0;
  const best = streak?.best ?? 0;
  const todayAnswered = streak?.today_answered ?? false;
  const attackToday = streak?.attack_today ?? false;

  let subText = '';
  if (current === 0) {
    if (attackToday) {
      subText = t('streak.attackToday');
    } else if (todayAnswered) {
      subText = t('streak.symptomsToday');
    } else {
      subText = t('streak.startNew');
    }
  } else {
    subText = !todayAnswered ? t('streak.todayUnansweredHint') : t('streak.best', { count: best });
  }

  return (
    <Card className="streak-card">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
        <div style={{
          width: 42,
          height: 42,
          borderRadius: '50%',
          backgroundColor: current > 0 ? '#178578' : '#E2E8F0',
          color: current > 0 ? '#FFFFFF' : '#526773',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}>
          <Icon name="flame" size={20} />
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#526773', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
            {t('streak.title')}
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#102A38' }}>
            {t('streak.daysInRow', { count: current })}
          </div>
          <div style={{ fontSize: 12, color: '#526773', marginTop: 2 }}>
            {subText}
          </div>
        </div>
      </div>
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <Pill variant="teal">{t('streak.best', { count: best })}</Pill>
      </div>
    </Card>
  );
}

// Top Bar header
export function TopBar({
  district = 'Coimbatore',
  isOnline = true,
  showBack = false,
  onBack
}) {
  const { t } = useT();
  const statusText = isOnline ? district : t('common.offline');

  return (
    <header className="top-bar">
      <div className="top-bar-left">
        {showBack ? (
          <button
            onClick={onBack}
            className="tt-btn btn-ghost"
            style={{ minHeight: 36, minWidth: 36, padding: 6, gap: 4 }}
            aria-label={t('common.back')}
          >
            <ChevronLeft size={20} />
            <span style={{ fontSize: 14, fontWeight: 600, color: '#102A38' }}>{t('common.back')}</span>
          </button>
        ) : (
          <>
            <Activity size={22} color="#178578" />
            <span className="brand-title">TriggerTrace</span>
          </>
        )}
      </div>

      <div className="status-pill" title={statusText}>
        <div className={`status-dot ${isOnline ? 'online' : 'offline'}`} />
        <span className="status-pill-text">{statusText}</span>
      </div>
    </header>
  );
}

// Bottom Nav Tab Bar (Screen 02, 05, 07/08, 09, 10)
export function BottomNav({ activeTab, onSelectTab }) {
  const { t } = useT();
  const tabs = [
    { id: 'attack', label: t('nav.attack'), icon: 'pulse' },
    { id: 'checkin', label: t('nav.checkin'), icon: 'checkin' },
    { id: 'patterns', label: t('nav.patterns'), icon: 'patterns' },
    { id: 'doctor', label: t('nav.doctor'), icon: 'doctor' },
    { id: 'settings', label: t('nav.settings'), icon: 'settings' }
  ];

  return (
    <nav className="bottom-nav" aria-label={t('nav.ariaLabel')}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            className={`nav-tab ${isActive ? 'active' : ''}`}
            onClick={() => onSelectTab(tab.id)}
            aria-label={tab.label}
          >
            <Icon name={tab.icon} size={20} color={isActive ? '#178578' : '#526773'} />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
