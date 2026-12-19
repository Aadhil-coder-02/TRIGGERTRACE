// Tamil translations: needs review by a Tamil speaker.
// Do not claim the Tamil strings are professionally verified.

import { useState, useEffect } from 'react';

export const LANG_STORAGE_KEY = 'tt_lang';

export const VERDICT_KEY_MAP = {
  'possible higher risk': 'verdict.higher',
  'possible lower risk': 'verdict.lower',
  'no clear pattern': 'verdict.none',
  'not enough data to judge this factor yet': 'verdict.insufficient'
};

export const en = {
  'nav.ariaLabel': 'Bottom navigation',
  'nav.attack': 'Attack',
  'nav.checkin': 'Check-in',
  'nav.patterns': 'Patterns',
  'nav.doctor': 'Doctor',
  'nav.settings': 'Settings',

  'common.back': 'Back',
  'common.backToApp': '← Back to App',
  'common.offline': 'Offline',
  'common.save': 'Save',
  'common.cancel': 'Cancel',
  'common.delete': 'Delete',
  'common.add': 'Add',
  'common.adding': 'Adding...',
  'common.yes': 'Yes',
  'common.no': 'No',
  'common.today': 'Today',
  'common.notSpecified': 'Not specified',
  'common.unknown': 'Unknown',

  'emergency.banner': 'During a severe attack, follow your asthma action plan or call emergency services first, and log afterwards.',
  'emergency.safetyNotice': 'During a severe attack, follow your asthma action plan or call emergency services first.',

  'sync.waiting': '{count} saved on this phone. They upload when you are online.',
  'sync.uploadNow': 'Upload now',

  'safety.title': 'Before you start',
  'safety.point1': 'Finds possible patterns, not a diagnosis.',
  'safety.point2': 'No treatment advice. Discuss results with your doctor.',
  'safety.point3': 'Demo uses synthetic data only.',
  'safety.point4': 'Only your district is stored.',
  'safety.understand': 'I understand',

  'home.attackNow': 'Attack now',
  'home.attackNowAria': 'Attack now. Tap once. Details can wait.',
  'home.tapOnce': 'Tap once. Details can wait.',
  'home.pastAttack': 'Past attack',
  'home.checkin': 'Check-in',
  'home.recentAttacks': 'Recent attacks',
  'home.noAttacks': 'No attacks logged yet.',
  'home.severityLabel': 'Severity: {value}',
  'home.severity.mild': 'Mild',
  'home.severity.moderate': 'Moderate',
  'home.severity.severe': 'Severe',
  'home.waiting': 'waiting',
  'home.loggedLater': 'logged later',
  'home.logError': 'Could not log attack: {message}',
  'home.streakBadge': '{count}-day symptom-free streak',

  'air.title': 'Live air & weather',
  'air.temperature': 'Temp',
  'air.humidity': 'Humidity',
  'air.rain': 'Rain',
  'air.pm25': 'PM2.5',
  'air.unavailable': 'Live data unavailable',
  'air.loading': 'Checking live conditions...',
  'air.category.good': 'Good',
  'air.category.moderate': 'Moderate',
  'air.category.sensitive': 'Unhealthy for sensitive groups',
  'air.category.unhealthy': 'Unhealthy',
  'air.category.very_unhealthy': 'Very unhealthy',
  'air.tip.good': 'Air quality is good today.',
  'air.tip.moderate': 'Air quality is acceptable. Keep your reliever medicine with you if your doctor has prescribed one.',
  'air.tip.sensitive': 'Air is unhealthy for sensitive groups. If you have asthma, keep your action plan and reliever close, and reduce time outdoors if you notice symptoms.',
  'air.tip.unhealthy': 'Air is unhealthy. Consider staying indoors and keeping windows closed. Follow your action plan.',
  'air.tip.very_unhealthy': 'Air is very unhealthy. Stay indoors where possible and follow your action plan.',
  'air.attribWeather': 'Weather and air quality: Open-Meteo.com (CC BY 4.0)',
  'air.attribCams': 'Air quality data: CAMS via Open-Meteo.com',

  'risk.title': 'Today’s pattern note',
  'risk.gotIt': 'Got it',
  'risk.notEnoughData': 'Risk alerts start after 10 attacks and 30 check-in days.',
  'risk.noAlert': "Today's conditions are not unusual compared with your past attack days.",
  'risk.unavailable': 'Daily pattern alert unavailable while live data is unreachable.',
  'risk.alertMessage': "Today's {factors} is higher than on most of your past attack days. This is a possible pattern, not a cause. Check your asthma action plan and keep your reliever close if your doctor has prescribed one.",
  'risk.factorsLabel': 'Matching factors today:',
  'risk.proxyNote': 'Current PM2.5 is used as a proxy for previous-day PM2.5 (pm25_lag1).',
  'risk.factor.pm25': 'PM2.5',
  'risk.factor.pm25_lag1': 'previous-day PM2.5',
  'risk.factor.humidity': 'humidity',
  'risk.factor.temperature': 'temperature',
  'risk.factor.rainfall': 'rainfall',

  'followup.title': 'How was the attack?',
  'followup.subtitle': 'Answer when you feel calm. This can wait.',
  'followup.severity': 'Severity',
  'followup.inhalerQuestion': 'Did you use your inhaler?',
  'followup.save': 'Save',
  'followup.skip': 'Skip for now',
  'followup.saveError': 'Could not save follow-up: {message}',

  'past.title': 'Log a past attack',
  'past.loggedLaterPill': 'Marked as logged later',
  'past.quickPick': 'Quick pick:',
  'past.mins30': '30 mins ago',
  'past.hrs2': '2 hrs ago',
  'past.lastNight': 'Last night',
  'past.dateTime': 'Date & Time',
  'past.save': 'Save past attack',
  'past.invalidDate': 'Please select a valid date and time.',
  'past.futureError': 'Cannot log an attack in the future.',
  'past.saveError': 'Failed to save past attack.',

  'checkin.titleToday': "Today's check-in",
  'checkin.titleForDate': 'Check-in for {date}',
  'checkin.jumpToday': 'Jump to Today',
  'checkin.subtitleToday': 'A day you do not answer is never counted as symptom-free.',
  'checkin.subtitleEdit': 'Editing status for {date}. Tap a status below to update.',
  'checkin.symptomFree': 'Symptom-free',
  'checkin.noSymptomsToday': 'No symptoms today',
  'checkin.noSymptomsOnDate': 'No symptoms on {date}',
  'checkin.yesSymptoms': 'Yes, symptoms',
  'checkin.logFelt': 'Log what you felt',
  'checkin.hadSymptomsOnDate': 'Had symptoms on {date}',
  'checkin.last7Days': 'Last 7 days',
  'checkin.tapToEdit': 'Tap day to edit',
  'checkin.recentHistory': 'Recent history',
  'checkin.last3DaysTap': 'Last 3 days • Tap to edit',
  'checkin.pillSymptomFree': 'Symptom-free',
  'checkin.pillSymptoms': 'Symptoms',
  'checkin.pillUnanswered': 'Not answered',
  'checkin.attackLoggedPill': 'Attack logged',
  'checkin.attacksOnDate': 'Attacks on {date}',
  'checkin.editSeverity': 'Severity',
  'checkin.editCheckinSeverity': 'Symptom severity for {date}',
  'checkin.severitySaved': 'Severity saved.',
  'checkin.saveError': 'Could not save check-in: {message}',

  'home.tapToEdit': 'Tap to edit',
  'followup.editTitle': 'Edit attack details',

  'streak.title': 'Symptom-free streak',
  'streak.daysInRow': '{count} symptom-free days in a row',
  'streak.best': 'Best: {count} days',
  'streak.startNew': "Start a new streak: answer today's check-in.",
  'streak.todayUnansweredHint': "Answer today's check-in to keep it going.",
  'streak.attackToday': 'An attack was logged today, so the streak resets to 0.',
  'streak.symptomsToday': 'Symptoms were logged today. A new streak starts on your next symptom-free day.',

  'patterns.title': 'Possible patterns',
  'patterns.loadingTitle': 'Analyzing your environmental patterns...',
  'patterns.loadingSubtitle': 'Correlating PM2.5, humidity, temperature, and rainfall',
  'patterns.unavailableTitle': 'Patterns unavailable',
  'patterns.loadError': 'Failed to load patterns.',
  'patterns.almostThere': 'Almost there',
  'patterns.waitingDesc': 'Patterns appear after 10 separate attack days and 30 check-in days. Keep logging.',
  'patterns.attacksLabel': 'Attack days',
  'patterns.distinctDaysNote': '{total} attacks logged across {days} separate days. Analysis compares separate calendar days (10 attack days needed).',
  'patterns.checkinDaysLabel': 'Check-in days',
  'patterns.waitingDisclaimer': 'Not causes or a diagnosis. Discuss with your doctor.',
  'patterns.confidenceNote': 'Based on {attacks} attack days and {checkins} check-in days. This is a possible pattern, not a cause.',
  'patterns.smallSampleNote': 'The sample is still small, so treat this as a hint to discuss with your doctor.',
  'patterns.oddsRatio': 'Odds ratio {value} per SD',
  'patterns.range': 'Range {low} to {high}',
  'patterns.cautionHighOr': 'Caution: Odds ratio ({value}) is above 5 with wide uncertainty.',
  'patterns.cautionSmallSample': 'Caution: Sample has fewer than 20 attacks ({count}). Treat this as an exploratory hint.',
  'patterns.simpleCheckTitle': 'Simple check',
  'patterns.simpleCheckSub': 'Attacks after high-PM2.5 days',
  'patterns.simpleCheckRates': 'high {high}% • low {low}%',
  'patterns.disclaimer': 'These are possible patterns, not causes and not a diagnosis. Discuss them with your doctor. During a severe attack, follow your asthma action plan or call emergency services first.',
  'patterns.demoPreviewTitle': 'Optional: Preview demo pattern analysis',
  'patterns.demoPreviewDesc': 'See how pattern analysis looks using 90-day synthetic Coimbatore sample data. Your personal logs stay unchanged.',
  'patterns.demoPreviewBtn': 'View demo pattern analysis',
  'patterns.demoBannerTitle': 'Viewing synthetic demo analysis (sample data only)',
  'patterns.demoBannerDesc': 'Based on synthetic 90-day Coimbatore data — not your personal logs.',
  'patterns.demoBackBtn': 'Back to my logs',

  'factor.pm25_lag1': 'PM2.5 the day before',
  'factor.humidity': 'Humidity that day',
  'factor.temperature': 'Temperature that day',
  'factor.rainfall': 'Rainfall that day',

  'verdict.higher': 'possible higher risk',
  'verdict.lower': 'possible lower risk',
  'verdict.none': 'no clear pattern',
  'verdict.insufficient': 'not enough data to judge this factor yet',

  'doctor.title': 'Doctor summary',
  'doctor.attacksLogged': 'Attacks logged: {count}',
  'doctor.patternsReady': 'Patterns ready',
  'doctor.patternsProgress': 'Patterns in progress',
  'doctor.summaryDesc': 'One page with dates, severity and possible patterns.',
  'doctor.mostRecent': 'Most recent attacks',
  'doctor.downloadPdf': 'Download PDF',
  'doctor.preparingPdf': 'Preparing PDF...',
  'doctor.pdfOfflineNote': 'Creating the PDF needs the backend (offline).',
  'doctor.pdfError': 'Could not download PDF: {message}',
  'doctor.exportAttacks': 'Export attacks (CSV)',
  'doctor.exportCheckins': 'Export check-ins (CSV)',
  'doctor.exportDaily': 'Export daily table (CSV)',
  'doctor.exporting': 'Preparing CSV...',
  'doctor.exportHint': 'Opens in Excel or Google Sheets.',
  'doctor.exportError': 'Could not download CSV: {message}',
  'doctor.downloadDemoPdf': 'Download demo PDF (sample)',
  'doctor.preparingDemoPdf': 'Preparing demo PDF...',
  'doctor.demoPdfHint': 'Optional: downloads a sample Doctor Summary PDF using 90-day synthetic data.',

  'settings.title': 'Settings',
  'settings.accountTitle': 'Account',
  'settings.signedInGoogle': 'Signed in with Google',
  'settings.signOut': 'Sign out',
  'settings.guestBadge': 'Demo / Guest mode',
  'settings.guestHint': 'Sign in with Google to separate and save your personal profiles.',
  'settings.languageLabel': 'Language',

  'auth.title': 'Sign in to TriggerTrace',
  'auth.subtitle': 'Sign in with Google (OAuth 2.0 via Firebase) to keep your asthma logs tied to your account, or continue in Demo mode.',
  'auth.subtitleRequired': 'Sign in with Google to keep your personal asthma logs and profile private to your account.',
  'auth.googleBtn': 'Continue with Google',
  'auth.signingIn': 'Signing in...',
  'auth.guestBtn': 'Continue in Demo / Guest mode',
  'auth.notConfigured': 'Firebase configuration is not set yet. Add VITE_FIREBASE_* keys to frontend/.env to enable Google Sign-In, or use Demo mode below.',
  'auth.error': 'Sign-in failed: {message}',
  'auth.privacyNote': 'Only your district, profile name, and logs are saved for your account.',
  'settings.langEn': 'English',
  'settings.langTa': 'தமிழ்',
  'settings.profiles': 'Profiles',
  'settings.addProfile': 'Add Profile',
  'settings.noDistrict': 'No district set',
  'settings.role.self': 'Self',
  'settings.role.caregiver': 'Caregiver',
  'settings.installTitle': 'Install App',
  'settings.installedStandalone': 'Installed and running standalone.',
  'settings.installDesc': 'Install TriggerTrace for fast 1-tap logging and reliable offline access without browser address bars.',
  'settings.installBtn': 'Install app',
  'settings.installPhoneTitle': "Install on your phone's home screen:",
  'settings.installIosStep': 'iPhone / iPad: Tap Share [⎋] in Safari, then tap Add to Home Screen.',
  'settings.location': 'Location',
  'settings.locationPlaceholder': 'e.g. Coimbatore',
  'settings.districtSaved': 'District saved.',
  'settings.districtError': 'Could not update district: {message}',
  'settings.savedOnPhone': 'Saved on this phone',
  'settings.itemsWaiting': '{count} items waiting to upload',
  'settings.uploadNow': 'Upload now',
  'settings.yourData': 'Your data',
  'settings.deleteDataBtn': 'Delete attacks and check-ins',
  'settings.deleteProfileBtn': 'Delete this profile',
  'settings.viewSafetyAgain': 'View safety notice again',
  'settings.modalAddTitle': 'Add Profile',
  'settings.nameLabel': 'Name',
  'settings.namePlaceholder': 'e.g. Maya',
  'settings.roleLabel': 'Role',
  'settings.districtLabel': 'District',
  'settings.addProfileError': 'Could not add profile: {message}',
  'settings.confirmDeleteDataTitle': 'Delete all attacks and check-ins?',
  'settings.confirmDeleteDataDesc': 'This cannot be undone. The profile itself stays.',
  'settings.dataDeleted': 'Attacks and check-ins deleted.',
  'settings.confirmDeleteProfileTitle': 'Delete this profile?',
  'settings.confirmDeleteProfileDesc': 'This will permanently delete this profile and all its logged history.',
  'settings.profileDeleted': 'Profile deleted.',
  'settings.deleteError': 'Delete failed: {message}',

  'design.title': 'Design system',
  'design.subtitle': 'Tokens, type, components and touch rules.',
  'design.colourTokens': 'Colour tokens',
  'design.typeScale': 'Type scale',
  'design.typeScreen': 'Screen title, Bold',
  'design.typeCard': 'Card header, Medium',
  'design.typeBody': 'Body text, Regular',
  'design.typeCaption': 'Caption, Medium',
  'design.components': 'Components',
  'design.primary': 'Primary',
  'design.outline': 'Outline',
  'design.selected': 'Selected',
  'design.default': 'Default',
  'design.iconsNote': 'Icons: 2 px stroke, 20 px',
  'design.touchTargets': 'Touch targets: 48 px minimum'
};

export const ta = {
  'nav.ariaLabel': 'கீழ் வழிசெலுத்தல்',
  'nav.attack': 'தாக்குதல்',
  'nav.checkin': 'தினசரி பதிவு',
  'nav.patterns': 'போக்குகள்',
  'nav.doctor': 'மருத்துவர்',
  'nav.settings': 'அமைப்புகள்',

  'common.back': 'பின்செல்',
  'common.backToApp': '← செயலிக்குத் திரும்பு',
  'common.offline': 'இணையம் இல்லை',
  'common.save': 'சேமி',
  'common.cancel': 'ரத்து செய்',
  'common.delete': 'நீக்கு',
  'common.add': 'சேர்',
  'common.adding': 'சேர்க்கிறது...',
  'common.yes': 'ஆம்',
  'common.no': 'இல்லை',
  'common.today': 'இன்று',
  'common.notSpecified': 'குறிப்பிடப்படவில்லை',
  'common.unknown': 'தெரியாது',

  'emergency.banner': 'கடுமையான ஆஸ்துமா (Asthma) தாக்குதலின் போது, முதலில் உங்கள் ஆஸ்துமா செயல் திட்டத்தை (Asthma action plan) பின்பற்றவும் அல்லது அவசர சேவைகளை அழைக்கவும், அதன் பிறகு இதில் பதிவு செய்யவும்.',
  'emergency.safetyNotice': 'கடுமையான ஆஸ்துமா (Asthma) தாக்குதலின் போது, முதலில் உங்கள் ஆஸ்துமா செயல் திட்டத்தை (Asthma action plan) பின்பற்றவும் அல்லது அவசர சேவைகளை அழைக்கவும்.',

  'sync.waiting': '{count} பதிவுகள் இந்த தொலைபேசியில் சேமிக்கப்பட்டுள்ளன. இணையம் கிடைத்தவுடன் பதிவேறும்.',
  'sync.uploadNow': 'இப்போது பதிவேற்று',

  'safety.title': 'தொடங்கும் முன்',
  'safety.point1': 'சாத்தியமான சூழல் போக்குகளைக் காட்டும்; இது மருத்துவ நோய் கண்டறிதல் (Diagnosis) அல்ல.',
  'safety.point2': 'சிகிச்சை ஆலோசனை இல்லை. முடிவுகளை உங்கள் மருத்துவரிடம் கலந்துரையாடவும்.',
  'safety.point3': 'மாதிரிப் பயன்பாடு செயற்கைத் தரவை (Synthetic data) மட்டுமே பயன்படுத்துகிறது.',
  'safety.point4': 'உங்கள் மாவட்டம் மட்டுமே சேமிக்கப்படுகிறது.',
  'safety.understand': 'புரிந்தது',

  'home.attackNow': 'இப்போது தாக்குதல்',
  'home.attackNowAria': 'இப்போது தாக்குதல். ஒருமுறை தட்டவும். விவரங்களைப் பிறகு சேர்க்கலாம்.',
  'home.tapOnce': 'ஒருமுறை தட்டவும். விவரங்களைப் பிறகு சேர்க்கலாம்.',
  'home.pastAttack': 'முந்தைய தாக்குதல்',
  'home.checkin': 'தினசரி பதிவு',
  'home.recentAttacks': 'சமீபத்திய தாக்குதல்கள்',
  'home.noAttacks': 'இதுவரை தாக்குதல்கள் எதுவும் பதிவு செய்யப்படவில்லை.',
  'home.severityLabel': 'தீவிரம்: {value}',
  'home.severity.mild': 'லேசானது',
  'home.severity.moderate': 'மிதமானது',
  'home.severity.severe': 'கடுமையானது',
  'home.waiting': 'காத்திருக்கிறது',
  'home.loggedLater': 'பிறகு பதிவானது',
  'home.logError': 'தாக்குதலைப் பதிவு செய்ய முடியவில்லை: {message}',
  'home.streakBadge': '{count} நாட்கள் அறிகுறியற்ற தொடர்ச்சி',

  'air.title': 'நேரடி காற்று மற்றும் வானிலை',
  'air.temperature': 'வெப்பநிலை',
  'air.humidity': 'ஈரப்பதம்',
  'air.rain': 'மழை',
  'air.pm25': 'நுண்துகள் (PM2.5)',
  'air.unavailable': 'நேரடித் தரவு கிடைக்கவில்லை',
  'air.loading': 'நேரடிச் சூழலைச் சரிபார்க்கிறது...',
  'air.category.good': 'நல்லது',
  'air.category.moderate': 'மிதமானது',
  'air.category.sensitive': 'உணர்திறன் குழுக்களுக்கு ஆரோக்கியமற்றது',
  'air.category.unhealthy': 'ஆரோக்கியமற்றது',
  'air.category.very_unhealthy': 'மிகவும் ஆரோக்கியமற்றது',
  'air.tip.good': 'இன்று காற்றின் தரம் நன்றாக உள்ளது.',
  'air.tip.moderate': 'காற்றின் தரம் ஏற்றுக்கொள்ளக்கூடியதாக உள்ளது. மருத்துவர் பரிந்துரைத்திருந்தால், உங்கள் நிவாரணி மருந்தை (Reliever) உடன் வைத்திருக்கவும்.',
  'air.tip.sensitive': 'உணர்திறன் உடையவர்களுக்கு காற்று ஆரோக்கியமற்றது. உங்களுக்கு ஆஸ்துமா (Asthma) இருந்தால், செயல் திட்டத்தையும் (Action plan) நிவாரணியையும் (Reliever) அருகில் வைத்திருக்கவும்; அறிகுறிகள் தெரிந்தால் வெளியில் இருக்கும் நேரத்தைக் குறைக்கவும்.',
  'air.tip.unhealthy': 'காற்று ஆரோக்கியமற்றது. வீட்டிற்குள் இருக்கவும் ஜன்னல்களை மூடி வைக்கவும் பரிசீலிக்கவும். உங்கள் செயல் திட்டத்தைப் (Action plan) பின்பற்றவும்.',
  'air.tip.very_unhealthy': 'காற்று மிகவும் ஆரோக்கியமற்றது. முடிந்தவரை வீட்டிற்குள் இருக்கவும், உங்கள் செயல் திட்டத்தைப் (Action plan) பின்பற்றவும்.',
  'air.attribWeather': 'Weather and air quality: Open-Meteo.com (CC BY 4.0)',
  'air.attribCams': 'Air quality data: CAMS via Open-Meteo.com',

  'risk.title': 'இன்றைய போக்கு குறிப்பு',
  'risk.gotIt': 'புரிந்தது',
  'risk.notEnoughData': '10 தாக்குதல்கள் மற்றும் 30 தினசரி பதிவுகளுக்குப் பிறகு அபாய எச்சரிக்கைகள் தொடங்கும்.',
  'risk.noAlert': 'உங்கள் முந்தைய தாக்குதல் நாட்களுடன் ஒப்பிடும்போது இன்றைய நிலைமை அசாதாரணமாக இல்லை.',
  'risk.unavailable': 'நேரடித் தரவு கிடைக்காததால் தினசரி போக்கு எச்சரிக்கை கிடைக்கவில்லை.',
  'risk.alertMessage': 'இன்றைய {factors} உங்கள் பெரும்பாலான முந்தைய தாக்குதல் நாட்களை விட அதிகமாக உள்ளது. இது ஒரு சாத்தியமான போக்கு (Possible pattern), காரணமல்ல. உங்கள் ஆஸ்துமா செயல் திட்டத்தைச் (Asthma action plan) சரிபார்த்து, மருத்துவர் பரிந்துரைத்திருந்தால் நிவாரணி மருந்தை (Reliever) அருகில் வைத்திருக்கவும்.',
  'risk.factorsLabel': 'இன்று பொருந்தும் காரணிகள்:',
  'risk.proxyNote': 'நேற்றைய நுண்துகள் (PM2.5 lag1) அளவிற்கு பதிலாக தற்போதைய நுண்துகள் (PM2.5) அளவு பயன்படுத்தப்பட்டுள்ளது.',
  'risk.factor.pm25': 'நுண்துகள் (PM2.5)',
  'risk.factor.pm25_lag1': 'முந்தைய நாள் நுண்துகள் (PM2.5)',
  'risk.factor.humidity': 'ஈரப்பதம்',
  'risk.factor.temperature': 'வெப்பநிலை',
  'risk.factor.rainfall': 'மழை அளவு',

  'followup.title': 'தாக்குதல் எப்படி இருந்தது?',
  'followup.subtitle': 'நீங்கள் அமைதியாக உணரும்போது பதிலளிக்கவும். இதற்கு அவசரமில்லை.',
  'followup.severity': 'தீவிரம்',
  'followup.inhalerQuestion': 'இன்ஹேலர் (Inhaler) பயன்படுத்தினீர்களா?',
  'followup.save': 'சேமி',
  'followup.skip': 'இப்போது தவிர்',
  'followup.saveError': 'தொடர் விவரங்களைச் சேமிக்க முடியவில்லை: {message}',

  'past.title': 'முந்தைய தாக்குதலைப் பதிவு செய்',
  'past.loggedLaterPill': 'பிறகு பதிவானதாகக் குறிக்கப்பட்டது',
  'past.quickPick': 'விரைவுத் தேர்வு:',
  'past.mins30': '30 நிமிடம் முன்',
  'past.hrs2': '2 மணி முன்',
  'past.lastNight': 'நேற்று இரவு',
  'past.dateTime': 'தேதி மற்றும் நேரம்',
  'past.save': 'முந்தைய தாக்குதலைச் சேமி',
  'past.invalidDate': 'சரியான தேதி மற்றும் நேரத்தைத் தேர்ந்தெடுக்கவும்.',
  'past.futureError': 'எதிர்காலத்தில் தாக்குதலைப் பதிவு செய்ய முடியாது.',
  'past.saveError': 'முந்தைய தாக்குதலைச் சேமிக்க முடியவில்லை.',

  'checkin.titleToday': 'இன்றைய தினசரி பதிவு',
  'checkin.titleForDate': '{date} அன்றைய பதிவு',
  'checkin.jumpToday': 'இன்றைக்குச் செல்',
  'checkin.subtitleToday': 'நீங்கள் பதிலளிக்காத நாள் அறிகுறியற்ற நாளாகக் கணக்கிடப்படாது.',
  'checkin.subtitleEdit': '{date} நிலை திருத்தப்படுகிறது. மாற்ற கீழே தட்டவும்.',
  'checkin.symptomFree': 'அறிகுறி இல்லை',
  'checkin.noSymptomsToday': 'இன்று அறிகுறிகள் இல்லை',
  'checkin.noSymptomsOnDate': '{date} அன்று அறிகுறிகள் இல்லை',
  'checkin.yesSymptoms': 'ஆம், அறிகுறிகள் உள்ளன',
  'checkin.logFelt': 'உணர்ந்ததைப் பதிவு செய்',
  'checkin.hadSymptomsOnDate': '{date} அன்று அறிகுறிகள் இருந்தன',
  'checkin.last7Days': 'கடந்த 7 நாட்கள்',
  'checkin.tapToEdit': 'திருத்த நாளைத் தட்டவும்',
  'checkin.recentHistory': 'சமீபத்திய வரலாறு',
  'checkin.last3DaysTap': 'கடந்த 3 நாட்கள் • திருத்தத் தட்டவும்',
  'checkin.pillSymptomFree': 'அறிகுறி இல்லை',
  'checkin.pillSymptoms': 'அறிகுறிகள்',
  'checkin.pillUnanswered': 'பதிலளிக்கவில்லை',
  'checkin.attackLoggedPill': 'தாக்குதல் பதிவானது',
  'checkin.attacksOnDate': '{date} அன்றைய தாக்குதல்கள்',
  'checkin.editSeverity': 'தீவிரம்',
  'checkin.editCheckinSeverity': '{date} அன்றைய அறிகுறி தீவிரம்',
  'checkin.severitySaved': 'தீவிரம் சேமிக்கப்பட்டது.',
  'checkin.saveError': 'தினசரி பதிவைச் சேமிக்க முடியவில்லை: {message}',

  'home.tapToEdit': 'திருத்தத் தட்டவும்',
  'followup.editTitle': 'தாக்குதல் விவரங்களைத் திருத்து',

  'streak.title': 'அறிகுறியற்ற தொடர்ச்சி',
  'streak.daysInRow': 'தொடர்ந்து {count} நாட்கள் அறிகுறி இல்லை',
  'streak.best': 'சிறந்தது: {count} நாட்கள்',
  'streak.startNew': 'புதிய தொடர்ச்சியைத் தொடங்க இன்றைய பதிவைப் பூர்த்தி செய்யவும்.',
  'streak.todayUnansweredHint': 'தொடர்ச்சியைக் காக்க இன்றைய பதிவிற்குப் பதிலளிக்கவும்.',
  'streak.attackToday': 'இன்று தாக்குதல் பதிவு செய்யப்பட்டுள்ளதால், தொடர்ச்சி 0 ஆக மீட்டமைக்கப்பட்டுள்ளது.',
  'streak.symptomsToday': 'இன்று அறிகுறிகள் பதிவு செய்யப்பட்டுள்ளன. அடுத்த அறிகுறியற்ற நாளிலிருந்து புதிய தொடர்ச்சி தொடங்கும்.',

  'patterns.title': 'சாத்தியமான போக்குகள்',
  'patterns.loadingTitle': 'உங்கள் சுற்றுச்சூழல் போக்குகளை ஆய்வு செய்கிறது...',
  'patterns.loadingSubtitle': 'PM2.5, ஈரப்பதம், வெப்பநிலை மற்றும் மழை அளவை ஒப்பிடுகிறது',
  'patterns.unavailableTitle': 'போக்குகள் கிடைக்கவில்லை',
  'patterns.loadError': 'போக்குகளை ஏற்ற முடியவில்லை.',
  'patterns.almostThere': 'நெருங்கிவிட்டீர்கள்',
  'patterns.waitingDesc': '10 தனித்தனி தாக்குதல் நாட்கள் மற்றும் 30 தினசரி பதிவுகளுக்குப் பிறகு போக்குகள் தோன்றும். தொடர்ந்து பதிவு செய்யவும்.',
  'patterns.attacksLabel': 'தாக்குதல் நாட்கள்',
  'patterns.distinctDaysNote': '{total} தாக்குதல்கள் {days} தனித்தனி நாட்களில் பதிவாகியுள்ளன. ஆய்வு தனித்தனி நாட்களை ஒப்பிடுகிறது (10 தாக்குதல் நாட்கள் தேவை).',
  'patterns.checkinDaysLabel': 'தினசரி பதிவுகள்',
  'patterns.waitingDisclaimer': 'இவை காரணங்களோ நோய் கண்டறிதலோ (Diagnosis) அல்ல. உங்கள் மருத்துவருடன் கலந்தாலோசிக்கவும்.',
  'patterns.confidenceNote': '{attacks} தாக்குதல் நாட்கள் மற்றும் {checkins} தினசரி பதிவு நாட்களின் அடிப்படையில். இது ஒரு சாத்தியமான போக்கு (Possible pattern), காரணமல்ல.',
  'patterns.smallSampleNote': 'தரவு எண்ணிக்கை இன்னும் சிறியதாக உள்ளது; எனவே மருத்துவரிடம் கலந்தாலோசிக்க ஒரு குறிப்பாக மட்டும் கருதவும்.',
  'patterns.oddsRatio': 'ஒப்பீட்டு விகிதம் (Odds ratio) {value} / திட்ட விலகல் (SD)',
  'patterns.range': 'வரம்பு {low} முதல் {high} வரை',
  'patterns.cautionHighOr': 'எச்சரிக்கை: ஒப்பீட்டு விகிதம் ({value}) 5-க்கு மேல் உள்ளது; நிச்சயமற்ற தன்மை அதிகம்.',
  'patterns.cautionSmallSample': 'எச்சரிக்கை: 20 தாக்குதல்களுக்குக் குறைவாக ({count}) உள்ளது. இதைத் தொடக்கக் குறிப்பாக மட்டுமே கருதவும்.',
  'patterns.simpleCheckTitle': 'எளிய சரிபார்ப்பு',
  'patterns.simpleCheckSub': 'அதிக நுண்துகள் (PM2.5) நாட்களுக்குப் பின் தாக்குதல்கள்',
  'patterns.simpleCheckRates': 'அதிகம் {high}% • குறைவு {low}%',
  'patterns.disclaimer': 'இவை சாத்தியமான போக்குகள் (Possible patterns), காரணங்கள் அல்ல மற்றும் மருத்துவ நோய் கண்டறிதல் (Diagnosis) அல்ல. உங்கள் மருத்துவரிடம் இவற்றைக் கலந்தாலோசிக்கவும். கடுமையான தாக்குதலின் போது முதலில் உங்கள் ஆஸ்துமா செயல் திட்டத்தைப் (Asthma action plan) பின்பற்றவும் அல்லது அவசர சேவைகளை அழைக்கவும்.',
  'patterns.demoPreviewTitle': 'விருப்பம்: மாதிரி போக்கு ஆய்வைப் பார்க்கவும் (Demo)',
  'patterns.demoPreviewDesc': '90-நாள் செயற்கை கோயம்புத்தூர் மாதிரித் தரவுடன் போக்கு ஆய்வு எப்படித் தோன்றும் என்பதைப் பார்க்கவும். உங்கள் தனிப்பட்ட பதிவுகள் மாறாது.',
  'patterns.demoPreviewBtn': 'மாதிரி போக்கு ஆய்வைக் காண்க (Demo)',
  'patterns.demoBannerTitle': 'மாதிரி (Demo) போக்கு ஆய்வைக் காண்கிறீர்கள்',
  'patterns.demoBannerDesc': 'இது 90-நாள் செயற்கை கோயம்புத்தூர் மாதிரித் தரவு மட்டுமே — உங்கள் தனிப்பட்ட பதிவுகள் அல்ல.',
  'patterns.demoBackBtn': 'என் பதிவுகளுக்குத் திரும்பு',

  'factor.pm25_lag1': 'முந்தைய நாள் PM2.5',
  'factor.humidity': 'அன்றைய ஈரப்பதம்',
  'factor.temperature': 'அன்றைய வெப்பநிலை',
  'factor.rainfall': 'அன்றைய மழை',

  'verdict.higher': 'அதிக அபாய வாய்ப்பு',
  'verdict.lower': 'குறைந்த அபாய வாய்ப்பு',
  'verdict.none': 'தெளிவான போக்கு இல்லை',
  'verdict.insufficient': 'இந்தக் காரணியை மதிப்பிடப் போதிய தரவு இல்லை',

  'doctor.title': 'மருத்துவர் சுருக்கம்',
  'doctor.attacksLogged': 'பதிவான தாக்குதல்கள்: {count}',
  'doctor.patternsReady': 'போக்குகள் தயார்',
  'doctor.patternsProgress': 'போக்குகள் சேகரிக்கப்படுகிறது',
  'doctor.summaryDesc': 'தேதிகள், தீவிரம் மற்றும் சாத்தியமான போக்குகள் கொண்ட ஒரு பக்கச் சுருக்கம்.',
  'doctor.mostRecent': 'மிக சமீபத்திய தாக்குதல்கள்',
  'doctor.downloadPdf': 'ஆவணம் பதிவிறக்கு (PDF)',
  'doctor.preparingPdf': 'ஆவணம் தயாராகிறது (PDF)...',
  'doctor.pdfOfflineNote': 'ஆவணம் (PDF) உருவாக்க சேவையகம் (Backend) தேவை (இணையம் இல்லை).',
  'doctor.pdfError': 'ஆவணம் (PDF) பதிவிறக்க முடியவில்லை: {message}',
  'doctor.exportAttacks': 'தாக்குதல்களை ஏற்றுமதி செய் (CSV)',
  'doctor.exportCheckins': 'தினசரி பதிவுகளை ஏற்றுமதி செய் (CSV)',
  'doctor.exportDaily': 'தினசரி அட்டவணையை ஏற்றுமதி செய் (CSV)',
  'doctor.exporting': 'CSV தயாராகிறது...',
  'doctor.exportHint': 'Excel அல்லது Google Sheets-இல் திறக்கும்.',
  'doctor.exportError': 'CSV பதிவிறக்க முடியவில்லை: {message}',
  'doctor.downloadDemoPdf': 'மாதிரி PDF பதிவிறக்கு (Demo)',
  'doctor.preparingDemoPdf': 'மாதிரி PDF தயாராகிறது...',
  'doctor.demoPdfHint': 'விருப்பம்: 90-நாள் செயற்கை மாதிரித் தரவில் இருந்து உருவாக்கப்பட்ட மருத்துவர் சுருக்க PDF-ஐப் பதிவிறக்கும்.',

  'settings.title': 'அமைப்புகள்',
  'settings.accountTitle': 'கணக்கு',
  'settings.signedInGoogle': 'Google மூலம் உள்நுழைந்துள்ளீர்கள்',
  'settings.signOut': 'வெளியேறு',
  'settings.guestBadge': 'மாதிரி / விருந்தினர் பயன்முறை',
  'settings.guestHint': 'உங்கள் தனிப்பட்ட சுயவிவரங்களைப் பாதுகாப்பாகப் பிரிக்க Google மூலம் உள்நுழையவும்.',
  'settings.languageLabel': 'மொழி',

  'auth.title': 'TriggerTrace-இல் உள்நுழையவும்',
  'auth.subtitle': 'உங்கள் ஆஸ்துமா (Asthma) பதிவுகளை உங்கள் கணக்கில் சேமிக்க Google (Firebase OAuth 2.0) மூலம் உள்நுழையவும், அல்லது மாதிரி பயன்முறையில் தொடரவும்.',
  'auth.subtitleRequired': 'உங்கள் ஆஸ்துமா (Asthma) பதிவுகளையும் சுயவிவரத்தையும் உங்கள் கணக்கில் தனிப்பட்டதாகச் சேமிக்க Google மூலம் உள்நுழையவும்.',
  'auth.googleBtn': 'Google மூலம் தொடரவும்',
  'auth.signingIn': 'உள்நுழைகிறது...',
  'auth.guestBtn': 'மாதிரி / விருந்தினர் பயன்முறையில் தொடரவும்',
  'auth.notConfigured': 'Firebase அமைப்பு இன்னும் சேர்க்கப்படவில்லை. Google உள்நுழைவை இயக்க frontend/.env-இல் VITE_FIREBASE_* விசைகளைச் சேர்க்கவும், அல்லது கீழே உள்ள மாதிரி பயன்முறையைப் பயன்படுத்தவும்.',
  'auth.error': 'உள்நுழைவு தோல்வியுற்றது: {message}',
  'auth.privacyNote': 'உங்கள் மாவட்டம், சுயவிவரப் பெயர் மற்றும் பதிவுகள் மட்டுமே உங்கள் கணக்கிற்காகச் சேமிக்கப்படும்.',
  'settings.langEn': 'English',
  'settings.langTa': 'தமிழ்',
  'settings.profiles': 'சுயவிவரங்கள்',
  'settings.addProfile': 'சுயவிவரம் சேர்',
  'settings.noDistrict': 'மாவட்டம் அமைக்கப்படவில்லை',
  'settings.role.self': 'சுய',
  'settings.role.caregiver': 'பராமரிப்பாளர்',
  'settings.installTitle': 'செயலியை நிறுவு',
  'settings.installedStandalone': 'நிறுவப்பட்டு தனியான செயலியாக இயங்குகிறது.',
  'settings.installDesc': 'வேகமான 1-தட்டுப் பதிவிற்கும் இணையமில்லா பயன்பாட்டிற்கும் TriggerTrace-ஐ நிறுவவும்.',
  'settings.installBtn': 'செயலியை நிறுவு',
  'settings.installPhoneTitle': 'உங்கள் தொலைபேசியின் முகப்புத் திரையில் நிறுவ:',
  'settings.installIosStep': 'iPhone / iPad: Safari உலாவியில் பகிர் (Share) [⎋] தட்டி, பின்னர் முகப்புத் திரையில் சேர் (Add to Home Screen) என்பதைத் தட்டவும்.',
  'settings.location': 'இருப்பிடம்',
  'settings.locationPlaceholder': 'எ.கா. Coimbatore',
  'settings.districtSaved': 'மாவட்டம் சேமிக்கப்பட்டது.',
  'settings.districtError': 'மாவட்டத்தைப் புதுப்பிக்க முடியவில்லை: {message}',
  'settings.savedOnPhone': 'இந்த தொலைபேசியில் சேமிக்கப்பட்டது',
  'settings.itemsWaiting': '{count} பதிவுகள் பதிவேற்றக் காத்திருக்கின்றன',
  'settings.uploadNow': 'இப்போது பதிவேற்று',
  'settings.yourData': 'உங்கள் தரவு',
  'settings.deleteDataBtn': 'தாக்குதல்கள் மற்றும் பதிவுகளை நீக்கு',
  'settings.deleteProfileBtn': 'இந்த சுயவிவரத்தை நீக்கு',
  'settings.viewSafetyAgain': 'பாதுகாப்பு அறிவிப்பை மீண்டும் பார்',
  'settings.modalAddTitle': 'சுயவிவரம் சேர்',
  'settings.nameLabel': 'பெயர்',
  'settings.namePlaceholder': 'எ.கா. Maya',
  'settings.roleLabel': 'பங்கு',
  'settings.districtLabel': 'மாவட்டம்',
  'settings.addProfileError': 'சுயவிவரத்தைச் சேர்க்க முடியவில்லை: {message}',
  'settings.confirmDeleteDataTitle': 'அனைத்து தாக்குதல்களையும் பதிவுகளையும் நீக்கவா?',
  'settings.confirmDeleteDataDesc': 'இதைத் திரும்பப் பெற முடியாது. சுயவிவரம் தொடர்ந்து இருக்கும்.',
  'settings.dataDeleted': 'தாக்குதல்கள் மற்றும் பதிவுகள் நீக்கப்பட்டன.',
  'settings.confirmDeleteProfileTitle': 'இந்த சுயவிவரத்தை நீக்கவா?',
  'settings.confirmDeleteProfileDesc': 'இது இந்த சுயவிவரத்தையும் அதன் அனைத்து வரலாற்றையும் நிரந்தரமாக நீக்கும்.',
  'settings.profileDeleted': 'சுயவிவரம் நீக்கப்பட்டது.',
  'settings.deleteError': 'நீக்க முடியவில்லை: {message}',

  'design.title': 'வடிவமைப்பு அமைப்பு',
  'design.subtitle': 'நிறக் குறியீடுகள், எழுத்துரு, கூறுகள் மற்றும் தொடு விதிகள்.',
  'design.colourTokens': 'நிறக் குறியீடுகள்',
  'design.typeScale': 'எழுத்து அளவுகள்',
  'design.typeScreen': 'திரை தலைப்பு, தடித்தது',
  'design.typeCard': 'அட்டைத் தலைப்பு, நடுத்தரம்',
  'design.typeBody': 'உடல் உரை, சாதாரணம்',
  'design.typeCaption': 'சிறு குறிப்பு, நடுத்தரம்',
  'design.components': 'கூறுகள்',
  'design.primary': 'முதன்மை',
  'design.outline': 'வெளிப்புறக் கோடு',
  'design.selected': 'தேர்ந்தெடுக்கப்பட்டது',
  'design.default': 'இயல்புநிலை',
  'design.iconsNote': 'சின்னங்கள்: 2 px கோடு, 20 px',
  'design.touchTargets': 'தொடு பகுதி: குறைந்தது 48 px'
};

export const dictionaries = { en, ta };

let langListeners = [];

function applyDomLang(lang) {
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = lang === 'ta' ? 'ta' : 'en';
  }
}

export function getLang() {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'ta' || saved === 'en') {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
  }
  return 'en';
}

export function setLang(lang) {
  const normalized = lang === 'ta' ? 'ta' : 'en';
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage errors
    }
  }
  applyDomLang(normalized);
  langListeners.forEach((fn) => fn(normalized));
}

export function subscribeLang(fn) {
  langListeners.push(fn);
  return () => {
    langListeners = langListeners.filter((item) => item !== fn);
  };
}

// Initialize DOM lang attribute on module load in browser
applyDomLang(getLang());

function interpolate(str, params) {
  if (!params || typeof params !== 'object') return str;
  return str.replace(/\{(\w+)\}/g, (_, k) => (params[k] !== undefined ? String(params[k]) : `{${k}}`));
}

/**
 * Translate a key into the target language (defaults to current saved language).
 * Falls back to English for any unknown language or missing translation.
 * Signature supports:
 *   t(key)
 *   t(key, { count: 5 })
 *   t(key, 'ta')
 *   t(key, { count: 5 }, 'ta')
 */
export function t(key, paramsOrLang, langOverride) {
  let params = null;
  let lang = langOverride;

  if (typeof paramsOrLang === 'string') {
    lang = paramsOrLang;
  } else if (paramsOrLang && typeof paramsOrLang === 'object') {
    params = paramsOrLang;
  }

  const activeLang = lang || getLang();
  const dict = dictionaries[activeLang] || en;
  const raw = dict[key] !== undefined && dict[key] !== '' ? dict[key] : (en[key] || key);
  return interpolate(raw, params);
}

export function translateVerdict(verdict, langOverride) {
  const key = VERDICT_KEY_MAP[verdict];
  if (!key) return verdict;
  return t(key, langOverride);
}

export function translateFactorLabel(factor, fallbackLabel, langOverride) {
  const key = `factor.${factor}`;
  if (en[key]) {
    return t(key, langOverride);
  }
  return fallbackLabel || factor;
}

export function formatDateLocale(dateInput, options, langOverride) {
  const activeLang = langOverride || getLang();
  const dt = typeof dateInput === 'string'
    ? new Date(dateInput.length === 10 ? `${dateInput}T00:00:00` : dateInput)
    : dateInput;
  if (!dt || isNaN(dt.getTime())) return String(dateInput || '');

  // -u-nu-latn enforces Western digits (0-9) even in Tamil locale
  const locale = activeLang === 'ta' ? 'ta-IN-u-nu-latn' : 'en-GB-u-nu-latn';
  try {
    return new Intl.DateTimeFormat(locale, options).format(dt);
  } catch {
    return dt.toLocaleDateString('en-GB');
  }
}

export function formatDateTimeLocale(isoString, langOverride) {
  if (!isoString) return '';
  const dt = new Date(isoString);
  if (isNaN(dt.getTime())) return isoString;
  const datePart = formatDateLocale(dt, { day: 'numeric', month: 'short' }, langOverride);
  const hours = String(dt.getHours()).padStart(2, '0');
  const mins = String(dt.getMinutes()).padStart(2, '0');
  return `${datePart}, ${hours}:${mins}`;
}

export function useT() {
  const [lang, setLangState] = useState(() => getLang());

  useEffect(() => {
    applyDomLang(lang);
    const unsub = subscribeLang((next) => setLangState(next));
    return unsub;
  }, [lang]);

  const translate = (key, params) => t(key, params, lang);

  return {
    t: translate,
    lang,
    setLang,
    translateVerdict: (verdict) => translateVerdict(verdict, lang),
    translateFactor: (factor, fallback) => translateFactorLabel(factor, fallback, lang),
    formatDate: (d, opts) => formatDateLocale(d, opts, lang),
    formatDateTime: (iso) => formatDateTimeLocale(iso, lang)
  };
}
