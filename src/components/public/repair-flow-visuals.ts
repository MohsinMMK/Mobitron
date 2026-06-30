export type RepairFlowVisual = {
  src: string;
  alt: string;
};

export type BrandIdentity = {
  slug: string;
  displayName: string;
  familyLabel: string;
  modelStepTitle: string;
  contextLabel: string;
  accent: string;
  logo: RepairFlowVisual;
  progressClass: string;
  primaryButtonClass: string;
  activeChoiceClass: string;
  idleChoiceClass: string;
  panelClass: string;
  panelTitleClass: string;
  panelSummaryClass: string;
};

type CategoryIdentityLabel = Pick<
  BrandIdentity,
  "contextLabel" | "familyLabel" | "modelStepTitle"
>;

export const categoryVisuals = {
  mobile: {
    src: "/repair-flow/category-mobile-phones.jpg",
    alt: "Photo of a smartphone being repaired",
  },
  tablet: {
    src: "/repair-flow/category-tablet-device.jpg",
    alt: "Photo of a tablet device",
  },
  laptop: {
    src: "/repair-flow/category-laptop-desk.jpg",
    alt: "Photo of a laptop being repaired",
  },
  watch: {
    src: "/repair-flow/category-smartwatch.jpg",
    alt: "Photo of a smartwatch",
  },
} satisfies Record<string, RepairFlowVisual>;

export const issueVisuals = {
  "screen-repair": {
    src: "/repair-flow/issue-screen-repair.svg",
    alt: "Device screen repair visual",
  },
  "battery-replacement": {
    src: "/repair-flow/issue-battery-replacement.svg",
    alt: "Device battery replacement visual",
  },
  "charging-port": {
    src: "/repair-flow/issue-charging-port.svg",
    alt: "Device charging port repair visual",
  },
  "speaker-mic": {
    src: "/repair-flow/issue-speaker-mic.svg",
    alt: "Device speaker and microphone repair visual",
  },
  "camera-repair": {
    src: "/repair-flow/issue-camera-repair.svg",
    alt: "Device camera repair visual",
  },
  "keyboard-repair": {
    src: "/repair-flow/issue-keyboard-repair.svg",
    alt: "Laptop keyboard repair visual",
  },
  "water-damage": {
    src: "/repair-flow/issue-water-damage.svg",
    alt: "Device water damage repair visual",
  },
} satisfies Record<string, RepairFlowVisual>;

export const modelVisuals = {
  "iphone-17": {
    src: "/model-images/apple/iphone-17.jpg",
    alt: "iPhone 17 product image",
  },
  "iphone-16": {
    src: "/model-images/apple/iphone-16.jpg",
    alt: "iPhone 16 product image",
  },
  "iphone-15": {
    src: "/model-images/apple/iphone-15.jpg",
    alt: "iPhone 15 product image",
  },
  "iphone-14": {
    src: "/model-images/apple/iphone-14.jpg",
    alt: "iPhone 14 product image",
  },
  "iphone-13": {
    src: "/model-images/apple/iphone-13.jpg",
    alt: "iPhone 13 product image",
  },
  "iphone-12": {
    src: "/model-images/apple/iphone-12.jpg",
    alt: "iPhone 12 product image",
  },
  "iphone-11": {
    src: "/model-images/apple/iphone-11.jpg",
    alt: "iPhone 11 product image",
  },
  "iphone-x": {
    src: "/model-images/apple/iphone-x.jpg",
    alt: "iPhone X product image",
  },
  "iphone-8": {
    src: "/model-images/apple/iphone-8.jpg",
    alt: "iPhone 8 product image",
  },
  "iphone-7": {
    src: "/model-images/apple/iphone-7.jpg",
    alt: "iPhone 7 product image",
  },
  "iphone-6": {
    src: "/model-images/apple/iphone-6.jpg",
    alt: "iPhone 6 product image",
  },
  "iphone-5": {
    src: "/model-images/apple/iphone-5.jpg",
    alt: "iPhone 5 product image",
  },
} satisfies Record<string, RepairFlowVisual>;

const brandLogoFolder = "/brand-logos";

function brandLogo(fileName: string, alt: string): RepairFlowVisual {
  return {
    src: `${brandLogoFolder}/${fileName}`,
    alt,
  };
}

export const brandVisuals = {
  "acer": {
    ...brandLogo("acer.png", "Acer logo"),
  },
  "amazfit": {
    ...brandLogo("amazfit.webp", "Amazfit logo"),
  },
  "apple": {
    ...brandLogo("logos-apple.svg", "Apple logo"),
  },
  "asus": {
    ...brandLogo("logos-asus.svg", "Asus logo"),
  },
  "avita": {
    ...brandLogo("avita.png", "Avita logo"),
  },
  "beats": {
    ...brandLogo("beats.png", "Beats logo"),
  },
  "boat": {
    ...brandLogo("boat.svg", "boAt logo"),
  },
  "bose": {
    ...brandLogo("bose.svg", "Bose logo"),
  },
  "boult": {
    ...brandLogo("boult.webp", "Boult logo"),
  },
  "crossbeats": {
    ...brandLogo("crossbeats.webp", "Crossbeats logo"),
  },
  "cultsport": {
    ...brandLogo("cultsport.webp", "Cultsport logo"),
  },
  "dell": {
    ...brandLogo("dell.svg", "Dell logo"),
  },
  "dynabook": {
    ...brandLogo("dynabook.png", "Dynabook logo"),
  },
  "fastrack": {
    ...brandLogo("fastrack.png", "Fastrack logo"),
  },
  "fire-boltt": {
    ...brandLogo("fire-boltt.webp", "Fire-Boltt logo"),
  },
  "fitbit": {
    ...brandLogo("fitbit.png", "Fitbit logo"),
  },
  "fossil": {
    ...brandLogo("fossil.svg", "Fossil logo"),
  },
  "fujitsu": {
    ...brandLogo("fujitsu.svg", "Fujitsu logo"),
  },
  "garmin": {
    ...brandLogo("garmin.svg", "Garmin logo"),
  },
  "gigabyte": {
    ...brandLogo("gigabyte.png", "Gigabyte logo"),
  },
  "google": {
    ...brandLogo("logos-google.svg", "Google Pixel logo"),
  },
  "harman-kardon": {
    ...brandLogo("harman-kardon.png", "Harman Kardon logo"),
  },
  "honor": {
    ...brandLogo("honor.svg", "Honor logo"),
  },
  "hp": {
    ...brandLogo("hp.png", "HP logo"),
  },
  "huawei": {
    ...brandLogo("huawei.png", "Huawei logo"),
  },
  "infinix": {
    ...brandLogo("logos-infinix.svg", "Infinix logo"),
  },
  "iqoo": {
    ...brandLogo("logos-iqoo.svg", "iQOO logo"),
  },
  "itel": {
    ...brandLogo("itel.svg", "Itel logo"),
  },
  "jabra": {
    ...brandLogo("jabra.png", "Jabra logo"),
  },
  "jbl": {
    ...brandLogo("jbl.png", "JBL logo"),
  },
  "lava": {
    ...brandLogo("lava.png", "Lava logo"),
  },
  "lenovo": {
    ...brandLogo("lenovo.svg", "Lenovo logo"),
  },
  "lg": {
    ...brandLogo("lg.svg", "LG logo"),
  },
  "marshall": {
    ...brandLogo("marshall.webp", "Marshall logo"),
  },
  "micromax": {
    ...brandLogo("micromax.png", "Micromax logo"),
  },
  "microsoft": {
    ...brandLogo("microsoft.png", "Microsoft logo"),
  },
  "motorola": {
    ...brandLogo("logos-motorola.svg", "Motorola logo"),
  },
  "msi": {
    ...brandLogo("msi.png", "MSI logo"),
  },
  "noise": {
    ...brandLogo("noise.webp", "Noise logo"),
  },
  "nokia": {
    ...brandLogo("logos-nokia.svg", "Nokia logo"),
  },
  "nothing": {
    ...brandLogo("logos-nothing.svg", "Nothing logo"),
  },
  "oneplus": {
    ...brandLogo("logos-oneplus.svg", "OnePlus logo"),
  },
  "oppo": {
    ...brandLogo("logos-oppo.svg", "Oppo logo"),
  },
  "panasonic": {
    ...brandLogo("panasonic.svg", "Panasonic logo"),
  },
  "pebble": {
    ...brandLogo("pebble.webp", "Pebble logo"),
  },
  "poco": {
    ...brandLogo("poco.svg", "Poco logo"),
  },
  "portronics": {
    ...brandLogo("portronics.webp", "Portronics logo"),
  },
  "razer": {
    ...brandLogo("razer.svg", "Razer logo"),
  },
  "realme": {
    ...brandLogo("logos-realme.svg", "Realme logo"),
  },
  "samsung": {
    ...brandLogo("logos-samsung.svg", "Samsung logo"),
  },
  "sennheiser": {
    ...brandLogo("sennheiser.svg", "Sennheiser logo"),
  },
  "skullcandy": {
    ...brandLogo("skullcandy.svg", "Skullcandy logo"),
  },
  "sony": {
    ...brandLogo("sony.svg", "Sony logo"),
  },
  "soundcore": {
    ...brandLogo("soundcore.webp", "Soundcore logo"),
  },
  "tecno": {
    ...brandLogo("logos-tecno.svg", "Tecno logo"),
  },
  "vaio": {
    ...brandLogo("vaio.png", "Vaio logo"),
  },
  "vivo": {
    ...brandLogo("logos-vivo.svg", "Vivo logo"),
  },
  "xiaomi": {
    ...brandLogo("logos-xiaomi.svg", "Xiaomi logo"),
  },
  "zebronics": {
    ...brandLogo("zebronics.webp", "Zebronics logo"),
  },
} satisfies Record<string, RepairFlowVisual>;

export const brandIdentities = {
  apple: {
    slug: "apple",
    displayName: "Apple",
    familyLabel: "Apple",
    modelStepTitle: "Choose your Apple device",
    contextLabel: "Apple device repair",
    accent: "#1d1d1f",
    logo: brandVisuals.apple,
    progressClass: "[&_[data-slot=progress-indicator]]:bg-[#1d1d1f]",
    primaryButtonClass: "bg-[#1d1d1f] hover:bg-black disabled:bg-[#9b9a91]",
    activeChoiceClass:
      "border-[#1d1d1f] bg-[#f5f5f7] text-[#1d1d1f] ring-4 ring-[#1d1d1f]/10",
    idleChoiceClass:
      "border-[#d2d2d7] bg-white text-[#26322e] hover:border-[#1d1d1f] hover:bg-[#f5f5f7]",
    panelClass: "border-[#d2d2d7] bg-white text-[#1d1d1f]",
    panelTitleClass: "text-[#1d1d1f]",
    panelSummaryClass: "text-[#5f6368]",
  },
  samsung: {
    slug: "samsung",
    displayName: "Samsung",
    familyLabel: "Galaxy",
    modelStepTitle: "Choose your Galaxy device",
    contextLabel: "Samsung Galaxy repair",
    accent: "#1428A0",
    logo: brandVisuals.samsung,
    progressClass: "[&_[data-slot=progress-indicator]]:bg-[#1428A0]",
    primaryButtonClass: "bg-[#1428A0] hover:bg-[#0f207f] disabled:bg-[#9b9a91]",
    activeChoiceClass:
      "border-[#1428A0] bg-[#f3f7ff] text-[#10204d] ring-4 ring-[#1428A0]/10",
    idleChoiceClass:
      "border-[#d7def3] bg-white text-[#26322e] hover:border-[#1428A0] hover:bg-[#f6f8ff]",
    panelClass: "border-[#c8d5f6] bg-white text-[#13224d]",
    panelTitleClass: "text-[#1428A0]",
    panelSummaryClass: "text-[#526082]",
  },
} satisfies Record<string, BrandIdentity>;

const categoryIdentityLabels: Partial<
  Record<keyof typeof brandIdentities, Record<string, CategoryIdentityLabel>>
> = {
  apple: {
    mobile: {
      familyLabel: "iPhone",
      modelStepTitle: "Choose your iPhone",
      contextLabel: "Apple iPhone repair",
    },
    tablet: {
      familyLabel: "iPad",
      modelStepTitle: "Choose your iPad",
      contextLabel: "Apple iPad repair",
    },
    laptop: {
      familyLabel: "Mac",
      modelStepTitle: "Choose your Mac",
      contextLabel: "Apple Mac repair",
    },
    watch: {
      familyLabel: "Apple Watch",
      modelStepTitle: "Choose your Apple Watch",
      contextLabel: "Apple Watch repair",
    },
    audio: {
      familyLabel: "AirPods",
      modelStepTitle: "Choose your AirPods",
      contextLabel: "Apple AirPods repair",
    },
  },
};

export function getBrandIdentity(brandSlug?: string, categorySlug?: string) {
  if (!brandSlug) return null;
  const identity = brandIdentities[brandSlug as keyof typeof brandIdentities];
  if (!identity) return null;

  const categoryLabels =
    categorySlug &&
    categoryIdentityLabels[identity.slug as keyof typeof categoryIdentityLabels]?.[
      categorySlug
    ];

  return categoryLabels ? { ...identity, ...categoryLabels } : identity;
}
