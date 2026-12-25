# Safety rules (for clinical review)

**Status: not reviewed by a clinician, not tested in patients, not an approved medical device.** The code is in `src/core/assess.ts`; every rule has a test.

| Result | When | Basis |
|---|---|---|
| Red: emergency help | Any danger sign: very breathless at rest, cannot say a sentence, blue/grey/pale lips or skin, confused or very sleepy, chest pain, coughing blood, fever or shaking chills | American Lung Association (ALA) action plan red zone; NHS COPD page |
| Red | Oxygen below the personal limit **and** much more breathless | **Our choice, please review** |
| Red | Oxygen below 85% (and below the personal limit) | **Our choice, please review** |
| Orange: call today | Much more breathless; or oxygen below the limit | ALA; fallback limit 88% from GOLD's definition of low oxygen (SaO₂ < 88%) |
| Orange | Two or more of: breathlessness, more phlegm, changed colour | Classic main flare-up signs; the count is **our choice** |
| Orange | A second non-usual day within two days | ALA: call if symptoms do not improve; timing is **our choice** |
| Orange | A later milder check-in on a day that already had orange or red | **Our choice**: avoids false reassurance |
| Yellow | Any other change from usual | ALA yellow zone |
| Green | Nothing worse than usual | ALA green zone |

The app never names a medicine or dose. It shows the clinician's own plan word for word. A Cochrane review found self-management likely improves quality of life, but the certainty was low, and it studied programmes with professional support, not this app.

## Before giving it to patients
1. A respiratory clinician reviews the rules, inhaler steps and exercises.
2. Clinicians who speak Spanish and Hindi review those translations.
3. Get regulatory advice. Because the app turns symptoms into advice, the EU (MDR Rule 11), UK or US may class it as a medical device.
4. Test it with people who have COPD, including older people and those with poor sight or shaky hands.
