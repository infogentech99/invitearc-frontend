import dynamic from "next/dynamic";
import { hitchedEditorFields } from "./hindu-wedding/hitched/fields";
import { milanEditorFields } from "./hindu-wedding/milan/fields";
import { saanjhEditorFields } from "./hindu-wedding/saanjh/fields";
import { biyeEditorFields } from "./hindu-wedding/biye/fields";
import { auraEditorFields } from "./hindu-wedding/aura/fields";
import { sohalaEditorFields } from "./hindu-wedding/sohala/fields";
import { jodiEditorFields } from "./sikh-wedding/jodi/fields";
import { starlightEditorFields } from "./sikh-wedding/starlight/fields";
import { mayraEditorFields } from "./hindu-wedding/mayra/fields";
import { kalyanamEditorFields } from "./south-indian-wedding/kalyanam/fields";
import { niqahEditorFields } from "./muslim-wedding/niqah/fields";
import { vowsEditorFields } from "./christian-wedding/vows/fields";
import { blissEditorFields } from "./christian-wedding/bliss/fields";
import { ivoryEditorFields } from "./christian-wedding/ivory/fields";
import { faithEditorFields } from "./christian-wedding/faith/fields";
import { celesteEditorFields } from "./christian-wedding/celeste/fields";
import { lovelleEditorFields } from "./christian-wedding/lovelle/fields";
import { agapeEditorFields } from "./christian-wedding/agape/fields";
import { beyondEditorFields } from "./christian-wedding/beyond/fields";
import { assets as mayraAssets } from "./hindu-wedding/mayra/assets";
import { assets as jodiAssets } from "./sikh-wedding/jodi/assets";
import { assets as hitchedAssets } from "./hindu-wedding/hitched/assets";
import { assets as auraAssets } from "./hindu-wedding/aura/assets";
import { assets as biyeAssets } from "./hindu-wedding/biye/assets";
import { assets as sohalaAssets } from "./hindu-wedding/sohala/assets";
import { assets as starlightAssets } from "./sikh-wedding/starlight/assets";
import { assets as kalyanamAssets } from "./south-indian-wedding/kalyanam/assets";
import { assets as vowsAssets } from "./christian-wedding/vows/assets";
import { assets as blissAssets } from "./christian-wedding/bliss/assets";
import { assets as faithAssets } from "./christian-wedding/faith/assets";
import { assets as celesteAssets } from "./christian-wedding/celeste/assets";
import { assets as ivoryAssets } from "./christian-wedding/ivory/assets";
import { assets as milanAssets } from "./hindu-wedding/milan/assets";
import { assets as agapeAssets } from "./christian-wedding/agape/assets";
import { assets as lovelleAssets } from "./christian-wedding/lovelle/assets";

// Dynamic template loader - maps slug to template component
const templateMap = {
  hitched: dynamic(() => import("./hindu-wedding/hitched/page"), {
    loading: () => <div>Loading...</div>,
  }),
  saanjh: dynamic(() => import("./hindu-wedding/saanjh/page"), {
    loading: () => <div>Loading...</div>,
  }),
  milan: dynamic(() => import("./hindu-wedding/milan/page"), {
    loading: () => <div>Loading...</div>,
  }),
  biye: dynamic(() => import("./hindu-wedding/biye/page"), {
    loading: () => <div>Loading...</div>,
  }),
  aura: dynamic(() => import("./hindu-wedding/aura/page"), {
    loading: () => <div>Loading...</div>,
  }),
  jodi: dynamic(() => import("./sikh-wedding/jodi/page"), {
    loading: () => <div>Loading...</div>,
  }),
  starlight: dynamic(() => import("./sikh-wedding/starlight/page"), {
    loading: () => <div>Loading...</div>,
  }),
  mayra: dynamic(() => import("./hindu-wedding/mayra/page"), {
    loading: () => <div>Loading...</div>,
  }),
  kalyanam: dynamic(() => import("./south-indian-wedding/kalyanam/page"), {
    loading: () => <div>Loading...</div>,
  }),
  niqah: dynamic(() => import("./muslim-wedding/niqah/page"), {
    loading: () => <div>Loading...</div>,
  }),
  vows: dynamic(() => import("./christian-wedding/vows/page"), {
    loading: () => <div>Loading...</div>,
  }),
  bliss: dynamic(() => import("./christian-wedding/bliss/page"), {
    loading: () => <div>Loading...</div>,
  }),
  ivory: dynamic(() => import("./christian-wedding/ivory/page"), {
    loading: () => <div>Loading...</div>,
  }),
  faith: dynamic(() => import("./christian-wedding/faith/page"), {
    loading: () => <div>Loading...</div>,
  }),
  celeste: dynamic(() => import("./christian-wedding/celeste/page"), {
    loading: () => <div>Loading...</div>,
  }),
  lovelle: dynamic(() => import("./christian-wedding/lovelle/page"), {
    loading: () => <div>Loading...</div>,
  }),
    agape: dynamic(() => import("./christian-wedding/agape/page"), {
    loading: () => <div>Loading...</div>,
  }),
  beyond: dynamic(() => import("./christian-wedding/beyond/page"), {
    loading: () => <div>Loading...</div>,
  }),
  sohala: dynamic(() => import("./hindu-wedding/sohala/page"), {
    loading: () => <div>Loading...</div>,
  }),
};

const templateFieldConfigs = {
  hitched: hitchedEditorFields,
  saanjh: saanjhEditorFields,
  milan: milanEditorFields,
  biye: biyeEditorFields,
  aura: auraEditorFields,
  jodi: jodiEditorFields,
  starlight: starlightEditorFields,
  mayra: mayraEditorFields,
  kalyanam: kalyanamEditorFields,
  niqah: niqahEditorFields,
  vows: vowsEditorFields,
  bliss: blissEditorFields,
  ivory: ivoryEditorFields,
  faith: faithEditorFields,
  celeste: celesteEditorFields,
  lovelle: lovelleEditorFields,
 agape: agapeEditorFields,
  beyond: beyondEditorFields,
  sohala: sohalaEditorFields,
};

const templatesWithRsvpButtons = new Set([
   "hitched",
   "biye",
   "aura",
   "mayra",
   "milan",
   "sohala",
   "jodi",
   "starlight",
   "kalyanam",
   "niqah",
   "vows",
   "bliss",
   "faith",
   "celeste",
]);

export function getAvailableTemplates() {
  return Object.keys(templateMap);
}

export function getTemplateComponent(slug) {
  return templateMap[slug] || null;
}

export function getTemplateFieldConfig(slug) {
  const fieldConfig = templateFieldConfigs[slug];
  if (!fieldConfig) return null;

  return templatesWithRsvpButtons.has(slug)
    ? { ...fieldConfig, rsvpButtonShowHideToggle: true }
    : fieldConfig;
}

export const templateComponents = templateMap;
export const templateFields = templateFieldConfigs;

export const templateMetadata = {
  // hitched: {
  //   title: "Hitched",
  //   description: "A modern and elegant wedding invitation",
  //   category: "Wedding",
  //   indprice: 2999,
  //   usaprice: 39,
  //   paid: true,
  // },
};

export const templateAssets = {
  mayra: mayraAssets,
  jodi: jodiAssets,
  hitched: hitchedAssets,
};

export const templateImageDefaults = {
  hitched: {
    coupleMessageLocationImage: hitchedAssets.location,
    coupleMessageWeatherImage: hitchedAssets.weather,
    coupleMessageParkingImage: hitchedAssets.car,
  },
  mayra: {
    coupleMessageWeatherImage: mayraAssets.weather,
    coupleMessageStaffImage: mayraAssets.staff,
    coupleMessageParkingImage: mayraAssets.parking,
  },
  jodi: {
    coupleMessageWeatherImage: jodiAssets.weather,
    coupleMessageStaffImage: jodiAssets.staff,
    coupleMessageParkingImage: jodiAssets.parking,
    "coupleMessageImages.image1": jodiAssets.one,
    "coupleMessageImages.image2": jodiAssets.two,
    "coupleMessageImages.image3": jodiAssets.four,
    "coupleMessageImages.image4": jodiAssets.five,
  },
  aura: {
    coupleMessageWeatherImage: auraAssets.weather,
    coupleMessageStaffImage: auraAssets.staff,
    coupleMessageParkingImage: auraAssets.parking,
  },
  biye: {
    coupleMessageWeatherImage: biyeAssets.weather,
    coupleMessageStaffImage: biyeAssets.staff,
    coupleMessageParkingImage: biyeAssets.parking,
    "coupleMessageImages.image1": biyeAssets.one,
    "coupleMessageImages.image2": biyeAssets.two,
    "coupleMessageImages.image3": biyeAssets.three,
    "coupleMessageImages.image4": biyeAssets.four,
  },
  sohala: {
    coupleMessageWeatherImage: sohalaAssets.weather,
    coupleMessageStaffImage: sohalaAssets.staff,
    coupleMessageParkingImage: sohalaAssets.parking,
    "coupleMessageImages.image1": sohalaAssets.couple_one,
    "coupleMessageImages.image2": sohalaAssets.couple_two,
    "coupleMessageImages.image3": sohalaAssets.couple_three,
    "coupleMessageImages.image4": sohalaAssets.couple_four,
  },
  starlight: {
    coupleMessageWeatherImage: starlightAssets.weather,
    coupleMessageStaffImage: starlightAssets.staff,
    coupleMessageParkingImage: starlightAssets.parking,
  },
  kalyanam: {
    "coupleMessageImages.image1": kalyanamAssets.couple1,
    "coupleMessageImages.image2": kalyanamAssets.couple2,
    "coupleMessageImages.image3": kalyanamAssets.couple3,
    "coupleMessageImages.image4": kalyanamAssets.couple4,
  },
  vows: {
    coupleMessageWeatherImage: vowsAssets.weather,
    coupleMessageStaffImage: vowsAssets.staff,
    coupleMessageParkingImage: vowsAssets.parking,
    "coupleMessageImages.image1": vowsAssets.one,
    "coupleMessageImages.image2": vowsAssets.three,
    "coupleMessageImages.image3": vowsAssets.four,
    "coupleMessageImages.image4": vowsAssets.five,
  },
  bliss: {
    coupleMessageWeatherImage: blissAssets.weather,
    coupleMessageStaffImage: blissAssets.accom,
    coupleMessageParkingImage: blissAssets.parking,
    coupleMessageDressImage: blissAssets.dress,
    coupleMessageCeremonyImage: blissAssets.ceremony,
    coupleMessageContactImage: blissAssets.contact,
    "coupleMessageImages.image1": blissAssets.couple2,
    "coupleMessageImages.image2": blissAssets.couple3,
    "coupleMessageImages.image3": blissAssets.couple4,
    "coupleMessageImages.image4": blissAssets.couple5,
    "coupleMessageImages.image5": blissAssets.couple6,
    "coupleMessageImages.image6": blissAssets.couple7,
  },
  faith: {
    "coupleMessageImages.image1": faithAssets.couple_2,
    "coupleMessageImages.image2": faithAssets.couple_3,
    "coupleMessageImages.image3": faithAssets.couple_1,
    "coupleMessageImages.image4": faithAssets.couple_4,
    "coupleMessageImages.image5": faithAssets.couple_6,
    "coupleMessageImages.image6": faithAssets.couple_5,
  },
  celeste: {
    coupleMessageWeatherImage: celesteAssets.guest_1,
    coupleMessageLocationImage: celesteAssets.guest_2,
    coupleMessageParkingImage: celesteAssets.guest_3,
    coupleMessageRequestImage: celesteAssets.guest_4,
    coupleMessagePrayerImage: celesteAssets.prayer,
    coupleMessagePresenceImage: celesteAssets.presence,
    coupleMessageLoveImage: celesteAssets.love,
    "coupleMessageImages.image1": celesteAssets.wedding_1,
    "coupleMessageImages.image2": celesteAssets.wedding_2,
    "coupleMessageImages.image3": celesteAssets.wedding_3,
    "coupleMessageImages.image4": celesteAssets.wedding_4,
    "coupleMessageImages.image5": celesteAssets.wedding_5,
    "coupleMessageImages.image6": celesteAssets.wedding_6,
  },
  ivory: {
    "coupleMessageImages.image1": ivoryAssets.couple5,
    "coupleMessageImages.image2": ivoryAssets.couple3,
    "coupleMessageImages.image3": ivoryAssets.couple2,
    "coupleMessageImages.image4": ivoryAssets.couple1,
    "coupleMessageImages.image5": ivoryAssets.couple4,
  },
  milan: {
    "coupleMessageImages.image1": milanAssets.one,
    "coupleMessageImages.image2": milanAssets.two,
    "coupleMessageImages.image3": milanAssets.three,
    "coupleMessageImages.image4": milanAssets.four,
  },
  agape: {
    coupleMessageImages1: agapeAssets.couple_1,
    coupleMessageImages2: agapeAssets.couple_2,
    coupleBookImage1: agapeAssets.book_1,
    coupleBookImage2: agapeAssets.book_2,
    coupleBookImage3: agapeAssets.book_3,
    coupleBookImage4: agapeAssets.book_4,
    coupleBookImage5: agapeAssets.book_5,
  },
  lovelle: {
    coupleMessageFunctionImage1: lovelleAssets.event3,
    coupleMessageFunctionImage2: lovelleAssets.event5,
    coupleMessageFunctionImage3: lovelleAssets.event2,
    coupleMessageFunctionImage4: lovelleAssets.event4,
    coupleMessageFunctionImage5: lovelleAssets.event1,
  },
};
