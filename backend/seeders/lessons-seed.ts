/**
 * Programmatic lesson seeder — generates ~1000 business English lessons.
 * Run via: npm run db:seed:lessons
 */
import 'dotenv/config';
import { sequelize, Lesson, Task, Question } from '../src/models';
import { Skill, Level } from '../src/types/enums';

// ─── Content banks ─────────────────────────────────────────────────────────

interface VocabItem {
  word: string;
  sentence: string;   // ___ = blank
  opts: string[];     // opts[0] = correct
  expl: string;       // Ukrainian explanation
  match: string;      // short definition for matching tasks
}

interface GrammarItem {
  text: string;
  opts: string[];     // opts[0] = correct
  expl: string;
}

interface ReadingPassage {
  passage: string;
  questions: Array<{ text: string; opts: string[]; expl: string }>;
}

interface CommItem {
  text: string;
  opts: string[];
  expl: string;
}

// ─── Topic 1: Business Communication ───────────────────────────────────────

const VOCAB_COMM: VocabItem[] = [
  { word: 'agenda', sentence: 'Please distribute the meeting _____ at least one hour in advance.', opts: ['agenda', 'notice', 'bulletin', 'charter'], expl: 'Слово "agenda" (порядок денний) — офіційний перелік питань для обговорення на нараді. Не плутайте з "notice" (повідомлення) чи "schedule" (розклад) — вони мають інший контекст.', match: 'list of topics to be discussed at a meeting' },
  { word: 'concise', sentence: 'Please keep your presentation _____ — no more than ten minutes.', opts: ['concise', 'verbose', 'elaborate', 'lengthy'], expl: '"Concise" (стислий) означає чітко і коротко висловлювати думку. Протилежні за значенням: "verbose" і "lengthy" — багатослівний. У діловому листуванні стислість цінується.', match: 'brief and clear, using few words' },
  { word: 'clarify', sentence: 'Could you _____ what you mean by "immediate action"?', opts: ['clarify', 'obscure', 'confuse', 'ignore'], expl: '"Clarify" (уточнити, роз\'яснити) — зробити щось зрозумілішим. Часто вживається у фразі "Could you clarify...?" під час ділових переговорів.', match: 'to make something clearer or easier to understand' },
  { word: 'agenda', sentence: 'The _____ for today\'s board meeting has been circulated.', opts: ['agenda', 'protocol', 'manifest', 'itinerary'], expl: '"Agenda" використовується саме для ділових нарад. "Itinerary" — маршрут подорожі, "protocol" — дипломатичний протокол.', match: 'written plan of items for a meeting' },
  { word: 'transparent', sentence: 'The company aims to be fully _____ about its financial results.', opts: ['transparent', 'secretive', 'vague', 'indirect'], expl: '"Transparent" (прозорий) означає відкритий і чесний, без приховування інформації. Важлива якість в корпоративному управлінні.', match: 'open and honest, not hiding information' },
  { word: 'assertive', sentence: 'Good managers need to be _____ when communicating expectations.', opts: ['assertive', 'passive', 'aggressive', 'indifferent'], expl: '"Assertive" (наполегливий, впевнений) — висловлювати думки чітко і рішуче, не будучи агресивним. Важлива навичка ділового спілкування.', match: 'confidently expressing one\'s opinions' },
  { word: 'diplomatically', sentence: 'She handled the difficult client situation very _____.', opts: ['diplomatically', 'bluntly', 'harshly', 'carelessly'], expl: '"Diplomatically" (дипломатично) — тактовно і делікатно, зберігаючи добрі стосунки. Вживається коли потрібно вирішити делікатне питання.', match: 'in a tactful and sensitive manner' },
  { word: 'reiterate', sentence: 'Allow me to _____ the key points before we close the meeting.', opts: ['reiterate', 'contradict', 'dismiss', 'omit'], expl: '"Reiterate" (повторити, підкреслити) — сказати щось ще раз для більшої ясності або акценту. Синонім: "repeat" або "restate".', match: 'to say something again for emphasis' },
  { word: 'consensus', sentence: 'The team reached a _____ on the new project timeline.', opts: ['consensus', 'conflict', 'dispute', 'deadlock'], expl: '"Consensus" (консенсус, загальна згода) — думка або рішення, яке підтримує вся група. Важливий результат ділових переговорів.', match: 'general agreement among a group' },
  { word: 'elaborate', sentence: 'Could you _____ on your proposal for the new marketing strategy?', opts: ['elaborate', 'simplify', 'dismiss', 'shorten'], expl: '"Elaborate" (деталізувати) — надати більше деталей або пояснень. Типовий запит на нараді: "Could you elaborate on that?"', match: 'to explain in more detail' },
  { word: 'correspondence', sentence: 'All official _____ should be cc\'d to the legal department.', opts: ['correspondence', 'conversation', 'discussion', 'meeting'], expl: '"Correspondence" (кореспонденція) — офіційне письмове спілкування, зазвичай листи або електронні листи. Використовується у формальних контекстах.', match: 'formal written communication' },
  { word: 'credibility', sentence: 'Using accurate data in reports builds your _____ as an analyst.', opts: ['credibility', 'popularity', 'familiarity', 'humility'], expl: '"Credibility" (довіра, авторитет) — якість бути надійним і заслуговувати довіри. Ключове поняття у діловій репутації.', match: 'the quality of being trusted and believed' },
  { word: 'misunderstanding', sentence: 'The _____ arose because the instructions were not clear enough.', opts: ['misunderstanding', 'agreement', 'clarity', 'resolution'], expl: '"Misunderstanding" (непорозуміння) — помилка у розумінні чогось. У діловому контексті часто є наслідком нечіткої комунікації.', match: 'a failure to understand something correctly' },
  { word: 'proactive', sentence: 'We need _____ team members who identify problems before they escalate.', opts: ['proactive', 'reactive', 'passive', 'indecisive'], expl: '"Proactive" (проактивний) — той, хто діє заздалегідь, не чекаючи проблем. Протилежний термін: "reactive" — реагує на вже існуючі проблеми.', match: 'taking initiative before problems arise' },
  { word: 'summarize', sentence: 'Could someone _____ the main decisions made during the session?', opts: ['summarize', 'expand', 'repeat', 'introduce'], expl: '"Summarize" (підсумовувати) — коротко викласти головні моменти. Відрізняється від "repeat" тим, що передбачає стисле узагальнення, а не повне відтворення.', match: 'to give a brief statement of the main points' },
  { word: 'briefing', sentence: 'All department heads must attend the _____ on the new policy.', opts: ['briefing', 'interview', 'workshop', 'seminar'], expl: '"Briefing" (брифінг, інструктаж) — коротка зустріч, де надається важлива інформація або інструкції. Відрізняється від "seminar" (більший навчальний захід).', match: 'a short meeting to give information or instructions' },
  { word: 'articulate', sentence: 'The CEO gave an _____ speech that inspired the entire team.', opts: ['articulate', 'mumbled', 'unclear', 'hesitant'], expl: '"Articulate" (красномовний, чіткий) — здатний чітко і виразно висловлювати думки. Позитивна характеристика ділового мовлення.', match: 'expressing ideas clearly and effectively' },
  { word: 'receptive', sentence: 'Our manager is always _____ to new ideas from the team.', opts: ['receptive', 'resistant', 'hostile', 'dismissive'], expl: '"Receptive" (сприйнятливий) — відкритий до нових ідей або пропозицій. Важлива якість для ефективного ділового спілкування та командної роботи.', match: 'willing to consider new ideas or suggestions' },
  { word: 'delegate', sentence: 'Effective leaders know how to _____ tasks to their team members.', opts: ['delegate', 'hoard', 'refuse', 'ignore'], expl: '"Delegate" (делегувати) — передавати завдання або повноваження іншим. Ключова навичка управління — не намагатись зробити все самостійно.', match: 'to assign tasks or authority to others' },
  { word: 'minutes', sentence: 'Please send the meeting _____ to all participants by end of day.', opts: ['minutes', 'hours', 'agenda', 'draft'], expl: '"Minutes" (протокол зустрічі) — офіційний письмовий запис того, що обговорювалось на нараді. Не плутайте з "agenda" (план зустрічі, який складається до неї).', match: 'official written record of a meeting' },
];

const GRAMMAR_COMM: GrammarItem[] = [
  { text: 'The report _____ to senior management before the deadline.', opts: ['was submitted', 'submitted', 'has submitted', 'is submitting'], expl: 'Пасивний стан (passive voice) у минулому часі: "was submitted". Використовується коли виконавець дії не є важливим або невідомий. "Submitted" — активна форма, потребує підмета-виконавця.' },
  { text: 'If the client _____ by Friday, we will proceed with the contract.', opts: ['confirms', 'will confirm', 'confirmed', 'would confirm'], expl: 'Перший умовний стан (First Conditional): If + Present Simple → Future Simple ("will"). Використовується для реальних умов і їх наслідків у майбутньому.' },
  { text: 'By the time the director arrives, the team _____ the presentation.', opts: ['will have finished', 'will finish', 'has finished', 'finishes'], expl: 'Future Perfect ("will have finished") вживається для дій, що завершаться до певного моменту в майбутньому. "By the time" — ключовий індикатор цього часу.' },
  { text: 'The budget _____ significantly since last quarter.', opts: ['has increased', 'increased', 'is increasing', 'increases'], expl: 'Present Perfect ("has increased") описує зміну, що відбулась у минулому і має значення зараз. "Since last quarter" підтверджує використання цього часу.' },
  { text: 'All employees are required _____ the compliance training.', opts: ['to complete', 'completing', 'complete', 'completed'], expl: 'Після "required" вживається інфінітив з "to": "required to complete". Це стандартна конструкція в офіційних повідомленнях та нормативних документах.' },
  { text: 'The manager suggested _____ the meeting to next Monday.', opts: ['postponing', 'to postpone', 'postpone', 'postponed'], expl: 'Після "suggested" вживається герундій (-ing форма): "suggested postponing". Порівняйте: після "decided" → інфінітив ("decided to postpone").' },
  { text: 'Neither the CEO nor the board members _____ aware of the issue.', opts: ['were', 'was', 'are', 'is'], expl: 'З конструкцією "neither...nor" дієслово узгоджується з найближчим підметом. "Board members" — множина, тому "were". У минулому часі: "were".' },
  { text: 'The proposal, along with all supporting documents, _____ to the committee.', opts: ['was sent', 'were sent', 'have been sent', 'are sent'], expl: '"Along with" не змінює число підмета. Підмет — "The proposal" (однина), тому "was sent". Це часта граматична пастка в ділових текстах.' },
  { text: 'Had the team communicated better, the project _____ on time.', opts: ['would have been delivered', 'would be delivered', 'will be delivered', 'was delivered'], expl: 'Третій умовний стан (Third Conditional) для нереальних ситуацій у минулому: Had + Past Participle → would have + Past Participle. Відображає жаль про те, що не сталось.' },
  { text: 'She asked whether the invoice _____ processed yet.', opts: ['had been', 'has been', 'was', 'is'], expl: 'У непрямій мові (indirect speech) Present Perfect перетворюється на Past Perfect: "has been" → "had been". Також вживається пасивний стан для безособового контексту.' },
  { text: 'The new policy requires that every employee _____ a certificate.', opts: ['obtain', 'obtains', 'obtained', 'obtaining'], expl: 'Після "requires that" вживається сюб\'юнктив (subjunctive mood): базова форма дієслова без "s" — "obtain", не "obtains". Типово для формальних документів.' },
  { text: 'It is essential that the data _____ before the presentation.', opts: ['be verified', 'is verified', 'was verified', 'will be verified'], expl: 'Після "it is essential that" вживається сюб\'юнктив пасивного стану: "be verified". У розмовній мові часто помилково пишуть "is verified".' },
  { text: 'The department head, together with her assistants, _____ preparing the annual report.', opts: ['is', 'are', 'were', 'have been'], expl: '"Together with" не змінює число підмета. "The department head" — однина, тому "is preparing". Порівняйте з "and": "The head and her assistants are preparing."' },
  { text: 'By this time next year, the company _____ its expansion into Europe.', opts: ['will have completed', 'will complete', 'has completed', 'is completing'], expl: 'Future Perfect ("will have completed") для дій, що завершаться до певного моменту в майбутньому. "By this time next year" — ключовий маркер.' },
  { text: 'She recommended that he _____ the revised version immediately.', opts: ['submit', 'submits', 'submitted', 'submitting'], expl: 'Після "recommended that" → сюб\'юнктив: базова форма дієслова "submit" (без -s). Характерно для офіційних рекомендацій у діловому листуванні.' },
];

const READING_COMM: ReadingPassage[] = [
  {
    passage: 'Dear Mr. Williams,\n\nI am writing to follow up on our meeting last Thursday regarding the proposed merger. As discussed, both parties agreed to conduct a thorough due diligence review before proceeding further. I would appreciate it if you could confirm the timeline for this review at your earliest convenience.\n\nPlease do not hesitate to contact me should you require any additional information.\n\nYours sincerely,\nSarah Chen',
    questions: [
      { text: 'What is the main purpose of this email?', opts: ['To follow up and request a timeline confirmation', 'To cancel a scheduled meeting', 'To introduce a new business proposal', 'To resign from the company'], expl: 'Мета листа — нагадати про попередню зустріч та попросити підтвердження термінів перевірки. "Follow up" означає продовжити обговорення після попереднього контакту.' },
      { text: 'What did both parties agree to do at the meeting?', opts: ['Conduct a due diligence review', 'Sign the merger contract', 'Hire new staff', 'Change the business model'], expl: 'У листі чітко зазначено: "both parties agreed to conduct a thorough due diligence review". "Due diligence" — ретельна перевірка перед укладанням угоди.' },
      { text: 'What does "at your earliest convenience" mean?', opts: ['As soon as possible for you', 'Exactly at 9 AM', 'Within one month', 'Only when convenient for the writer'], expl: '"At your earliest convenience" — ввічливий спосіб попросити відповісти якомога швидше, але не тиснути на адресата. Типовий вираз ділового листування.' },
      { text: 'What tone does this email have?', opts: ['Formal and professional', 'Casual and friendly', 'Urgent and demanding', 'Apologetic and uncertain'], expl: 'Лист формальний: "I am writing to...", "Yours sincerely", "Please do not hesitate" — все це ознаки офіційного стилю ділового листування.' },
      { text: 'Who most likely wrote this email?', opts: ['A business professional involved in a merger', 'A job applicant', 'A customer making a complaint', 'A new employee introducing themselves'], expl: 'Контекст (merger, due diligence, formal language) вказує на ділового фахівця, що веде переговори про злиття компаній.' },
    ],
  },
  {
    passage: 'The quarterly performance review revealed strong results across most departments. Revenue increased by 14% compared to the same period last year, driven primarily by growth in the Asia-Pacific region. However, operating costs also rose by 9%, narrowing the profit margin. The board has directed management to identify cost-saving opportunities without compromising product quality or customer service standards.',
    questions: [
      { text: 'What was the overall financial performance this quarter?', opts: ['Revenue grew but costs also increased', 'Revenue fell significantly', 'Costs decreased while revenue stayed flat', 'Both revenue and costs decreased'], expl: 'Звіт показав зростання доходів (+14%), але й збільшення витрат (+9%). Це призвело до звуження маржі прибутку. Важливо враховувати обидва показники.' },
      { text: 'Where did growth primarily come from?', opts: ['The Asia-Pacific region', 'Europe', 'North America', 'Latin America'], expl: 'Текст прямо вказує: "driven primarily by growth in the Asia-Pacific region". "Driven by" означає спричинений певним фактором.' },
      { text: 'What does "narrowing the profit margin" mean?', opts: ['The difference between revenue and costs became smaller', 'The company lost money', 'Profits increased dramatically', 'The company expanded its product line'], expl: '"Profit margin" — різниця між доходами і витратами у відсотках. "Narrowing" означає зменшення цієї різниці. Якщо витрати ростуть швидше за доходи, маржа звужується.' },
      { text: 'What has the board instructed management to do?', opts: ['Find ways to reduce costs without lowering quality', 'Expand into new markets immediately', 'Reduce the workforce by 10%', 'Increase prices for all products'], expl: 'Рада директорів ("board") дала вказівку знайти можливості для скорочення витрат ("cost-saving opportunities") без шкоди для якості.' },
      { text: 'What word best replaces "compromising" in this context?', opts: ['Reducing', 'Improving', 'Ignoring', 'Analysing'], expl: '"Compromising quality" тут означає "знижувати якість" (reducing quality). Хоча "compromise" може означати компроміс, у цьому контексті — погіршення або загроза чомусь.' },
    ],
  },
];

const COMM_COMM: CommItem[] = [
  { text: 'Which is the most appropriate opening for a formal business email?', opts: ['Dear Mr. Johnson,', 'Hey Johnson!', 'Hi there,', 'To whom it concerns,'], expl: '"Dear Mr. Johnson," — стандартне звернення у формальному листі. "Hey" і "Hi there" — занадто неформальні. "To whom it concerns" вживається тільки коли адресат невідомий.' },
  { text: 'How do you politely disagree in a meeting?', opts: ['I see your point, but I\'d like to suggest an alternative.', 'That\'s completely wrong.', 'I totally disagree with everything you said.', 'No, that won\'t work at all.'], expl: '"I see your point, but..." — дипломатичний спосіб не погодитись, визнаючи думку співрозмовника. Пряма негативна відповідь ("That\'s wrong") є неприйнятною у діловому контексті.' },
  { text: 'How do you ask for clarification professionally?', opts: ['Could you please elaborate on that point?', 'What do you mean? Speak clearly.', 'I don\'t understand anything.', 'Repeat that, please.'], expl: '"Could you please elaborate on that point?" — ввічливе прохання пояснити детальніше. Використання "please" і "could you" робить запит ввічливим і професійним.' },
  { text: 'Which email closing is most appropriate for a formal business letter?', opts: ['Yours sincerely,', 'Cheers,', 'Later,', 'Best wishes (informal)'], expl: '"Yours sincerely," — стандартне закінчення офіційного листа, коли адресат відомий. "Yours faithfully," — коли адресат невідомий. "Cheers" і "Later" — надто неформальні.' },
  { text: 'When presenting in a meeting, which transition phrase is most professional?', opts: ['Moving on to the next point...', 'OK so now...', 'Anyway, next is...', 'Let\'s jump to...'], expl: '"Moving on to the next point" — стандартний перехід між темами у презентації. "OK so now" і "Anyway" — розмовні варіанти, неприйнятні у формальних презентаціях.' },
  { text: 'Your colleague asks if the report is finished. You need more time. What do you say?', opts: ['I\'m still finalising the details. I\'ll send it by 3 PM.', 'Not done yet, obviously.', 'Why are you asking me?', 'I forgot about it completely.'], expl: 'Перший варіант надає конкретний термін і показує прогрес роботи. У діловому спілкуванні важливо не тільки повідомити про затримку, але й запропонувати нові терміни.' },
  { text: 'How do you professionally request an extension on a deadline?', opts: ['Would it be possible to extend the deadline to Friday?', 'I need more time, that\'s all.', 'The deadline is too short, change it.', 'Give me another week.'], expl: '"Would it be possible...?" — ввічливий спосіб попросити про щось, залишаючи рішення за іншою стороною. Така форма показує повагу до рішення адресата.' },
  { text: 'A client is upset about a delay. What is the best professional response?', opts: ['I sincerely apologise for the inconvenience and will update you by tomorrow.', 'It\'s not my fault, the team is slow.', 'These things happen, don\'t worry.', 'You should have contacted us earlier.'], expl: 'Щире вибачення з конкретним планом дій є найпрофесійнішою відповіддю. Звинувачення колег або клієнта є неприйнятним у клієнтських відносинах.' },
  { text: 'Which phrase best introduces your key finding in a presentation?', opts: ['Our data clearly shows that...', 'Like, the numbers are pretty interesting...', 'I guess maybe the results suggest...', 'You won\'t believe what we found...'], expl: '"Our data clearly shows that..." — впевнена, фактична, конкретна фраза для представлення ключових висновків. Уникайте невпевненого "I guess" і неформального "You won\'t believe".' },
  { text: 'How do you end a phone call professionally?', opts: ['Thank you for your time. I\'ll send you a summary shortly.', 'OK bye.', 'That\'s all I needed.', 'Hang up.'], expl: 'Завершення розмови подяковуючи і обіцяючи подальші дії є найпрофесійнішим. Односкладові відповіді такі як "OK bye" є грубими у діловому контексті.' },
  { text: 'You want to confirm understanding. Which phrase is most appropriate?', opts: ['Just to confirm my understanding, you\'d like the report by Wednesday, correct?', 'So you want the report Wednesday or what?', 'I think you said Wednesday, maybe.', 'Wednesday? That\'s the deadline?'], expl: '"Just to confirm my understanding..." — чіткий, ввічливий спосіб перевірити правильність розуміння. Це запобігає непорозумінням і демонструє уважність.' },
  { text: 'Which phrase is appropriate when you need to interrupt politely in a meeting?', opts: ['Sorry to interrupt, but I\'d like to add something relevant.', 'Stop! I have something to say.', 'Wait, wait, wait — listen to me.', 'Be quiet, I have a point.'], expl: '"Sorry to interrupt, but..." — стандартна форма ввічливого переривання. Вона визнає, що переривання може бути незручним, але обґрунтовує необхідність висловитись.' },
  { text: 'A colleague sends a long confusing email. How do you respond professionally?', opts: ['Thank you for your email. To ensure I understand correctly, could you clarify the main action required?', 'Your email makes no sense.', 'I have no idea what you mean.', 'Try to be clearer next time.'], expl: 'Ввічливий запит на уточнення є найпрофесійнішим підходом. Критика або скарга на якість листа є неприйнятною у діловому спілкуванні.' },
  { text: 'How do you professionally decline a meeting invitation?', opts: ['Thank you for the invitation. Unfortunately, I have a prior commitment at that time. Could we reschedule?', 'I\'m busy. No.', 'Not interested.', 'Don\'t schedule meetings on Fridays.'], expl: 'Відмова з вдячністю, поясненням і пропозицією альтернативи — найпрофесійніший підхід. Коротка відмова без пояснення ("I\'m busy. No.") є грубою.' },
  { text: 'Which sentence is most appropriate for starting a business report?', opts: ['This report examines the key factors affecting our market share in Q3.', 'So, the thing is our market share has been going down...', 'I\'m going to talk about market share stuff.', 'You should know that market share went down.'], expl: 'Перший варіант є чітким, об\'єктивним і формальним — відповідає стандарту ділового звіту. Розмовний стиль ("So, the thing is...") неприйнятний у офіційних документах.' },
];

// ─── Topic 2: Finance & Accounting ─────────────────────────────────────────

const VOCAB_FIN: VocabItem[] = [
  { word: 'revenue', sentence: 'Total _____ for the fiscal year exceeded all projections.', opts: ['revenue', 'expense', 'liability', 'deficit'], expl: '"Revenue" (виручка, дохід) — загальна сума грошей, отримана бізнесом від продажу товарів або послуг до вирахування витрат. Не плутайте з "profit" (прибуток після вирахування витрат).', match: 'total income generated by a business' },
  { word: 'expenditure', sentence: 'We need to reduce operational _____ to improve profitability.', opts: ['expenditure', 'income', 'revenue', 'dividend'], expl: '"Expenditure" (витрати, видатки) — загальна сума коштів, витрачених організацією. Синоніми: "spending" або "outgoings". Протилежне: "revenue" або "income".', match: 'the total amount of money spent' },
  { word: 'liquidity', sentence: 'The firm maintained strong _____ to meet short-term obligations.', opts: ['liquidity', 'profitability', 'leverage', 'solvency'], expl: '"Liquidity" (ліквідність) — здатність компанії швидко перетворити активи на готівку для покриття зобов\'язань. Висока ліквідність означає фінансову стабільність у короткостроковій перспективі.', match: 'ability to convert assets to cash quickly' },
  { word: 'deficit', sentence: 'The government announced a budget _____ of five billion dollars.', opts: ['deficit', 'surplus', 'profit', 'equity'], expl: '"Deficit" (дефіцит) — перевищення витрат над доходами. Протилежне: "surplus" (профіцит) — коли доходи перевищують витрати. Часто вживається у контексті державного бюджету.', match: 'when spending exceeds income' },
  { word: 'dividend', sentence: 'Shareholders received a quarterly _____ of $2.50 per share.', opts: ['dividend', 'salary', 'bonus', 'commission'], expl: '"Dividend" (дивіденд) — частина прибутку компанії, що виплачується акціонерам. Розмір залежить від кількості акцій. Відрізняється від "salary" (зарплата) та "bonus" (премія).', match: 'a portion of profit paid to shareholders' },
  { word: 'depreciation', sentence: 'The machinery\'s value is subject to annual _____ of 15%.', opts: ['depreciation', 'appreciation', 'inflation', 'valuation'], expl: '"Depreciation" (амортизація, знецінення) — поступове зменшення вартості активу з часом. Протилежне: "appreciation" (зростання вартості). Важливий показник у фінансовій звітності.', match: 'gradual reduction in value of an asset over time' },
  { word: 'equity', sentence: 'The startup raised funding by selling _____ to investors.', opts: ['equity', 'debt', 'credit', 'loan'], expl: '"Equity" (власний капітал, акції) — частка власності в компанії. Продаючи equity, компанія отримує кошти в обмін на частку власності. Відрізняється від "debt" (позиковий капітал).', match: 'ownership share or stake in a company' },
  { word: 'forecast', sentence: 'The finance team prepared a detailed _____ for the next three years.', opts: ['forecast', 'review', 'audit', 'statement'], expl: '"Forecast" (прогноз) — оцінка майбутніх фінансових показників на основі поточних даних і тенденцій. Відрізняється від "audit" (перевірка минулих даних).', match: 'a prediction of future financial performance' },
  { word: 'liability', sentence: 'Long-term _____ include loans that must be repaid over several years.', opts: ['liability', 'asset', 'equity', 'revenue'], expl: '"Liability" (зобов\'язання, борг) — фінансовий обов\'язок або борг компанії. Протилежне: "asset" (актив). У балансі: Assets = Liabilities + Equity.', match: 'a financial obligation or debt owed' },
  { word: 'amortization', sentence: 'The loan _____ schedule shows monthly payment breakdowns.', opts: ['amortization', 'depreciation', 'valuation', 'taxation'], expl: '"Amortization" (амортизація позики) — поступове погашення боргу через регулярні платежі. Відрізняється від "depreciation" (знецінення матеріальних активів). Вживається для нематеріальних активів і позик.', match: 'gradual repayment of debt through scheduled payments' },
  { word: 'collateral', sentence: 'The bank required property as _____ for the business loan.', opts: ['collateral', 'premium', 'equity', 'dividend'], expl: '"Collateral" (застава) — майно або активи, що надаються банку як гарантія повернення кредиту. Якщо позичальник не може повернути кредит, банк отримує заставу.', match: 'assets pledged to secure a loan' },
  { word: 'overheads', sentence: 'Rent, utilities, and salaries are all examples of company _____.', opts: ['overheads', 'revenues', 'profits', 'dividends'], expl: '"Overheads" (накладні витрати) — постійні витрати компанії, не пов\'язані безпосередньо з виробництвом конкретного продукту: оренда, комунальні послуги, зарплати адміністрації.', match: 'fixed ongoing costs of running a business' },
  { word: 'audit', sentence: 'An external _____ confirmed that the accounts were accurate.', opts: ['audit', 'estimate', 'forecast', 'valuation'], expl: '"Audit" (аудит) — офіційна перевірка фінансових записів компанії незалежним аудитором. Мета — підтвердити точність і законність фінансової звітності.', match: 'official examination of financial records' },
  { word: 'cash flow', sentence: 'Positive _____ is essential for a business to pay its bills on time.', opts: ['cash flow', 'gross profit', 'net income', 'book value'], expl: '"Cash flow" (грошовий потік) — рух грошей у компанію і з компанії. Позитивний потік означає, що надходжень більше, ніж витрат. Ключовий показник фінансового здоров\'я.', match: 'movement of money in and out of a business' },
  { word: 'balance sheet', sentence: 'The _____ shows the company\'s assets, liabilities, and equity.', opts: ['balance sheet', 'income statement', 'cash flow report', 'tax return'], expl: '"Balance sheet" (баланс) — фінансовий документ, що відображає активи, зобов\'язання та власний капітал на певну дату. Формула: Assets = Liabilities + Equity.', match: 'financial statement showing assets and liabilities' },
];

const GRAMMAR_FIN: GrammarItem[] = [
  { text: 'The annual accounts _____ by an independent firm every year.', opts: ['are audited', 'audit', 'auditing', 'audits'], expl: 'Пасивний стан у теперішньому часі (Present Simple Passive): "are audited". "By an independent firm" підтверджує пасивний стан. Підмет "The annual accounts" отримує дію, а не виконує її.' },
  { text: 'If the company _____ the loan on time, the interest rate will increase.', opts: ['does not repay', 'will not repay', 'had not repaid', 'did not repay'], expl: 'Перший умовний стан (First Conditional): If + Present Simple → Future Simple. "Does not repay" — правильна форма для реальної умови в майбутньому.' },
  { text: 'The merger _____ completed by the end of the financial year.', opts: ['will be', 'is', 'was', 'has been'], expl: 'Future Simple Passive ("will be completed") для запланованої майбутньої події. "By the end of the financial year" вказує на майбутній момент завершення.' },
  { text: 'The CFO presented the budget, _____ had been approved by the board.', opts: ['which', 'who', 'that', 'what'], expl: '"Which" вводить визначальне підрядне речення, що відноситься до речі ("the budget"). "Who" — для людей. "That" можна використовувати без ком, але "which" коректніше з комами у відокремленому реченні.' },
  { text: 'The company\'s profits _____ dramatically over the past five years.', opts: ['have grown', 'grew', 'are growing', 'had grown'], expl: 'Present Perfect ("have grown") підкреслює результат дії, що відбувалась упродовж певного часу і актуальна зараз. "Over the past five years" — ключовий маркер.' },
  { text: 'It is important that every department _____ within its allocated budget.', opts: ['operate', 'operates', 'operating', 'will operate'], expl: 'Після "it is important that" — сюб\'юнктив: базова форма дієслова "operate" (без -s). Це офіційна граматична конструкція у корпоративних документах.' },
  { text: 'The quarterly report showed that sales _____ by 20% compared to the previous year.', opts: ['had increased', 'have increased', 'increased', 'were increased'], expl: 'У підрядному реченні після "showed that" (минулий час) вживається Past Perfect ("had increased") для дії, що відбулась ще раніше. "Increased" також можливе, але менш точне.' },
  { text: 'Neither the profit margin nor the revenue figures _____ in line with projections.', opts: ['were', 'was', 'are', 'is'], expl: 'З "neither...nor" дієслово узгоджується з найближчим підметом. "Revenue figures" (множина) → "were". Якби другим підметом було однинне слово, вжили б "was".' },
];

const READING_FIN: ReadingPassage[] = [
  {
    passage: 'ABC Corporation reported a 23% increase in net profit for the third quarter, driven by strong performance in its technology division. However, analysts noted that gross revenue grew by only 8%, suggesting improved cost management rather than genuine top-line growth. The board announced a special dividend of $1.20 per share and confirmed plans to invest $50 million in expanding operations in Southeast Asia.',
    questions: [
      { text: 'What was the main driver of ABC Corporation\'s profit increase?', opts: ['Strong performance in the technology division', 'Increased revenue across all divisions', 'A reduction in staff costs', 'A new government contract'], expl: 'Текст прямо вказує: "driven by strong performance in its technology division". "Driven by" — спричинений, завдяки.' },
      { text: 'What does the analysts\' comment suggest?', opts: ['Profits rose mainly due to cost reduction, not revenue growth', 'Revenue and profits grew equally', 'The company overstated its profits', 'Growth came from all regions equally'], expl: 'Аналітики зазначають, що дохід зріс лише на 8%, тоді як прибуток — на 23%. Це означає, що покращення відбулось завдяки управлінню витратами, а не зростанню продажів.' },
      { text: 'What does "top-line growth" refer to?', opts: ['Growth in total revenue', 'Growth in net profit', 'Growth in share price', 'Growth in employee numbers'], expl: '"Top-line growth" — це зростання загального доходу (revenue), що є першим рядком у звіті про прибутки та збитки. "Bottom-line" — чистий прибуток (net profit).' },
      { text: 'What did the board announce regarding shareholders?', opts: ['A special dividend of $1.20 per share', 'A share buyback programme', 'Cancellation of regular dividends', 'An increase in share price'], expl: 'Правління оголосило спеціальний дивіденд у розмірі $1.20 за акцію. Це разовий платіж на додаток до звичайних дивідендів.' },
      { text: 'What are the company\'s expansion plans?', opts: ['Invest $50 million in Southeast Asia', 'Open offices in Europe', 'Acquire a competitor', 'Reduce operations in Asia'], expl: 'Текст чітко говорить про інвестиції у розмірі $50 млн у розширення операцій у Південно-Східній Азії.' },
    ],
  },
];

const COMM_FIN: CommItem[] = [
  { text: 'A client asks about payment terms. Which response is most professional?', opts: ['Our standard terms are net 30 days from invoice date. However, we can discuss alternatives if needed.', 'Pay within a month.', 'We need the money by the end of the month, no exceptions.', 'It depends — when can you pay?'], expl: '"Net 30 days from invoice date" — стандартний фінансовий термін, що означає оплату протягом 30 днів з дати виставлення рахунку. Конкретна відповідь з відкритістю до переговорів є найпрофесійнішою.' },
  { text: 'How do you professionally ask for an overdue payment?', opts: ['I wanted to follow up on invoice #1234, which was due on 1st June. Could you please advise on the payment status?', 'Where is my money?', 'You haven\'t paid yet. Pay immediately.', 'Our invoice is very overdue. This is unacceptable.'], expl: 'Ввічливий запит з посиланням на конкретний номер рахунку і терміном оплати є найпрофесійнішим. Агресивний тон може пошкодити ділові відносини.' },
  { text: 'A colleague asks what "EBITDA" stands for. How do you explain it most clearly?', opts: ['Earnings Before Interest, Taxes, Depreciation, and Amortisation — a measure of core operating profitability.', 'It\'s just a profit number companies use.', 'A complex accounting term you wouldn\'t understand.', 'It\'s confidential financial data.'], expl: 'EBITDA — Earnings Before Interest, Taxes, Depreciation, and Amortisation. Показник операційної прибутковості без впливу фінансової структури та бухгалтерських відрахувань. Чітке пояснення з розшифровкою акроніму є найпрофесійнішим.' },
  { text: 'You need to present a budget overrun to your manager. What do you say?', opts: ['We\'ve exceeded the Q3 budget by 12% due to unplanned equipment costs. I\'d like to discuss options for Q4 mitigation.', 'The budget is over because things cost more.', 'It\'s not my fault — prices went up.', 'Can we increase the budget? We spent too much.'], expl: 'Конкретне пояснення причини перевитрат і пропозиція обговорити рішення є найпрофесійнішим підходом. Перекладання провини є неприйнятним.' },
  { text: 'Which phrase correctly introduces a financial projection?', opts: ['Based on current trends, we project revenue of $2.4 million for Q4.', 'I think maybe we might make around two million in Q4.', 'Revenue will be two million, probably.', 'Numbers are looking OK for next quarter.'], expl: '"Based on current trends, we project..." — чіткий, упевнений і конкретний спосіб представити прогноз. Невпевнені слова ("maybe", "probably") знижують довіру до прогнозу.' },
];

// ─── Topic 3: Human Resources ───────────────────────────────────────────────

const VOCAB_HR: VocabItem[] = [
  { word: 'recruitment', sentence: 'The _____ process for senior positions can take up to three months.', opts: ['recruitment', 'dismissal', 'retention', 'evaluation'], expl: '"Recruitment" (рекрутинг, підбір персоналу) — процес пошуку, залучення та відбору кандидатів на посади. Відрізняється від "retention" (утримання) — збереження існуючих працівників.', match: 'the process of finding and hiring new employees' },
  { word: 'onboarding', sentence: 'A structured _____ programme helps new hires become productive faster.', opts: ['onboarding', 'offboarding', 'training', 'evaluation'], expl: '"Onboarding" (адаптація нових співробітників) — процес інтеграції нового працівника в компанію. Включає ознайомлення з культурою, правилами та обов\'язками.', match: 'process of integrating a new employee into a company' },
  { word: 'appraisal', sentence: 'Her annual performance _____ highlighted both strengths and areas for development.', opts: ['appraisal', 'dismissal', 'contract', 'interview'], expl: '"Appraisal" (оцінка ефективності) — формальна оцінка роботи співробітника, зазвичай щорічна. Синонім: "performance review". Включає обговорення досягнень і цілей.', match: 'formal evaluation of an employee\'s performance' },
  { word: 'redundancy', sentence: 'Twenty employees faced _____ when the factory closed its doors.', opts: ['redundancy', 'promotion', 'transfer', 'onboarding'], expl: '"Redundancy" (скорочення, звільнення з економічних причин) — ситуація, коли посада більше не потрібна компанії через реструктуризацію або скорочення. Не є результатом провини працівника.', match: 'dismissal because a job is no longer needed' },
  { word: 'grievance', sentence: 'The employee filed a formal _____ regarding workplace discrimination.', opts: ['grievance', 'bonus', 'promotion', 'contract'], expl: '"Grievance" (скарга, претензія) — офіційна скарга працівника на умови праці, поведінку або несправедливе ставлення. Компанії повинні мати процедуру розгляду grievances.', match: 'a formal complaint made by an employee' },
  { word: 'retention', sentence: 'High salary and career growth opportunities improve employee _____.', opts: ['retention', 'recruitment', 'termination', 'evaluation'], expl: '"Retention" (утримання персоналу) — здатність компанії зберігати своїх працівників. Висока плинність кадрів (turnover) — протилежна проблема, яку намагаються вирішити через retention.', match: 'keeping employees from leaving the company' },
  { word: 'incentive', sentence: 'A performance-based _____ motivates employees to exceed their targets.', opts: ['incentive', 'penalty', 'deduction', 'grievance'], expl: '"Incentive" (стимул, заохочення) — щось, що мотивує людей до кращої роботи: бонус, премія, визнання. Протилежне: "penalty" (штраф) або "deduction" (відрахування).', match: 'a reward that motivates better performance' },
  { word: 'succession', sentence: 'The _____ plan ensures leadership continuity when executives leave.', opts: ['succession', 'performance', 'redundancy', 'induction'], expl: '"Succession planning" (планування наступності) — підготовка наступника для ключових посад. Забезпечує безперебійну роботу організації при зміні керівництва.', match: 'planning for replacement of key leaders' },
  { word: 'turnover', sentence: 'High staff _____ is costly because of frequent recruitment and training.', opts: ['turnover', 'overtime', 'retention', 'satisfaction'], expl: '"Staff turnover" (плинність кадрів) — показник, що вимірює, скільки працівників залишає компанію за певний період. Висока плинність збільшує витрати на рекрутинг.', match: 'the rate at which employees leave and are replaced' },
  { word: 'mediation', sentence: 'The HR manager proposed _____ to resolve the conflict between departments.', opts: ['mediation', 'litigation', 'promotion', 'dismissal'], expl: '"Mediation" (медіація, посередництво) — процес розв\'язання конфлікту за допомогою нейтрального посередника. Альтернатива судовому розгляду ("litigation") у трудових суперечках.', match: 'resolving conflicts using a neutral third party' },
];

const GRAMMAR_HR: GrammarItem[] = [
  { text: 'All new employees _____ to complete the orientation programme within their first week.', opts: ['are required', 'require', 'requiring', 'required'], expl: 'Пасивний стан у теперішньому часі: "are required to complete". "All new employees" є об\'єктом вимоги, а не її ініціатором. Конструкція "be required to + infinitive" є стандартною в HR документах.' },
  { text: 'The applicant _____ for the position if she had more relevant experience.', opts: ['would qualify', 'will qualify', 'qualifies', 'qualified'], expl: 'Другий умовний стан (Second Conditional): If + Past Simple → would + base verb. Умова нереальна (в неї немає достатнього досвіду), тому "would qualify".' },
  { text: 'The HR department is currently _____ candidates for the regional manager role.', opts: ['interviewing', 'interviewed', 'interview', 'interviews'], expl: 'Present Continuous ("is currently interviewing") описує дію, що відбувається прямо зараз або у цей період. "Currently" підтверджує вживання цього часу.' },
  { text: 'The performance review showed that the employee _____ consistently above target.', opts: ['had performed', 'performed', 'was performing', 'has performed'], expl: 'У підрядному реченні після "showed that" Past Perfect ("had performed") точніше передає послідовність: спершу виконував роботу, потім відбулась перевірка. "Performed" також прийнятне.' },
  { text: 'Staff _____ told about the restructuring until the board had made its decision.', opts: ['were not', 'was not', 'have not been', 'did not'], expl: 'Пасивний стан у минулому: "were not told". "Staff" у британському варіанті англійської може бути у множині. Конструкція "tell someone about something" → пасив "be told about".' },
];

const READING_HR: ReadingPassage[] = [
  {
    passage: 'A recent study found that companies with strong employee engagement programmes report 21% higher profitability and 41% lower absenteeism. Employee engagement refers to the emotional commitment an employee has to their organisation and its goals. Key drivers include clear communication from leadership, opportunities for professional development, recognition of achievements, and a supportive work environment. Organisations that invest in engagement initiatives consistently outperform those that do not.',
    questions: [
      { text: 'What does the study suggest about engaged employees?', opts: ['They contribute to higher profits and lower absenteeism', 'They require more supervision', 'They tend to leave companies more frequently', 'They prefer remote work environments'], expl: 'Дослідження показало, що залучені (engaged) співробітники приносять на 21% більший прибуток і на 41% менше пропусків. Обидва показники — позитивні наслідки залучення.' },
      { text: 'What does "employee engagement" mean?', opts: ['Emotional commitment to the organisation and its goals', 'The number of hours worked per week', 'Satisfaction with salary', 'Participation in company social events'], expl: '"Employee engagement" — це емоційна відданість співробітника організації та її цілям. Це глибше поняття, ніж просто задоволення від роботи ("job satisfaction").' },
      { text: 'Which of the following is mentioned as a driver of engagement?', opts: ['Recognition of achievements', 'Competitive salary only', 'Flexible working hours', 'Free meals at work'], expl: 'Текст перераховує: чітка комунікація, можливості розвитку, визнання досягнень, підтримуюче середовище. Визнання досягнень ("recognition of achievements") прямо вказано.' },
      { text: 'What does "absenteeism" mean?', opts: ['Frequent absence from work', 'Working overtime regularly', 'Being present at all meetings', 'Taking too many breaks'], expl: '"Absenteeism" (абсентеїзм) — систематична відсутність на роботі без поважних причин. Це серйозна HR-проблема, яка знижує продуктивність.' },
      { text: 'What is the main conclusion of the passage?', opts: ['Investing in employee engagement is financially beneficial', 'Engagement programmes are too expensive', 'Only large companies benefit from engagement', 'Employee engagement is mainly about salary'], expl: 'Головний висновок: компанії, що інвестують у залучення співробітників, стабільно перевершують конкурентів. "Consistently outperform" — стабільно показують кращі результати.' },
    ],
  },
];

const COMM_HR: CommItem[] = [
  { text: 'How do you professionally tell a candidate they were not selected?', opts: ['Thank you for your interest. After careful consideration, we have selected another candidate. We encourage you to apply for future positions.', 'You didn\'t get the job.', 'We found someone better.', 'Your application was unsuccessful. Goodbye.'], expl: 'Лист відмови повинен бути ввічливим, конкретним і залишати позитивне враження. Пряма або образлива відмова шкодить репутації роботодавця.' },
  { text: 'An employee wants to discuss a salary increase. How should they begin?', opts: ['I\'d like to schedule a meeting to discuss my compensation in light of my recent performance.', 'I want more money.', 'Everyone else earns more than me.', 'I deserve a raise immediately.'], expl: 'Посилання на результати роботи і прохання про зустріч — найпрофесійніший підхід. Вимоги або порівняння з іншими є неефективними тактиками переговорів.' },
  { text: 'How do you give constructive feedback to an underperforming employee?', opts: ['I\'ve noticed some areas where we can improve. Let\'s work together on a development plan.', 'You are performing badly.', 'Your work is never good enough.', 'You should be doing better.'], expl: 'Конструктивний зворотній зв\'язок фокусується на конкретних покращеннях і пропонує підтримку. Критика без конструктиву знижує мотивацію і може створити юридичні ризики.' },
  { text: 'A new employee seems confused about their role. What is the best approach?', opts: ['Schedule a meeting to clarify expectations and provide a written overview of their responsibilities.', 'Tell them to figure it out themselves.', 'Send a long email with all company policies.', 'Ask other employees to explain.'], expl: 'Структурований підхід з особистою зустріччю і письмовим описом обов\'язків є найефективнішим для онбордингу нових співробітників.' },
];

// ─── Topic 4: Marketing & Sales ─────────────────────────────────────────────

const VOCAB_MKT: VocabItem[] = [
  { word: 'campaign', sentence: 'The advertising _____ increased brand awareness by 40% in six months.', opts: ['campaign', 'contract', 'agenda', 'budget'], expl: '"Campaign" (кампанія) — скоординована серія заходів для досягнення маркетингової мети. Вживається у контексті реклами, PR, продажів. "Advertising campaign" — рекламна кампанія.', match: 'a coordinated series of marketing activities' },
  { word: 'brand awareness', sentence: 'Social media significantly boosts _____ among younger audiences.', opts: ['brand awareness', 'product quality', 'staff motivation', 'cost reduction'], expl: '"Brand awareness" (впізнаваність бренду) — ступінь, до якого споживачі знають і розпізнають бренд. Один з ключових показників маркетингової ефективності.', match: 'how well consumers recognise a brand' },
  { word: 'target audience', sentence: 'Research shows our _____ consists mainly of professionals aged 30-45.', opts: ['target audience', 'focus group', 'customer base', 'market share'], expl: '"Target audience" (цільова аудиторія) — конкретна група людей, для якої розроблено маркетингове повідомлення або продукт. Чітке розуміння ЦА є основою маркетингової стратегії.', match: 'the specific group a product or message is aimed at' },
  { word: 'conversion rate', sentence: 'Our website\'s _____ improved after we redesigned the checkout process.', opts: ['conversion rate', 'bounce rate', 'click-through rate', 'open rate'], expl: '"Conversion rate" (конверсія) — відсоток відвідувачів, які виконали бажану дію (покупку, реєстрацію). Вищий показник — ефективніший маркетинг. "Bounce rate" — відсоток тих, хто пішов одразу.', match: 'percentage of visitors who complete a desired action' },
  { word: 'value proposition', sentence: 'Our _____ focuses on quality, reliability, and exceptional customer support.', opts: ['value proposition', 'marketing budget', 'profit margin', 'sales target'], expl: '"Value proposition" (ціннісна пропозиція) — чітке пояснення, яку цінність продукт або послуга надає клієнту. Відповідає на питання: "Чому клієнт повинен вибрати нас?"', match: 'a statement of why customers should choose your product' },
  { word: 'lead generation', sentence: 'Content marketing has become a key tool for _____ in the industry.', opts: ['lead generation', 'brand positioning', 'cost reduction', 'staff training'], expl: '"Lead generation" (залучення потенційних клієнтів) — процес привернення та ідентифікації потенційних покупців. "Lead" — потенційний клієнт, що виявив інтерес до продукту.', match: 'attracting potential customers for a business' },
  { word: 'market penetration', sentence: 'Lower pricing is one strategy for achieving rapid _____ in new regions.', opts: ['market penetration', 'brand extension', 'product launch', 'cost optimisation'], expl: '"Market penetration" (проникнення на ринок) — ступінь, до якого продукт охоплює потенційний ринок. Стратегія проникнення часто включає зниження ціни для залучення нових клієнтів.', match: 'the extent to which a product reaches its potential market' },
  { word: 'customer acquisition', sentence: 'Referral programmes significantly reduce the cost of _____.', opts: ['customer acquisition', 'product development', 'staff retention', 'budget forecasting'], expl: '"Customer acquisition" (залучення клієнтів) — процес отримання нових клієнтів. "Cost of customer acquisition" (CAC) — витрати на залучення одного клієнта. Знизити CAC — ключова маркетингова мета.', match: 'the process of gaining new customers' },
];

const GRAMMAR_MKT: GrammarItem[] = [
  { text: 'The new product _____ officially next spring at the international trade fair.', opts: ['will be launched', 'launches', 'was launched', 'is launching'], expl: 'Future Passive ("will be launched") для запланованої майбутньої події. "Officially" та "next spring" підтверджують майбутній час. Пасивний стан вживається, коли не вказується виконавець.' },
  { text: 'Our marketing team _____ on the new campaign for the past three months.', opts: ['has been working', 'worked', 'is working', 'had worked'], expl: 'Present Perfect Continuous ("has been working") для тривалої дії, що почалась у минулому і продовжується зараз. "For the past three months" — ключовий індикатор.' },
  { text: 'The survey revealed that customers _____ for better after-sales support.', opts: ['were looking', 'look', 'have looked', 'are looking'], expl: 'У підрядному реченні після "revealed that" вживається Past Continuous ("were looking") для дії, що тривала у певний момент минулого. Або Past Simple "looked" для загального факту.' },
  { text: 'Sales figures for the North region are significantly higher than _____ for the South.', opts: ['those', 'that', 'these', 'ones'], expl: '"Those" замінює множинне іменник "figures" у порівняльній конструкції. "Those for the South" = "the figures for the South". Вживається для уникнення повторення.' },
  { text: 'Had the team invested in digital marketing earlier, they _____ greater market share.', opts: ['would have achieved', 'would achieve', 'will achieve', 'achieved'], expl: 'Третій умовний стан (Third Conditional): Had + Past Participle → would have + Past Participle. Нереальна ситуація в минулому — можливість, яку було упущено.' },
];

const READING_MKT: ReadingPassage[] = [
  {
    passage: 'Consumer behaviour research indicates a significant shift in purchasing patterns over the last decade. Customers increasingly rely on peer reviews and social proof before making purchasing decisions, with 87% of consumers reading online reviews for local businesses. This trend has forced companies to actively manage their online reputation. Brands that respond promptly and professionally to customer reviews — both positive and negative — demonstrate accountability and build long-term trust.',
    questions: [
      { text: 'What major change in consumer behaviour does the passage describe?', opts: ['Greater reliance on peer reviews before purchasing', 'Preference for in-store shopping over online', 'Decreased importance of brand reputation', 'Shift towards cheaper products'], expl: 'Головна зміна: споживачі все більше покладаються на відгуки однолітків ("peer reviews and social proof") перед покупкою. Це фундаментально змінило маркетингові стратегії.' },
      { text: 'What percentage of consumers read online reviews?', opts: ['87%', '78%', '98%', '50%'], expl: 'Текст прямо вказує: "87% of consumers reading online reviews for local businesses". Конкретна цифра підкреслює масштаб цього тренду.' },
      { text: 'What does "social proof" mean in this context?', opts: ['Evidence that others have had positive experiences with a product', 'Official government endorsement of a product', 'Social media advertising', 'Proof of charitable activity'], expl: '"Social proof" — психологічне явище, коли люди орієнтуються на досвід інших при прийнятті рішень. Відгуки, рейтинги, рекомендації — всі форми "social proof".' },
      { text: 'Why must companies actively manage their online reputation?', opts: ['Because consumer decisions are heavily influenced by online reviews', 'Because the government requires it', 'Because competitors will use their reviews against them', 'Because social media is free advertising'], expl: 'Оскільки 87% споживачів читають відгуки, репутація компанії в мережі безпосередньо впливає на рішення про покупку. Неуправлювана репутація може відштовхнути клієнтів.' },
      { text: 'What does responding to reviews demonstrate, according to the passage?', opts: ['Accountability and builds trust', 'A desire to increase prices', 'That the company has many employees', 'Willingness to offer discounts'], expl: 'Текст: "demonstrate accountability and build long-term trust". "Accountability" (відповідальність) — готовність компанії визнавати і вирішувати проблеми клієнтів.' },
    ],
  },
];

const COMM_MKT: CommItem[] = [
  { text: 'You are pitching a product. Which opening is most compelling?', opts: ['Imagine increasing your team\'s productivity by 30% — without hiring anyone new.', 'Our product is very good and affordable.', 'We sell software that helps companies.', 'Let me tell you about our company history first.'], expl: 'Відкриття з конкретною вигодою і сценарієм ("Imagine...") захоплює увагу. Починати з опису продукту або історії компанії менш ефективно, ніж одразу говорити про цінність для клієнта.' },
  { text: 'A prospect says: "Your price is too high." How do you respond professionally?', opts: ['I understand your concern. Let me walk you through the long-term value and return on investment.', 'We can\'t lower the price at all.', 'Our competitors are even more expensive.', 'Well, quality costs money.'], expl: 'Визнання заперечення і перефокусування на цінність ("return on investment") є класичною технікою продажів. Оборонна реакція або порівняння з конкурентами менш ефективні.' },
  { text: 'How do you professionally ask a satisfied customer for a referral?', opts: ['We\'re delighted you\'re happy with our service. Would you be comfortable recommending us to colleagues?', 'Tell your friends about us.', 'Can you give us some new clients?', 'We need referrals — do you know anyone?'], expl: 'Ввічливе прохання після підтвердження задоволення клієнта є найефективнішою технікою. "Would you be comfortable..." — питання, що поважає вибір клієнта.' },
];

// ─── Topic 5: Project Management ────────────────────────────────────────────

const VOCAB_PM: VocabItem[] = [
  { word: 'milestone', sentence: 'Completing the prototype is a critical _____ in our product development.', opts: ['milestone', 'deadline', 'objective', 'benchmark'], expl: '"Milestone" (ключовий етап, веха) — значна подія або досягнення у ході проекту, що відзначає важливий момент прогресу. Відрізняється від "deadline" (кінцевий термін).', match: 'a significant event marking progress in a project' },
  { word: 'deliverable', sentence: 'The final _____ for this phase is a completed feasibility report.', opts: ['deliverable', 'stakeholder', 'milestone', 'resource'], expl: '"Deliverable" (результат, продукт) — конкретний вихідний продукт або результат, який повинен бути надан до певного терміну. Чітке визначення deliverables — основа управління проектом.', match: 'a specific output that must be completed and delivered' },
  { word: 'stakeholder', sentence: 'All _____ must be consulted before finalising the project scope.', opts: ['stakeholders', 'contractors', 'employees', 'managers'], expl: '"Stakeholder" (зацікавлена сторона) — будь-яка особа або організація, що має інтерес у результатах проекту або може бути ними зачеплена. Включає клієнтів, інвесторів, команду.', match: 'anyone with an interest in a project\'s outcome' },
  { word: 'scope creep', sentence: 'Uncontrolled _____ added three months to the project timeline.', opts: ['scope creep', 'risk management', 'resource planning', 'milestone tracking'], expl: '"Scope creep" (розростання масштабу) — неконтрольоване розширення вимог або обсягу проекту без відповідного коригування термінів і бюджету. Одна з головних причин зриву проектів.', match: 'uncontrolled expansion of a project\'s scope' },
  { word: 'contingency plan', sentence: 'Always have a _____ ready in case the primary approach fails.', opts: ['contingency plan', 'project charter', 'risk assessment', 'Gantt chart'], expl: '"Contingency plan" (план на непередбачений випадок) — альтернативний план дій на випадок, якщо основний план не спрацює. Частина управління ризиками в проектному менеджменті.', match: 'a backup plan for when things go wrong' },
  { word: 'critical path', sentence: 'Any delay on the _____ will push back the entire project completion date.', opts: ['critical path', 'work breakdown', 'project scope', 'risk register'], expl: '"Critical path" (критичний шлях) — найдовша послідовність залежних завдань, що визначає мінімальний час завершення проекту. Затримка на критичному шляху затримує весь проект.', match: 'the longest sequence of tasks determining project duration' },
  { word: 'sprint', sentence: 'In Agile methodology, a _____ is a short development cycle lasting two weeks.', opts: ['sprint', 'milestone', 'deadline', 'checkpoint'], expl: '"Sprint" (спринт) — короткий, фіксований часовий відрізок (зазвичай 1-4 тижні) в Agile-методології, протягом якого команда виконує певний обсяг роботи.', match: 'a short fixed period of work in Agile methodology' },
  { word: 'risk register', sentence: 'The project manager maintained a _____ to track potential threats.', opts: ['risk register', 'progress report', 'Gantt chart', 'budget plan'], expl: '"Risk register" (реєстр ризиків) — документ, що фіксує всі виявлені ризики, їх ймовірність, вплив і плани реагування. Ключовий інструмент управління ризиками в проекті.', match: 'a document tracking all identified project risks' },
];

const GRAMMAR_PM: GrammarItem[] = [
  { text: 'The project _____ as scheduled if the client approves the revised budget.', opts: ['will proceed', 'proceeds', 'would proceed', 'has proceeded'], expl: 'Перший умовний стан: If + Present Simple → Future Simple. "If the client approves" → "will proceed". Реальна, очікувана умова в майбутньому.' },
  { text: 'The team leader asked the developers _____ the code by the end of the week.', opts: ['to review', 'reviewing', 'reviewed', 'review'], expl: 'Після "asked someone" вживається інфінітив з "to": "asked the developers to review". Це стандартна конструкція для звітування про доручення в проектному управлінні.' },
  { text: 'By the project deadline, the team _____ every deliverable to the client.', opts: ['will have submitted', 'will submit', 'has submitted', 'submits'], expl: 'Future Perfect для дій, що завершаться до певного моменту: "will have submitted". "By the project deadline" — ключовий маркер Future Perfect.' },
  { text: 'Despite the delays, the project _____ within the original budget.', opts: ['was completed', 'completed', 'is completing', 'has completed'], expl: 'Пасивний стан: "was completed" (проект завершили). "Despite the delays" вказує на минулу ситуацію. Пасив вживається, бо виконавець (команда) не є важливим фокусом.' },
  { text: 'The project manager, _____ the team through the crisis, received recognition for her leadership.', opts: ['who guided', 'which guided', 'whose guiding', 'where guided'], expl: '"Who guided" — визначальне підрядне речення, що відноситься до особи ("the project manager"). "Which" — для речей. "Whose" — для присвійного значення.' },
];

const READING_PM: ReadingPassage[] = [
  {
    passage: 'Effective project management relies on three core constraints: scope, time, and cost — commonly known as the "project management triangle." Changes to any one constraint typically affect the other two. For instance, expanding the project scope usually requires additional time and budget. Successful project managers communicate these interdependencies clearly to stakeholders, ensuring that decisions are made with a full understanding of their consequences across all three dimensions.',
    questions: [
      { text: 'What are the three constraints of the project management triangle?', opts: ['Scope, time, and cost', 'Quality, resources, and communication', 'Risk, scope, and stakeholders', 'Budget, team, and timeline'], expl: 'Три базові обмеження проектного менеджменту (трикутник): scope (обсяг), time (час) і cost (вартість). Зміна одного впливає на два інших.' },
      { text: 'What happens if the project scope is expanded?', opts: ['It usually requires more time and budget', 'The project finishes faster', 'Costs automatically decrease', 'Quality improves immediately'], expl: 'Текст: "expanding the project scope usually requires additional time and budget." Це ілюструє взаємозалежність трьох обмежень трикутника.' },
      { text: 'What is the role of the project manager regarding these constraints?', opts: ['To communicate their interdependencies clearly to stakeholders', 'To ignore constraints and focus only on quality', 'To manage the budget only', 'To eliminate all risks'], expl: 'Роль PM: чітко комунікувати взаємозалежності між обмеженнями, щоб рішення приймались з розумінням наслідків. "Interdependencies" — взаємозалежності.' },
      { text: 'What does "constraints" mean in project management?', opts: ['Limitations that define the boundaries of a project', 'Legal restrictions on business activities', 'Constraints on employee behaviour', 'Financial penalties for delays'], expl: '"Constraints" (обмеження) у проектному менеджменті — фактори, що обмежують проект: час, бюджет, обсяг. Вони визначають межі, в яких повинен виконуватись проект.' },
      { text: 'Which statement best summarises the main point of the passage?', opts: ['Project constraints are interconnected and must be managed together', 'Budget is the most important project constraint', 'Scope should never be changed once defined', 'Project managers should focus only on meeting deadlines'], expl: 'Головна думка: три обмеження взаємопов\'язані ("interdependencies"), і всі рішення повинні враховувати вплив на всі три. Жодне одне обмеження не є головнішим за інші.' },
    ],
  },
];

const COMM_PM: CommItem[] = [
  { text: 'The project is behind schedule. How do you inform stakeholders?', opts: ['I\'m writing to update you that we\'ve encountered a delay. We\'re on track to resolve this by [date] and will keep you informed.', 'The project is late, sorry.', 'There are problems with the project.', 'We might not finish on time.'], expl: 'Проактивне інформування з конкретним планом вирішення і обіцянкою подальших оновлень є стандартом професійного проектного управління. Невизначеність ("might not") знижує довіру.' },
  { text: 'A team member missed a deadline. How do you address this professionally?', opts: ['I noticed the deadline for [task] was not met. Can we discuss what happened and how to get back on track?', 'You missed the deadline. This is unacceptable.', 'Everyone saw you didn\'t deliver on time.', 'This is really bad for the whole team.'], expl: 'Відкрите, ненасильницьке питання ("Can we discuss...") є ефективнішим для вирішення проблеми, ніж обвинувачення. Мета — зрозуміти причину і знайти рішення.' },
  { text: 'A client requests additional features outside the agreed scope. How do you respond?', opts: ['That\'s a great idea. I\'ll raise a formal change request, which will outline the impact on timeline and budget.', 'Sure, we can add that for free.', 'That\'s not in the contract, so no.', 'You should have told us this earlier.'], expl: 'Формальний процес зміни обсягу (change request) захищає і команду, і клієнта. Він забезпечує прозорість щодо впливу на терміни і бюджет.' },
];

// ─── TOPIC META ─────────────────────────────────────────────────────────────

interface TopicDef {
  name: string;
  skill: Skill;
  subtitles: string[];
  vocab: VocabItem[];
  grammar: GrammarItem[];
  readings: ReadingPassage[];
  comm: CommItem[];
}

const TOPICS: TopicDef[] = [
  {
    name: 'Business Communication',
    skill: Skill.VOCABULARY,
    subtitles: ['Email Etiquette', 'Meeting Skills', 'Telephone Communication', 'Presentation Skills', 'Written Reports', 'Negotiation Language', 'Professional Vocabulary', 'Office Communication', 'Cross-Cultural Communication', 'Formal Business Language'],
    vocab: VOCAB_COMM,
    grammar: GRAMMAR_COMM,
    readings: READING_COMM,
    comm: COMM_COMM,
  },
  {
    name: 'Finance & Accounting',
    skill: Skill.VOCABULARY,
    subtitles: ['Financial Statements', 'Budgeting', 'Investment Basics', 'Cost Management', 'Cash Flow Analysis', 'Auditing', 'Taxation', 'Financial Forecasting', 'Balance Sheet', 'Profit & Loss'],
    vocab: VOCAB_FIN,
    grammar: GRAMMAR_FIN,
    readings: READING_FIN,
    comm: COMM_FIN,
  },
  {
    name: 'Human Resources',
    skill: Skill.LISTENING,
    subtitles: ['Recruitment Process', 'Employee Development', 'Performance Management', 'Compensation & Benefits', 'Workplace Conflict', 'Onboarding', 'Employee Retention', 'Labour Law Basics', 'Team Building', 'HR Strategy'],
    vocab: VOCAB_HR,
    grammar: GRAMMAR_HR,
    readings: READING_HR,
    comm: COMM_HR,
  },
  {
    name: 'Marketing & Sales',
    skill: Skill.VOCABULARY,
    subtitles: ['Digital Marketing', 'Sales Techniques', 'Brand Strategy', 'Market Research', 'Customer Relationships', 'Pricing Strategy', 'Product Launch', 'Social Media Marketing', 'Lead Generation', 'Sales Presentations'],
    vocab: VOCAB_MKT,
    grammar: GRAMMAR_MKT,
    readings: READING_MKT,
    comm: COMM_MKT,
  },
  {
    name: 'Project Management',
    skill: Skill.GRAMMAR,
    subtitles: ['Project Planning', 'Agile Methodology', 'Risk Management', 'Stakeholder Communication', 'Budget Control', 'Team Coordination', 'Project Closure', 'Scrum Practices', 'Quality Assurance', 'Change Management'],
    vocab: VOCAB_PM,
    grammar: GRAMMAR_PM,
    readings: READING_PM,
    comm: COMM_PM,
  },
  // Topics 6-10: reuse with varied subtitles and skill focus
  {
    name: 'Leadership & Management',
    skill: Skill.READING,
    subtitles: ['Leadership Styles', 'Decision Making', 'Motivating Teams', 'Conflict Resolution', 'Strategic Thinking', 'Delegation Skills', 'Change Leadership', 'Coaching', 'Performance Culture', 'Executive Communication'],
    vocab: VOCAB_COMM,
    grammar: GRAMMAR_COMM,
    readings: READING_COMM,
    comm: COMM_COMM,
  },
  {
    name: 'Customer Service',
    skill: Skill.LISTENING,
    subtitles: ['Handling Complaints', 'Customer Retention', 'Service Excellence', 'Problem Resolution', 'Customer Feedback', 'Telephone Etiquette', 'Service Recovery', 'Customer Loyalty', 'Digital Support', 'Quality Standards'],
    vocab: VOCAB_MKT,
    grammar: GRAMMAR_MKT,
    readings: READING_MKT,
    comm: COMM_MKT,
  },
  {
    name: 'Business Writing',
    skill: Skill.GRAMMAR,
    subtitles: ['Report Writing', 'Proposal Writing', 'Email Communication', 'Meeting Minutes', 'Executive Summary', 'Business Letters', 'Technical Writing', 'Proofreading', 'Document Structure', 'Formal Style'],
    vocab: VOCAB_COMM,
    grammar: GRAMMAR_COMM,
    readings: READING_COMM,
    comm: COMM_COMM,
  },
  {
    name: 'International Business',
    skill: Skill.READING,
    subtitles: ['Cross-Cultural Awareness', 'Global Trade', 'International Contracts', 'Export & Import', 'Currency & Exchange', 'Cultural Differences', 'Global Strategy', 'International Law', 'Business Travel', 'Globalisation'],
    vocab: VOCAB_FIN,
    grammar: GRAMMAR_FIN,
    readings: READING_FIN,
    comm: COMM_FIN,
  },
  {
    name: 'Corporate Strategy',
    skill: Skill.VOCABULARY,
    subtitles: ['Competitive Analysis', 'Mergers & Acquisitions', 'Market Entry', 'Strategic Planning', 'Business Models', 'Value Chain', 'Portfolio Management', 'Innovation Strategy', 'Corporate Governance', 'Sustainability'],
    vocab: VOCAB_PM,
    grammar: GRAMMAR_PM,
    readings: READING_PM,
    comm: COMM_PM,
  },
];

// ─── Helpers ────────────────────────────────────────────────────────────────

function shuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = (seed * (i + 1) * 2654435761) % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pick<T>(arr: T[], offset: number, count: number): T[] {
  const result: T[] = [];
  for (let i = 0; i < count; i++) {
    result.push(arr[(offset + i) % arr.length]);
  }
  return result;
}

function shuffleOptions(opts: string[], seed: number): [string[], string] {
  const correct = opts[0];
  const shuffled = shuffle(opts, seed);
  return [shuffled, correct];
}

// ─── Question generators ────────────────────────────────────────────────────

function makeMatchingQuestions(vocab: VocabItem[], offset: number, seed: number) {
  const items = pick(vocab, offset, 5);
  return items.map((v, i) => {
    const [opts, correct] = shuffleOptions([v.match, vocab[(offset + i + 2) % vocab.length].match, vocab[(offset + i + 5) % vocab.length].match, vocab[(offset + i + 8) % vocab.length].match], seed + i);
    return {
      order: i + 1,
      text: `What is the correct definition of the word "${v.word}"?`,
      options: opts,
      correctAnswer: correct,
      explanation: v.expl,
    };
  });
}

function makeVocabQuestions(vocab: VocabItem[], offset: number, seed: number) {
  const items = pick(vocab, offset + 5, 5);
  return items.map((v, i) => {
    const [opts, correct] = shuffleOptions(v.opts, seed + i * 3);
    return {
      order: i + 1,
      text: v.sentence.replace('_____', '___'),
      options: opts,
      correctAnswer: correct,
      explanation: v.expl,
    };
  });
}

function makeGrammarQuestions(grammar: GrammarItem[], offset: number, seed: number) {
  const items = pick(grammar, offset, 5);
  return items.map((g, i) => {
    const [opts, correct] = shuffleOptions(g.opts, seed + i * 7);
    return {
      order: i + 1,
      text: g.text,
      options: opts,
      correctAnswer: correct,
      explanation: g.expl,
    };
  });
}

function makeReadingQuestions(readings: ReadingPassage[], offset: number, seed: number) {
  const passage = readings[offset % readings.length];
  return passage.questions.slice(0, 5).map((q, i) => {
    const [opts, correct] = shuffleOptions(q.opts, seed + i * 11);
    return {
      order: i + 1,
      text: `[Reading]\n\n${passage.passage}\n\n${q.text}`,
      options: opts,
      correctAnswer: correct,
      explanation: q.expl,
    };
  });
}

function makeCommQuestions(comm: CommItem[], offset: number, seed: number) {
  const items = pick(comm, offset + 3, 5);
  return items.map((c, i) => {
    const [opts, correct] = shuffleOptions(c.opts, seed + i * 13);
    return {
      order: i + 1,
      text: c.text,
      options: opts,
      correctAnswer: correct,
      explanation: c.expl,
    };
  });
}

// ─── Main seed function ─────────────────────────────────────────────────────

export async function seedLessons(): Promise<void> {
  await sequelize.authenticate();

  // Clear existing data
  await sequelize.query('TRUNCATE TABLE lesson_progress, questions, tasks, lessons RESTART IDENTITY CASCADE');
  console.log('✅ Cleared old lessons/tasks/questions');

  const levels: Level[] = [Level.BEGINNER, Level.INTERMEDIATE, Level.ADVANCED];
  const skillsCycle: Skill[] = [Skill.VOCABULARY, Skill.GRAMMAR, Skill.READING, Skill.LISTENING];
  const taskTypes: Array<{ type: string; title: (topic: string) => string }> = [
    { type: 'MATCHING', title: (t) => `${t}: Vocabulary Matching` },
    { type: 'VOCABULARY', title: (t) => `${t}: Word Usage` },
    { type: 'GRAMMAR', title: (_t) => 'Grammar in Context' },
    { type: 'READING', title: (_t) => 'Reading Comprehension' },
    { type: 'COMMUNICATION', title: (_t) => 'Professional Communication' },
  ];

  const LESSONS_PER_TOPIC = 100;
  const TOPICS_COUNT = TOPICS.length;

  let globalOrder = 0;

  for (let ti = 0; ti < TOPICS_COUNT; ti++) {
    const topic = TOPICS[ti];
    console.log(`⏳ Seeding topic ${ti + 1}/${TOPICS_COUNT}: ${topic.name}`);

    const lessonData: any[] = [];
    for (let li = 0; li < LESSONS_PER_TOPIC; li++) {
      const levelIdx = li < 34 ? 0 : li < 67 ? 1 : 2;
      const level = levels[levelIdx];
      const skill = skillsCycle[(ti * 3 + li) % 4];
      const subtitle = topic.subtitles[li % topic.subtitles.length];
      const partNum = Math.floor(li / topic.subtitles.length) + 1;
      const title = partNum === 1 ? `${subtitle}` : `${subtitle} — Part ${partNum}`;
      const xpReward = level === Level.BEGINNER ? 50 : level === Level.INTERMEDIATE ? 75 : 100;
      const duration = level === Level.BEGINNER ? 20 : level === Level.INTERMEDIATE ? 25 : 30;

      lessonData.push({
        title,
        description: `Develop your ${skill.toLowerCase()} skills in the context of ${topic.name.toLowerCase()}. This ${level.toLowerCase()}-level lesson focuses on ${subtitle.toLowerCase()} with structured tasks covering vocabulary, grammar, reading, and professional communication.`,
        skill,
        level,
        order: ++globalOrder,
        duration,
        xpReward,
        isPublished: true,
      });
    }

    const createdLessons = await Lesson.bulkCreate(lessonData, { returning: true });

    const taskData: any[] = [];
    const taskMeta: Array<{ lessonIdx: number; taskOrder: number; topicIdx: number; lessonOffset: number }> = [];

    createdLessons.forEach((lesson, li) => {
      taskTypes.forEach((tt, ti2) => {
        taskData.push({
          lessonId: lesson.id,
          order: ti2 + 1,
          title: tt.title(topic.subtitles[li % topic.subtitles.length]),
          type: tt.type,
        });
        taskMeta.push({ lessonIdx: li, taskOrder: ti2, topicIdx: ti, lessonOffset: li });
      });
    });

    const createdTasks = await Task.bulkCreate(taskData, { returning: true });

    const questionData: any[] = [];
    createdTasks.forEach((task, idx) => {
      const meta = taskMeta[idx];
      const { lessonOffset, taskOrder } = meta;
      const seed = (ti * 1000 + lessonOffset * 10 + taskOrder) * 31;
      const vocabOffset = lessonOffset * 3;
      const grammarOffset = lessonOffset * 2;
      const readingOffset = Math.floor(lessonOffset / 5);
      const commOffset = lessonOffset * 2;

      let qs: any[] = [];
      if (taskOrder === 0) qs = makeMatchingQuestions(topic.vocab, vocabOffset, seed);
      else if (taskOrder === 1) qs = makeVocabQuestions(topic.vocab, vocabOffset, seed);
      else if (taskOrder === 2) qs = makeGrammarQuestions(topic.grammar, grammarOffset, seed);
      else if (taskOrder === 3) qs = makeReadingQuestions(topic.readings, readingOffset, seed);
      else qs = makeCommQuestions(topic.comm, commOffset, seed);

      qs.forEach((q) => questionData.push({ ...q, taskId: task.id }));
    });

    // Batch insert questions
    const BATCH = 500;
    for (let b = 0; b < questionData.length; b += BATCH) {
      await Question.bulkCreate(questionData.slice(b, b + BATCH));
    }

    console.log(`✅ Topic ${ti + 1} done: ${createdLessons.length} lessons, ${createdTasks.length} tasks, ${questionData.length} questions`);
  }

  const totalLessons = LESSONS_PER_TOPIC * TOPICS_COUNT;
  console.log(`\n🎉 Lesson seed complete: ${totalLessons} lessons, ${totalLessons * 5} tasks, ${totalLessons * 25} questions`);
}

// Run standalone
if (require.main === module) {
  seedLessons()
    .catch((err) => { console.error(err); process.exit(1); })
    .finally(() => sequelize.close());
}
