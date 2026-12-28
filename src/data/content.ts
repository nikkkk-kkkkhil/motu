/**
 * All the words on the website live here.
 * Edit this file to change names, the funny NO messages, or the love letter.
 */

export const COUPLE = {
  him: "Nikhil",
  her: "Nikita",
  nickname: "Motu",
};

/** One message per NO click (in order). After the last one, NO disappears. */
export const NO_MESSAGES = [
  "Are you sure, Motu? 🥺",
  "Soch lo ek baar aur! ❤️",
  "Wrong answer detected! 😂",
  "Motu, itna attitude? 😭",
  "Try again, meri jaan! 🥹",
  "Dil todne ka irada hai kya? 💔",
  "I think you clicked the wrong button! 😂",
  "YES is getting bigger, Motu! ❤️",
];

/** Shown once the NO button has vanished completely. */
export const NO_GONE_MESSAGE = "Ab sirf YES bacha hai, Motu 😌❤️";

export const CHAPTERS = [
  { id: "opening", label: "The Question" },
  { id: "celebration", label: "The Yes" },
  { id: "letter", label: "The Letter" },
  { id: "meeting", label: "The Wait" },
  { id: "final", label: "Forever" },
] as const;

export type SceneId = (typeof CHAPTERS)[number]["id"];

export type LetterVariant =
  | "greeting"
  | "body"
  | "tight"
  | "highlight"
  | "closing"
  | "signature";

export interface LetterBlock {
  text: string;
  variant?: LetterVariant;
}

/** The handwritten letter — one block per paragraph / line. */
export const LETTER: LetterBlock[] = [
  { variant: "greeting", text: "Dear Nikita, meri Motu ❤️," },
  {
    text: "Pata hai Motu, kabhi-kabhi main sochta hoon ki itne saare logon ke beech mujhe tum hi kyun mili. Aur phir lagta hai ki shayad kuch connections explain nahi kiye ja sakte, bas feel kiye jaate hain.",
  },
  {
    text: "It's been more than 1.5 years, and honestly, tum meri life ka ek bahut hi special part ban chuki ho.",
  },
  {
    text: "Hum roz video calls karte hain, ek doosre se baatein karte hain, apni chhoti-chhoti cheezein share karte hain. Kabhi-kabhi toh lagta hai ki hum dono ek jaise hi hain. Hamari thinking, hamari baatein aur hamara nature kitna similar hai. It's like I have found someone who understands me without needing too many explanations.",
  },
  {
    text: "Motu, mujhe pata hai tum apni studies aur coaching classes dono manage karti ho. B.Sc. ka first year, CMP College, Prayagraj aur coaching mein students ko padhana... I know tumhare paas kaafi responsibilities hain.",
  },
  {
    text: "But I genuinely want to tell you that I am proud of you. I hope tum apne saare dreams achieve karo. Hamesha aise hi grow karti raho, successful bano aur apne har goal ko achieve karo.",
  },
  { text: "Ek baat hai jo mere dil mein kaafi time se hai." },
  {
    text: "Humne kitni baar milne ka plan banaya, kitni baar socha ki ab finally milenge, ek doosre ko saamne se dekhenge, saath mein time spend karenge... lekin har baar last moment par kuch na kuch ho gaya aur hamara plan cancel ho gaya.",
  },
  {
    text: "Kabhi-kabhi bura bhi lagta hai ki itna time ho gaya aur hum abhi tak mile nahi.",
  },
  {
    text: "I really wish ki ek baar sab kuch side mein rakh kar tumhare saath kuch waqt bita paun. Tumhare saamne baith kar baatein karun, tumhari smile ko phone screen ke bina dekh sakun aur tumhare saath woh saare little moments experience kar sakun jinka hum itne time se wait kar rahe hain.",
  },
  { text: "But you know what, Nikita?" },
  {
    text: "Isse meri feelings kabhi kam nahi hui hain. Instead, it has made me realise how much this relationship means to me.",
  },
  {
    text: "I am waiting for that day when I won't have to look at you through a phone screen. Jab tum mere saamne hogi, jab hum bina kisi network problem ke ek doosre ko dekh paayenge, jab video call ki jagah real mein tumhare saath baith kar baatein karunga.",
  },
  {
    text: "I don't know exactly when that day will come, but I genuinely look forward to it.",
  },
  {
    text: "Motu, I don't promise that every day will be perfect. But I promise that I will keep trying to make you smile, support you, understand you, and stand beside you.",
  },
  { variant: "tight", text: "Thank you for being you." },
  { variant: "tight", text: "Thank you for being a part of my life." },
  {
    variant: "tight",
    text: "Thank you for all those daily calls, random conversations, silly moments, and memories that we have created together.",
  },
  {
    text: "You are not just someone I talk to every day. You are someone whose presence has become a beautiful part of my everyday life.",
  },
  { text: "And one more thing..." },
  {
    text: "Chahe kitni bhi baar hamare milne ke plans cancel ho jaayein, ek plan main kabhi cancel nahi karna chahta...",
  },
  { variant: "highlight", text: "THE PLAN OF BEING WITH YOU. ❤️" },
  { text: "I love you, Nikita. More than these words can explain." },
  {
    text: "And Motu, please remember that no matter how many kilometres are between us, you will always have a special place in my heart.",
  },
  { variant: "closing", text: "Forever yours," },
  { variant: "signature", text: "Nikhil ❤️" },
];
