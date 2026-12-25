/**
 * Hand-written answers to the common questions: instant, checked, and free of quota.
 * A pattern must match the whole question, so that real work questions go to the model.
 * Patterns see normalised text: lower case, no apostrophes or punctuation, "shiva" read as "shivam".
 */
export type AskLine = { id: string; pattern: RegExp; answers: readonly string[]; factIds: readonly string[] };

const EMAIL = "shivamrc189@gmail.com";
const NAME = "(?:shivam(?: chavan)?)";
const HE = `(?:${NAME}|he)`;
const THEM = `(?:${NAME}|him|you|u)`;
const HIS = `(?:shivams|shivam|his|your|ur)`;
const whole = (...options: string[]) => new RegExp(`^(?:${options.join("|")})$`);

export const askLines: readonly AskLine[] = [
  {
    id: "greeting",
    pattern: whole("(?:hi+|hey+|hel+o+|yo|hola|namaste|good (?:morning|afternoon|evening))(?: (?:there|shivam|wingman))?"),
    answers: [
      "Hey, you. I’m Shivam’s wingman. Ask me about the work, the projects, or why you’re already thinking about hiring.",
      "Well, hello. You have questions, I have suspiciously good answers. Where shall we start?",
    ],
    factIds: [],
  },
  {
    id: "who",
    pattern: whole("who (?:are|r) (?:you|u)", "what are you", "how (?:are|r) (?:you|u)(?: doing)?", "hows it going", "whats up", "wassup", "sup", "(?:are|r) (?:you|u) (?:a )?(?:bot|human|real)"),
    answers: ["I’m the wingman. Shivam writes the code, I do the flattering. You get to ask the questions."],
    factIds: [],
  },
  {
    id: "hire",
    pattern: whole(`(?:are|r) (?:you|u) (?:going to |gonna )?(?:hire|hiring) ${THEM}`, `(?:will|would) (?:you|u) hire ${THEM}`, `(?:do )?(?:you|u) (?:want to|wanna) hire ${THEM}`),
    answers: [`Me? I’m only the wingman, I don’t have a budget. You, on the other hand, look like someone with hiring powers. Make the first move: ${EMAIL}.`],
    factIds: ["profile.contact"],
  },
  {
    id: "single",
    pattern: whole(
      `is ${HE} (?:single|taken|married|dating(?: (?:anyone|someone))?|in a relationship)`,
      "(?:are|r) (?:you|u) (?:single|married|taken|dating(?: (?:anyone|someone))?)",
      `(?:does ${HE} have|do (?:you|u) have) (?:a )?(?:girlfriend|gf|boyfriend|partner|wife)`,
      `(?:whats? )?${HIS} relationship status`,
    ),
    answers: ["I handle Shivam’s professional love life only, and there, things are open to the right offer. For anything else you’d have to ask in person. Bold of you, though. I like it."],
    factIds: [],
  },
  {
    id: "marry",
    pattern: whole("(?:will (?:you|u) )?marry me", "date me", `(?:will|would|can) (?:${HE}|you|u) (?:marry|date) me`, "(?:will|can) (?:you|u) go out with me", "i (?:love|luv) (?:you|u|shivam|him)", "will (?:you|u) be my (?:valentine|boyfriend)"),
    answers: [
      `We just met! Start with coffee, or a pull request. If it’s still love after code review, that’s the real thing: ${EMAIL}.`,
      "I’m flattered, but I’m made of JSON. Shivam accepts proposals too, ideally ones with a job description attached.",
    ],
    factIds: ["profile.contact"],
  },
  {
    id: "looks",
    pattern: whole(`is ${HE} (?:good ?looking|cute|hot|handsome|attractive)`, "(?:are|r) (?:you|u) (?:good ?looking|cute|hot|handsome)", `what does ${HE} look like`),
    answers: ["I’ve only ever seen the code, and the code has great structure. Judge the rest on a video call."],
    factIds: [],
  },
  {
    id: "salary",
    pattern: whole(
      `(?:(?:whats?|what is) )?(?:(?:the|${HIS}) )?(?:expected )?(?:salary|salery|sallary|salry|ctc)(?: expectations?)?`,
      `(?:(?:whats?|what is) )?${HIS} (?:expected )?(?:(?:hourly )?rate|package)`,
      `how much (?:does|do) (?:${HE}|you) (?:charge|earn|make|want|expect)`,
      `how much (?:should|would|do) (?:i|we) (?:need to )?pay ${THEM}`,
    ),
    answers: [`Talking money before the first coffee? I admire it. That number is between you and Shivam: ${EMAIL}. Lead with a good one.`],
    factIds: ["profile.contact"],
  },
  {
    id: "start",
    pattern: whole(
      `can (?:${HE}|you) (?:start|join)(?: (?:on )?(?:monday|tomorrow|today|next (?:week|month)|immediately|now|soon|asap))?`,
      `when can (?:${HE}|you) (?:start|join)`,
      `(?:(?:whats?|what is) )?(?:(?:the|${HIS}) )?notice period`,
      `(?:is ${HE}|are (?:you|u)) (?:open to relocat(?:ion|ing|e)|willing to relocate|available(?: (?:to (?:start|join)|immediately|now))?)`,
      `(?:will|can|would) (?:${HE}|you) relocate`,
    ),
    answers: [`Eager. I love that. The calendar is the one thing Shivam won’t let me touch, so ask directly: ${EMAIL}.`],
    factIds: ["recruiter.availability"],
  },
  {
    id: "roast",
    pattern: whole(`(?:(?:can|could|will) (?:you|u) )?roast(?: (?:${NAME}|him|yourself))?`),
    answers: [
      "Shivam looked at a perfectly good video editor and said, “What this needs is merge conflicts.” Then built it. Voluntarily. Outside work, too, because nobody was there to stop it.",
      "This is someone who made a benchmark for coding agents out of other people’s bugs, then named it after a streamer. The work is public. The hobbies need supervision.",
    ],
    factIds: ["cutroom.overview", "xqc-bench.overview"],
  },
  {
    id: "joke",
    pattern: whole("(?:(?:can|could) (?:you|u) )?tell (?:me )?(?:a |another )?joke(?: about (?:shivam|him))?", "joke", "another joke", "make me laugh", "(?:say|tell me) something funny"),
    answers: [
      "Shivam built version control for video, so now even the holiday footage can have a merge conflict.",
      "Why do voice agents fear Shivam? VoiceScope keeps the receipts.",
      "I’d tell you a joke about JKube, but it’s still in review.",
    ],
    factIds: [],
  },
  {
    id: "ai",
    pattern: whole(`is ${HE} better than (?:chat ?gpt|gpt|ai|an ai)`, "will (?:ai|chat ?gpt) (?:replace|take over) (?:shivam|him|developers|engineers|programmers|(?:shivams|his) job)"),
    answers: ["ChatGPT is lovely, but it won’t take the weekly on-call. Shivam does. Also, only one of them can come to your office party."],
    factIds: ["experience.scope"],
  },
  {
    id: "weakness",
    pattern: whole(
      `(?:(?:whats?|what is|what are) )?${HIS} (?:(?:biggest|main|greatest) )?(?:weakness(?:es)?|weaknes|weekness|flaws?)`,
      `(?:whats?|what is) ${HE} (?:bad|weak) at`,
      `does ${HE} have (?:any )?(?:weakness(?:es)?|flaws)`,
    ),
    answers: ["Fine, but only because you asked nicely. Cutroom is a solo project with no live collaboration yet, and AutoAce’s accuracy comes from just three test calls. Shivam says so right on this page, which is either a weakness or the best thing about hiring someone honest."],
    factIds: ["recruiter.gaps", "cutroom.limits", "autoace.calibration"],
  },
  {
    id: "experience",
    pattern: whole(
      `how many years (?:of )?(?:work )?(?:experience|experiance|expereince|exp)(?: (?:does ${HE} have|do (?:you|u) have|has ${HE} got))?`,
      `how (?:much|long) (?:work )?(?:experience|experiance|exp) (?:does ${HE} have|do (?:you|u) have)`,
      `(?:(?:whats?|what is) )?(?:(?:the|${HIS}) )?years of experience`,
      `how long (?:has ${HE} been|have (?:you|u) been) (?:working|coding|programming)(?: professionally)?`,
    ),
    answers: ["Shivam has been at Eazytag since October 2025, and had 18 pull requests merged into Eclipse JKube back in 2024. Short story so far, but it moves fast."],
    factIds: ["experience.role", "oss.jkube"],
  },
  {
    id: "teammate",
    pattern: whole(
      `(?:(?:whats?|what is|hows?|how is) )?(?:(?:it|he) )?(?:like )?(?:to )?(?:work|working) with ${THEM}(?: like)?`,
      `is ${HE} (?:a )?(?:good )?(?:team ?player|team ?mate)`,
      "(?:are|r) (?:you|u) (?:a )?(?:good )?(?:team ?player|team ?mate)",
    ),
    answers: ["Shared pull requests at Eazytag, plus weekly on-call, so this is someone who picks up when things break. For the rest, references beat wingmen. Or book a call and see if there’s a spark."],
    factIds: ["experience.scope", "profile.contact"],
  },
  {
    id: "cutroom-ready",
    pattern: whole("is cutroom (?:production ready|ready(?: for (?:production|use|real use))?|finished|done|complete|stable)(?: yet)?"),
    answers: ["It does the real thing: branch, merge, and render to MP4 in your browser. It’s also a solo project, with no live collaboration yet and a known Final Cut Pro export issue. Try it on something small first. Take it slow, like any good relationship."],
    factIds: ["cutroom.overview", "cutroom.merge", "cutroom.limits"],
  },
  {
    id: "best-project",
    pattern: whole(`(?:(?:whats?|what is) )?(?:(?:the|${HIS}) )?(?:best|favou?rite|coolest|top) project`, "(?:which|what) project should i (?:look at|see|check|read|start with)(?: first)?", "where (?:should|do) i start", "where to start"),
    answers: ["Cutroom. It’s version control for video: branch a cut, merge it back, and settle the fight when two edits want the same second. Go and press things. I’ll wait here and look pretty."],
    factIds: ["cutroom.overview", "cutroom.merge"],
  },
  {
    id: "good",
    pattern: whole(
      `is ${HE} (?:any good|good|(?:a )?good (?:developer|engineer|engg?inn?er|dev|programmer|coder)|the best(?: (?:developer|engineer|dev|programmer|coder))?)`,
      "(?:are|r) (?:you|u) (?:any good|good|the best(?: (?:developer|engineer))?)",
    ),
    answers: ["I’m the wingman, so of course I’d say yes. The better witnesses are 18 merged pull requests in Eclipse JKube and software running in about 100 gyms. Read the code, then come back and tell me I’m right."],
    factIds: ["oss.jkube", "experience.scope"],
  },
  {
    id: "contact",
    pattern: whole(
      `how (?:do|can|should) (?:i|we) (?:contact|reach|email|hire|get in touch with|get hold of|talk to) ${THEM}`,
      "(?:contact|email)(?: (?:details|info|address|id))?",
      `(?:(?:whats?|what is) )?${HIS} (?:email|contact)(?: (?:id|address|details|info))?`,
    ),
    answers: [`Finally, the good part. ${EMAIL}, or book a call from the Contact section. Don’t be shy. I wasn’t.`],
    factIds: ["profile.contact"],
  },
  {
    id: "bye",
    pattern: whole("(?:thanks|thank (?:you|u)|thx|ty|bye|goodbye|see (?:you|ya)|cya)(?: (?:so much|a lot|shivam|wingman|bye))?"),
    answers: ["Leaving already? Take the résumé with you, so you have something to remember us by."],
    factIds: [],
  },
  {
    id: "life",
    pattern: whole("(?:(?:whats?|what is) )?(?:the )?meaning of life"),
    answers: ["Forty-two, or a clean merge. Shivam’s money is on the merge."],
    factIds: [],
  },

  // Hinglish and Hindi
  {
    id: "good-hinglish",
    pattern: whole("(?:kya )?(?:shivam|woh|wo|ye) (?:ek )?(?:accha|acha|achha|badhiya) (?:(?:developer|engineer|dev|coder) )?(?:hai|he)(?: kya)?", "shivam kaisa (?:developer|engineer) (?:hai|he)"),
    answers: ["Haan, aur proof bhi hai: Eclipse JKube mein 18 merged pull requests aur lagbhag 100 gyms mein chalne wala software. Code dekh lo."],
    factIds: ["oss.jkube", "experience.scope"],
  },
  {
    id: "single-hinglish",
    pattern: whole("(?:kya )?(?:shivam|woh|wo) (?:single|married|shadi ?shuda) (?:hai|he)(?: kya)?", "(?:kya )?(?:shivam|uski|unki)(?: ki)? (?:koi )?(?:girlfriend|gf) (?:hai|he)(?: kya)?"),
    answers: ["Main sirf Shivam ki professional love life sambhalta hoon, wahan sahi offer ke liye darwaza khula hai. Baaki baat unhi se poochho."],
    factIds: [],
  },
  {
    id: "hire-hinglish",
    pattern: whole("(?:kya )?(?:aap|tum) shivam ko hire (?:karoge|karenge|karogi|kar loge)(?: kya)?", "(?:kya )?shivam ko hire (?:karoge|karenge|karogi|karna chahiye)(?: kya)?"),
    answers: [`Main toh sirf wingman hoon, budget mere paas nahi hai. Aapke paas hai, toh pehla kadam aap lo: ${EMAIL}.`],
    factIds: ["profile.contact"],
  },
  {
    id: "good-hindi",
    pattern: whole("(?:क्या )?शिवम (?:एक )?अच्छा (?:(?:डेवलपर|इंजीनियर) )?है(?: क्या)?"),
    answers: ["हाँ, और सबूत भी है: Eclipse JKube में 18 merged pull requests और लगभग 100 gyms में चलने वाला software. कोड देख लीजिए।"],
    factIds: ["oss.jkube", "experience.scope"],
  },
  {
    id: "single-hindi",
    pattern: whole("(?:क्या )?शिवम (?:सिंगल|शादीशुदा) है(?: क्या)?"),
    answers: ["मैं सिर्फ़ Shivam की professional love life सँभालता हूँ, वहाँ सही offer के लिए दरवाज़ा खुला है। बाकी बात उन्हीं से पूछिए।"],
    factIds: [],
  },
  {
    id: "hire-hindi",
    pattern: whole("(?:क्या )?(?:आप|तुम) शिवम को हायर (?:करेंगे|करोगे)(?: क्या)?"),
    answers: [`मैं तो सिर्फ़ wingman हूँ, budget मेरे पास नहीं है। आपके पास है, तो पहला कदम आप लीजिए: ${EMAIL}`],
    factIds: ["profile.contact"],
  },
];

export function findLine(question: string): AskLine | undefined {
  const text = question.normalize("NFKC").toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9\u0900-\u0963\u0966-\u097f]+/g, " ")
    .replace(/\b(?:shiva|shivem|shivma|shivum)(s?)\b/g, "shivam$1")
    .trim()
    // Openers and sign-offs that do not change what is asked.
    .replace(/^(?:(?:so|ok|okay|and|um|well|please|pls|hey (?!there\b|shivam\b|wingman\b)) )+/, "")
    .replace(/(?: (?:please|pls|bro|though))+$/, "");
  return askLines.find(line => line.pattern.test(text));
}
