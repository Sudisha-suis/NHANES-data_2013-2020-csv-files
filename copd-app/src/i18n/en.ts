/** Plain English, short sentences. Every other language must have exactly these keys (the compiler checks). */
export const en = {
  save: "Save", cancel: "Cancel", back: "Back", del: "Delete", edit: "Change", close: "Close", next: "Next",
  sureDel: "Delete this? It cannot be undone.", listen: "Read aloud", stop: "Stop", saveFailed: "Could not save. Please make a backup file now (More → Backup).",
  tabToday: "Today", tabMeds: "Medicines", tabHelp: "Breathe", tabHistory: "History", tabMore: "More",
  sos: "Emergency",
  // set-up
  welcome: "Welcome to Steady Breath", tagline: "A simple helper for living with COPD.",
  promise1: "Free. No account, no password.", promise2: "Works without internet.", promise3: "Your notes stay on this device. The app sends them nowhere.",
  language: "Language", sosNumber: "Emergency number where I live", sosHint: "Please check this is right. For example 911, 999 or 112.", sosNeed: "Please type your emergency number.",
  notDoctor: "This app helps you keep notes and follow the plan you agreed with your care team. It does not diagnose, and it does not replace medical advice. If you feel very unwell, get help even if the app says you are fine.",
  agree: "I understand. Start", haveBackup: "I have a backup file from another device",
  draftLang: "",
  // today
  hello: "Hello", checkin: "Daily check-in", checkinSub: "Two taps on a usual day", checkinAgain: "Check in again", breathlessNow: "I am breathless now", breathlessSub: "Calm breathing, step by step",
  medsToday: "Medicines today", noMeds: "No medicines added yet.", addMed: "Add a medicine",
  backupNudge: "Changing phone one day? Make a backup file so you never lose your notes.", backupNow: "Make a backup",
  // check-in
  dangerQ: "Do you have any of these right now?", dangerNone: "None of these", dangerGo: "Yes, I have these",
  d_rest: "Very breathless even when resting", d_words: "Too breathless to say a full sentence", d_blue: "Lips or skin blue, grey or very pale", d_confused: "Confused or very sleepy", d_chest: "Chest pain", d_blood: "Coughing up blood", d_fever: "Fever, or shaking with chills",
  usualQ: "Compared with your usual day…", allUsual: "Everything is as usual. Save",
  q_breath: "Breathlessness", b0: "As usual", b1: "A bit worse", b2: "Much worse",
  q_phlegm: "Amount of phlegm", q_colour: "Colour of phlegm", q_cough: "Cough", q_reliever: "Use of reliever inhaler", asUsual: "As usual", more: "More", changed: "Changed (darker, yellow, green)",
  q_other: "Anything else?", o_cold: "A cold or sore throat", o_ankles: "Swollen ankles", o_sleep: "Slept badly because of breathing", o_energy: "Less energy than usual",
  spo2: "Oxygen level % (only if you have a finger meter)", spo2Bad: "Please type a number from 50 to 100.", note: "Note (optional)", when: "Date and time", futureBad: "Please choose a time that is not in the future.",
  // zones
  z_green: "Your usual day", z_yellow: "Not your usual day", z_call: "Call your care team today", z_red: "Get emergency help now",
  zs_green: "Green", zs_yellow: "Yellow", zs_call: "Orange", zs_red: "Red",
  r_danger: "You ticked a danger sign.", r_o2VeryLow: "Your oxygen reading is very low.", r_o2LowAndBreathless: "Your oxygen is below your limit and you are much more breathless.",
  r_muchWorse: "You are much more breathless than usual.", r_o2Low: "Your oxygen reading is below your limit.", r_twoSigns: "Two or more main flare-up signs have changed.", r_secondDay: "You have not been back to usual for a second day.", r_earlierToday: "You had a serious result earlier today. Please still make the call, even if you feel better.", r_someWorse: "Something is worse than your usual.", r_asUsual: "Nothing is worse than your usual.",
  a_green: "Take your daily medicines as usual.\nKeep moving in a way that suits you.\nStay away from smoke.",
  a_yellow: "Follow your own yellow plan below, if you have one.\nKeep taking your daily medicines.\nRest, and use slow pursed-lip breathing.\nCheck in again tomorrow, or sooner if you feel worse.\nIf you are worried, call your care team.",
  a_call: "Call your care team today. Do not wait to see if it passes.\nIf they are closed, use your local out-of-hours service.\nFollow your own yellow plan below, if you have one.\nIf a danger sign appears, get emergency help.",
  a_red: "Call the emergency number now, or ask someone to call.\nDo not drive yourself.\nSit upright and lean forward a little.\nUse your reliever inhaler the way your plan says.\nHave your medicines ready to take with you.",
  o2Check: "A cold hand or nail polish can give a false reading. Warm your hand and measure again, but do not delay getting help if you feel unwell.",
  whyTitle: "Why", doTitle: "What to do", myPlan: "My plan from my care team", noPlan: "You have not saved a written plan yet. Ask your care team for one, then type it in under More → My plan.", call: "Call", noPhone: "Add phone numbers under More → My plan.",
  // emergency screen
  sosTitle: "Emergency help", sosSay: "Say this", sosScript: "“I have COPD. I cannot breathe properly. I need an ambulance.”", sosO2: "Tell the crew you have COPD before they give oxygen. My lowest usual oxygen limit:", sosWhen: "Call now if you have any of these",
  sosDial: "If the button does not start a call, dial this number on any phone.",
  // breathe
  helpTitle: "Breathing and moving", pacerIn: "Breathe in through your nose", pacerOut: "Breathe out slowly, lips like a whistle", pacerStart: "Start", pacerHint: "In for 2, out for 4. Never force it.",
  posTitle: "Find a comfortable position", posSteps: "Sit and lean forward, elbows on your knees or a table.\nOr stand and lean your back or arms on a wall.\nDrop your shoulders and loosen your hands.\nPoint a fan at your face if you have one.",
  breathlessWarn: "Use your reliever inhaler the way your plan says. If you are not getting better, or you have a danger sign, get emergency help.",
  better: "I feel better", inhalers: "How to use my inhaler", inhalersSub: "Steps for five common types", inhalerNote: "Inhalers differ. Follow the leaflet in your box, and ask your nurse or pharmacist to watch you use it.",
  i_mdi: "Spray inhaler (puffer)", i_spacer: "Spray inhaler with spacer", i_dpi: "Dry powder inhaler", i_smi: "Soft mist inhaler", i_neb: "Nebuliser",
  is_mdi: "Take off the cap and shake the inhaler.\nSit upright and breathe out gently, away from the inhaler.\nPut the mouthpiece in your mouth and close your lips.\nStart to breathe in slowly, press once, and keep breathing in slowly.\nHold your breath for up to 10 seconds, or as long as is comfortable.\nBreathe out gently. Wait about 30 seconds before another puff.\nIf it contains a steroid, rinse your mouth and spit.",
  is_spacer: "Take off the cap, shake the inhaler and fit it into the spacer.\nBreathe out gently.\nClose your lips around the spacer mouthpiece.\nPress once, then breathe in slowly and deeply.\nHold for up to 10 seconds, or breathe in and out slowly five times.\nWait about 30 seconds, shake, and repeat if you need another puff.\nIf it contains a steroid, rinse your mouth and spit.",
  is_dpi: "Load the dose the way your leaflet shows. Do not shake it after loading.\nBreathe out fully, away from the inhaler. Never blow into it.\nClose your lips around the mouthpiece.\nBreathe in hard, fast and deep.\nHold for up to 10 seconds, or as long as is comfortable.\nBreathe out gently, away from the inhaler. Close it and keep it dry.\nIf it contains a steroid, rinse your mouth and spit.",
  is_smi: "Turn the base the way the arrows show until it clicks.\nOpen the cap.\nBreathe out gently and fully, away from the inhaler.\nClose your lips around the mouthpiece. Do not cover the air holes.\nStart a slow, deep breath, press the button, and keep breathing in slowly.\nHold for up to 10 seconds, or as long as is comfortable.\nClose the cap.",
  is_neb: "Wash your hands and put the medicine in the cup.\nConnect the tube and the mouthpiece or mask.\nSit upright and switch it on.\nBreathe normally until the mist stops.\nIf it contains a steroid, rinse your mouth and wipe your face.\nWash and dry the parts the way your leaflet says.",
  move: "Gentle exercise", moveSub: "No video or internet needed", moveAskFirst: "Please do today's check-in first, so the app can suggest the right amount.", moveRest: "Today is a day to rest, not to exercise. Follow the advice on the Today screen. Start again gently when you are back to usual.", moveYellow: "Today is not your usual day. Only do a little, only if it feels comfortable.",
  moveSafe: "Ask your care team before you start a new exercise, and use your oxygen as prescribed. You should still be able to talk. Stop if you feel chest pain, dizzy or very breathless.",
  moves: "Sit down and stand up from a firm chair\nMarch slowly on the spot, holding a chair\nRise onto your toes, holding a chair\nPush against a wall, arms bent then straight\nLift both arms to shoulder height\nWalk around your home at your own pace",
  moveEach: "Do each one for up to {n} seconds. Rest as long as you need between them. Breathe out on the effort.", moveLog: "Save what I did", minutes: "Minutes", effort: "How did it feel?", e0: "Easy", e1: "Just right", e2: "Too hard", minutesBad: "Please type the minutes, from 1 to 600.",
  // medicines
  medName: "Name (any medicine, type it as on the box)", medDose: "How much (as on the label)", medKind: "What kind?", daily: "Every day", relieverK: "Reliever, only when needed", medTimes: "Times (for example 8:00, 20:30)", timesBad: "Please type times like 8:00, 20:30.", medCount: "Doses left on the counter (optional)", countBad: "Please type a whole number, or leave it empty.", medNeed: "Please type a name.",
  taken: "I took it", takenAt: "Taken", puffs: "puffs", logPuffs: "I took", left: "{n} doses left", low: "Running low. Ask for a new one.", today: "today",
  medDelNote: "Delete this medicine? Its past doses stay in your history.", oldMed: "Deleted medicine",
  // history
  days28: "Last 4 weeks", noCheck: "No check-in", relieverChart: "Reliever puffs per day, last 14 days", entries: "All entries", entriesHint: "Tap any entry to change or delete it.", noEntries: "Nothing here yet.", showMore: "Show more", activity: "Exercise", min: "min",
  // report
  report: "Report for my doctor", reportSub: "One page to show, print or send", rTitle: "COPD diary summary", rPeriod: "Last 30 days", rDays: "Days with a check-in", rZone: "Zone", rCount: "Days", rNot: "Days that were not usual", rRel: "Reliever puffs in total", rRelDays: "Days when reliever was used", rO2: "Oxygen readings (lowest to highest)", rMove: "Minutes of exercise", rMeds: "Medicines", rQ: "My questions", rNone: "None", rNote: "Self-reported by the patient. Zones come from fixed rules, not a diagnosis.", share: "Send or save", print: "Print", made: "Made on",
  // more
  plan: "My plan and contacts", planSub: "Phone numbers and your written plan", name: "My name", careTeam: "Care team name", carePhone: "Care team phone", family: "Family or carer name", familyPhone: "Family or carer phone", o2Limit: "My lowest oxygen limit % (ask your care team)", o2LimitBad: "Please type a number from 70 to 100, or leave it empty.", conditions: "Other illnesses and allergies", planYellow: "What my care team told me to do on a yellow or orange day", planRed: "What my care team told me to do on a red day", planHint: "Copy it word for word from your written plan. The app never suggests medicines or doses.", questions: "Questions for my next visit",
  reminders: "Reminders", remindCheck: "Remind me to check in at (empty = off)", remindMeds: "Medicine reminders use the times you typed for each medicine.", remindPc: "On a Windows PC, reminders only appear while the app is open.", remindWeb: "Reminders do not work in the web version. Use your phone's own alarm or clock app for medicine times.", homeScreen: "Before you start: tap Share, then “Add to Home Screen”, and open Steady Breath from its new icon. Notes made in the browser do not move to the icon.", remindNo: "Notifications are switched off for this app. Turn them on in your device settings.", remindTitle: "Steady Breath", remindBodyCheck: "Time for your daily check-in", remindBodyMed: "Time for your medicine", saved: "Saved",
  display: "Text size, colours and language", textSize: "Text size", t0: "Normal", t1: "Large", t2: "Very large", theme: "Colours", auto: "Automatic", light: "Light", dark: "Dark",
  backup: "Backup and new device", backupSub: "Move your notes between phone, tablet and PC", backupText: "Everything is saved in one small file. Send it to yourself or keep it somewhere safe. Open it on any device with this app.", password: "Password (optional)", passwordHint: "If you use a password, write it down. Nobody can recover it for you.", noLock: "Password protection is not available on this device. Anyone who has the file can read it.", make: "Make a backup file", restore: "Open a backup file", last: "Last backup",
  chooseHow: "There are already notes on this device.", mergeB: "Add the file to my notes", replaceB: "Replace my notes with the file", mergeNote: "If you add, entries you deleted here may come back.", restored: "Done. Your notes are here.", notBackup: "This is not a Steady Breath backup file.", needPassword: "This file has a password. Type it above and open the file again.", wrongPassword: "The password does not match, or the file is damaged.",
  erase: "Erase everything on this device", eraseSure: "Erase all notes, medicines and settings on this device? This cannot be undone.",
  about: "About, safety and privacy", aboutText: "Steady Breath is a diary and a guide to the plan you agreed with your care team. It uses fixed, simple rules. It does not predict flare-ups.\nIt has not been tested in a clinical study and it is not an approved medical device.\nYour notes are stored on this device only. There are no accounts, adverts or tracking. Your own phone backup may include them.", sources: "Rules and tips are based on",
} as const;
export type Strings = { [K in keyof typeof en]: string };
