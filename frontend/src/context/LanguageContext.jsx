import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'lang';

const translations = {
  en: {
    brand: 'Yote Shin Lan Nyun',
    navDiscover: 'Discover',
    navMyMix: 'My Mix',
    navLogout: 'Logout',
    navLogin: 'Login',
    navGetStarted: 'Get Started',
    langEnglish: 'EN',
    langMyanmar: 'MY',

    homeTagline: 'Now Streaming Intelligence',
    homeTitle: 'Discover films with a sharper, taste-driven recommendation experience.',
    homeSubtitle: 'Yote Shin Lan Nyun combines collaborative and content-based signals to surface titles that match your mood, not just your watch history.',
    homeTrending: 'Trending Right Now',
    homeTopRated: 'Top Rated Picks',
    noPoster: 'No Poster',

    loginTitle: 'Welcome Back',
    loginSubtitle: 'Sign in to continue your Yote Shin Lan Nyun journey.',
    loginUserLabel: 'Email or Username',
    loginUserPlaceholder: 'Enter your email or username',
    loginPasswordLabel: 'Password',
    loginPasswordPlaceholder: 'Enter your password',
    loginSubmit: 'Sign In',
    loginFailed: 'Login failed. Check your credentials.',
    loginNeedAccount: 'Need an account?',
    loginCreateOne: 'Create one',

    registerTitle: 'Create Your Profile',
    registerSubtitle: 'Join Yote Shin Lan Nyun and personalize every recommendation.',
    registerEmailLabel: 'Email',
    registerEmailPlaceholder: 'Enter your email',
    registerUsernameLabel: 'Username',
    registerUsernamePlaceholder: 'Choose a username',
    registerPasswordLabel: 'Password',
    registerPasswordPlaceholder: 'Create a password',
    registerSubmit: 'Sign Up',
    registerFailed: 'Registration failed. Try a different email/username.',
    registerAlready: 'Already registered?',
    registerLogIn: 'Log in',

    dashRecommended: 'Recommended For You',
    dashNoRec: 'Rate more movies to unlock tailored recommendations.',
    dashWatchlist: 'Your Watchlist',
    dashNoWatchlist: 'Your watchlist is empty. Add movies from Discover to build your lineup.',

    detailsOverview: 'Overview',
    detailsNoOverview: 'No overview available for this movie.',
    detailsInWatchlist: 'In Watchlist',
    detailsAddWatchlist: 'Add to Watchlist',
    detailsYourRating: 'Your Rating:',
    detailsSimilar: 'Similar Movies',
    detailsBecauseViewing: 'Because you are viewing {title}',
    detailsLoginFirst: 'Please login first',
  },
  my: {
    brand: 'ရုပ်ရှင်လမ်းညွှန်',
    navDiscover: 'ရှာဖွေမယ်',
    navMyMix: 'ကျွန်ုပ်အကြိုက်',
    navLogout: 'ထွက်မည်',
    navLogin: 'ဝင်မည်',
    navGetStarted: 'စတင်မည်',
    langEnglish: 'EN',
    langMyanmar: 'MY',

    homeTagline: 'အဆင့်မြင့် ရုပ်ရှင်ရွေးချယ်မှု',
    homeTitle: 'သင့်အကြိုက်အလိုက် ပိုတိကျတဲ့ ရုပ်ရှင်အကြံပြုမှုကို ရှာဖွေလိုက်ပါ။',
    homeSubtitle: 'ရုပ်ရှင်လမ်းညွှန် က collaborative နဲ့ content-based signal တွေကိုပေါင်းပြီး သင့်စိတ်ခံစားချက်နဲ့ ကိုက်ညီတဲ့ ရုပ်ရှင်တွေကို ထုတ်ပေးပါတယ်။',
    homeTrending: 'လတ်တလော လူကြိုက်များ',
    homeTopRated: 'အမှတ်အမြင့်ဆုံး ရွေးချယ်ချက်များ',
    noPoster: 'ပိုစတာ မရှိသေးပါ',

    loginTitle: 'ပြန်လည်ကြိုဆိုပါတယ်',
    loginSubtitle: 'ရုပ်ရှင်လမ်းညွှန် ကို ဆက်လက်အသုံးပြုရန် ဝင်ရောက်ပါ။',
    loginUserLabel: 'အီးမေးလ် သို့မဟုတ် အသုံးပြုသူအမည်',
    loginUserPlaceholder: 'အီးမေးလ် သို့မဟုတ် အသုံးပြုသူအမည် ထည့်ပါ',
    loginPasswordLabel: 'စကားဝှက်',
    loginPasswordPlaceholder: 'စကားဝှက် ထည့်ပါ',
    loginSubmit: 'ဝင်မည်',
    loginFailed: 'ဝင်ရောက်မှု မအောင်မြင်ပါ။ အချက်အလက်များကို ပြန်စစ်ပါ။',
    loginNeedAccount: 'အကောင့်မရှိသေးဘူးလား?',
    loginCreateOne: 'အသစ်ဖန်တီးရန်',

    registerTitle: 'ပရိုဖိုင် ဖန်တီးမည်',
    registerSubtitle: 'Yote Shin Lan Nyun နှင့်ပူးပေါင်းပြီး အကြံပြုချက်များကို ကိုယ်ပိုင်သတ်မှတ်ပါ။',
    registerEmailLabel: 'အီးမေးလ်',
    registerEmailPlaceholder: 'အီးမေးလ် ထည့်ပါ',
    registerUsernameLabel: 'အသုံးပြုသူအမည်',
    registerUsernamePlaceholder: 'အသုံးပြုသူအမည် ရွေးပါ',
    registerPasswordLabel: 'စကားဝှက်',
    registerPasswordPlaceholder: 'စကားဝှက် ဖန်တီးပါ',
    registerSubmit: 'စာရင်းသွင်းမည်',
    registerFailed: 'စာရင်းသွင်းမှု မအောင်မြင်ပါ။ အခြား email/username တစ်ခုစမ်းပါ။',
    registerAlready: 'အကောင့်ရှိပြီးသားလား?',
    registerLogIn: 'ဝင်ရန်',

    dashRecommended: 'သင့်အတွက် အကြံပြုထားသည်',
    dashNoRec: 'ပိုမိုတိကျသော အကြံပြုချက်များရရန် ရုပ်ရှင်များကို အမှတ်ပေးပါ။',
    dashWatchlist: 'ကြည့်ရန်စာရင်း',
    dashNoWatchlist: 'သင့် watchlist ဟာ ဗလာဖြစ်နေပါတယ်။ Discover မှာ ရုပ်ရှင်ထည့်ပြီး စတင်လိုက်ပါ။',

    detailsOverview: 'အကျဉ်းချုပ်',
    detailsNoOverview: 'ဤရုပ်ရှင်အတွက် အကျဉ်းချုပ် မရရှိသေးပါ။',
    detailsInWatchlist: 'စာရင်းထဲတွင် ရှိပြီး',
    detailsAddWatchlist: 'Watchlist ထဲထည့်မည်',
    detailsYourRating: 'သင့်အမှတ်:',
    detailsSimilar: 'ဆင်တူရုပ်ရှင်များ',
    detailsBecauseViewing: '{title} ကိုကြည့်နေသောကြောင့်',
    detailsLoginFirst: 'ကျေးဇူးပြု၍ အရင်ဝင်ပါ',
  },
};

const LanguageContext = createContext(null);

function interpolate(template, params = {}) {
  return template.replace(/\{(\w+)\}/g, (_, key) => params[key] ?? '');
}

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => localStorage.getItem(STORAGE_KEY) || 'en');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, language);
    document.documentElement.lang = language === 'my' ? 'my' : 'en';
  }, [language]);

  const value = useMemo(() => {
    const dict = translations[language] || translations.en;
    return {
      language,
      setLanguage,
      t: (key, params) => {
        const text = dict[key] || translations.en[key] || key;
        return typeof text === 'string' ? interpolate(text, params) : key;
      },
    };
  }, [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
};
