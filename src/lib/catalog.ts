import type {
  CatalogBrand,
  CatalogCategory,
  CatalogModel,
  CatalogModelSeries,
  RepairIssue,
  RepairPath,
} from "./types";

const catalogSeed: {
  categories: CatalogCategory[];
  brands: CatalogBrand[];
  models: CatalogModel[];
  issues: RepairIssue[];
} = {
  categories: [
    {
      slug: "mobile",
      name: "Mobile phones",
      pluralLabel: "phones",
      description: "Doorstep repair requests for iPhone and Android phones.",
    },
    {
      slug: "tablet",
      name: "Tablets",
      pluralLabel: "tablets",
      description: "iPad, Galaxy Tab, and tablet repair requests across Doha.",
    },
    {
      slug: "laptop",
      name: "Laptops",
      pluralLabel: "laptops",
      description: "Laptop diagnostics, keyboard, battery, and display requests.",
    },
    {
      slug: "watch",
      name: "Smart watches",
      pluralLabel: "watches",
      description: "Apple Watch and wearable repair requests.",
    },
  ],
  brands: [
    { slug: "apple", name: "Apple", categorySlug: "mobile" },
    { slug: "samsung", name: "Samsung", categorySlug: "mobile" },
    { slug: "oneplus", name: "OnePlus", categorySlug: "mobile" },
    { slug: "google", name: "Google Pixel", categorySlug: "mobile" },
    { slug: "xiaomi", name: "Xiaomi", categorySlug: "mobile" },
    { slug: "apple", name: "Apple", categorySlug: "tablet" },
    { slug: "samsung", name: "Samsung", categorySlug: "tablet" },
    { slug: "lenovo", name: "Lenovo", categorySlug: "tablet" },
    { slug: "apple", name: "Apple", categorySlug: "laptop" },
    { slug: "dell", name: "Dell", categorySlug: "laptop" },
    { slug: "hp", name: "HP", categorySlug: "laptop" },
    { slug: "lenovo", name: "Lenovo", categorySlug: "laptop" },
    { slug: "apple", name: "Apple", categorySlug: "watch" },
    { slug: "samsung", name: "Samsung", categorySlug: "watch" },
    { slug: "apple", name: "Apple", categorySlug: "audio" },
    { slug: "sony", name: "Sony", categorySlug: "audio" },
    { slug: "oppo", name: "Oppo", categorySlug: "mobile" },
    { slug: "oppo", name: "Oppo", categorySlug: "tablet" },
    { slug: "vivo", name: "Vivo", categorySlug: "mobile" },
    { slug: "vivo", name: "Vivo", categorySlug: "tablet" },
    { slug: "realme", name: "Realme", categorySlug: "mobile" },
    { slug: "realme", name: "Realme", categorySlug: "tablet" },
    { slug: "motorola", name: "Motorola", categorySlug: "mobile" },
    { slug: "motorola", name: "Motorola", categorySlug: "tablet" },
    { slug: "nothing", name: "Nothing", categorySlug: "mobile" },
    { slug: "nokia", name: "Nokia", categorySlug: "mobile" },
    { slug: "nokia", name: "Nokia", categorySlug: "tablet" },
    { slug: "asus", name: "Asus", categorySlug: "mobile" },
    { slug: "asus", name: "Asus", categorySlug: "tablet" },
    { slug: "tecno", name: "Tecno", categorySlug: "mobile" },
    { slug: "infinix", name: "Infinix", categorySlug: "mobile" },
    { slug: "iqoo", name: "iQOO", categorySlug: "mobile" },
    { slug: "poco", name: "Poco", categorySlug: "mobile" },
    { slug: "honor", name: "Honor", categorySlug: "mobile" },
    { slug: "honor", name: "Honor", categorySlug: "tablet" },
    { slug: "huawei", name: "Huawei", categorySlug: "mobile" },
    { slug: "huawei", name: "Huawei", categorySlug: "tablet" },
    { slug: "lava", name: "Lava", categorySlug: "mobile" },
    { slug: "micromax", name: "Micromax", categorySlug: "mobile" },
    { slug: "itel", name: "Itel", categorySlug: "mobile" },
    { slug: "acer", name: "Acer", categorySlug: "laptop" },
    { slug: "msi", name: "MSI", categorySlug: "laptop" },
    { slug: "microsoft", name: "Microsoft", categorySlug: "laptop" },
    { slug: "microsoft", name: "Microsoft", categorySlug: "tablet" },
    { slug: "razer", name: "Razer", categorySlug: "laptop" },
    { slug: "lg", name: "LG", categorySlug: "laptop" },
    { slug: "dynabook", name: "Dynabook", categorySlug: "laptop" },
    { slug: "fujitsu", name: "Fujitsu", categorySlug: "laptop" },
    { slug: "vaio", name: "Vaio", categorySlug: "laptop" },
    { slug: "gigabyte", name: "Gigabyte", categorySlug: "laptop" },
    { slug: "panasonic", name: "Panasonic", categorySlug: "laptop" },
    { slug: "panasonic", name: "Panasonic", categorySlug: "tablet" },
    { slug: "avita", name: "Avita", categorySlug: "laptop" },
    { slug: "jbl", name: "JBL", categorySlug: "audio" },
    { slug: "boat", name: "boAt", categorySlug: "audio" },
    { slug: "noise", name: "Noise", categorySlug: "audio" },
    { slug: "boult", name: "Boult", categorySlug: "audio" },
    { slug: "skullcandy", name: "Skullcandy", categorySlug: "audio" },
    { slug: "sennheiser", name: "Sennheiser", categorySlug: "audio" },
    { slug: "bose", name: "Bose", categorySlug: "audio" },
    { slug: "beats", name: "Beats", categorySlug: "audio" },
    { slug: "jabra", name: "Jabra", categorySlug: "audio" },
    { slug: "marshall", name: "Marshall", categorySlug: "audio" },
    { slug: "soundcore", name: "Soundcore", categorySlug: "audio" },
    { slug: "harman-kardon", name: "Harman Kardon", categorySlug: "audio" },
    { slug: "portronics", name: "Portronics", categorySlug: "audio" },
    { slug: "zebronics", name: "Zebronics", categorySlug: "audio" },
    { slug: "garmin", name: "Garmin", categorySlug: "watch" },
    { slug: "fitbit", name: "Fitbit", categorySlug: "watch" },
    { slug: "amazfit", name: "Amazfit", categorySlug: "watch" },
    { slug: "fossil", name: "Fossil", categorySlug: "watch" },
    { slug: "fire-boltt", name: "Fire-Boltt", categorySlug: "watch" },
    { slug: "pebble", name: "Pebble", categorySlug: "watch" },
    { slug: "crossbeats", name: "Crossbeats", categorySlug: "watch" },
    { slug: "fastrack", name: "Fastrack", categorySlug: "watch" },
    { slug: "cultsport", name: "Cultsport", categorySlug: "watch" },
  ],
  models: [
    {
      slug: "iphone-17",
      name: "iPhone 17",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-17",
      releaseTier: "current",
    },
    {
      slug: "iphone-17-pro",
      name: "iPhone 17 Pro",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-17",
      releaseTier: "current",
    },
    {
      slug: "iphone-17-pro-max",
      name: "iPhone 17 Pro Max",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-17",
      releaseTier: "current",
    },
    {
      slug: "iphone-air",
      name: "iPhone Air",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-17",
      releaseTier: "current",
    },
    {
      slug: "iphone-17e",
      name: "iPhone 17e",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-17",
      releaseTier: "current",
    },
    {
      slug: "iphone-16",
      name: "iPhone 16",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-16",
      releaseTier: "current",
    },
    {
      slug: "iphone-16-plus",
      name: "iPhone 16 Plus",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-16",
      releaseTier: "current",
    },
    {
      slug: "iphone-16-pro",
      name: "iPhone 16 Pro",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-16",
      releaseTier: "current",
    },
    {
      slug: "iphone-16-pro-max",
      name: "iPhone 16 Pro Max",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-16",
      releaseTier: "current",
    },
    {
      slug: "iphone-16e",
      name: "iPhone 16e",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-16",
      releaseTier: "current",
    },
    {
      slug: "iphone-15",
      name: "iPhone 15",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-15",
      releaseTier: "popular",
    },
    {
      slug: "iphone-15-plus",
      name: "iPhone 15 Plus",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-15",
      releaseTier: "popular",
    },
    {
      slug: "iphone-15-pro",
      name: "iPhone 15 Pro",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-15",
      releaseTier: "popular",
    },
    {
      slug: "iphone-15-pro-max",
      name: "iPhone 15 Pro Max",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-15",
      releaseTier: "popular",
    },
    {
      slug: "iphone-14",
      name: "iPhone 14",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-14",
      releaseTier: "popular",
    },
    {
      slug: "iphone-14-plus",
      name: "iPhone 14 Plus",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-14",
      releaseTier: "popular",
    },
    {
      slug: "iphone-14-pro",
      name: "iPhone 14 Pro",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-14",
      releaseTier: "popular",
    },
    {
      slug: "iphone-14-pro-max",
      name: "iPhone 14 Pro Max",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-14",
      releaseTier: "popular",
    },
    {
      slug: "iphone-13",
      name: "iPhone 13",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-13",
      releaseTier: "popular",
    },
    {
      slug: "iphone-13-mini",
      name: "iPhone 13 mini",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-13",
      releaseTier: "popular",
    },
    {
      slug: "iphone-13-pro",
      name: "iPhone 13 Pro",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-13",
      releaseTier: "popular",
    },
    {
      slug: "iphone-13-pro-max",
      name: "iPhone 13 Pro Max",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-13",
      releaseTier: "popular",
    },
    {
      slug: "iphone-12",
      name: "iPhone 12",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-12",
      releaseTier: "legacy",
    },
    {
      slug: "iphone-12-mini",
      name: "iPhone 12 mini",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-12",
      releaseTier: "legacy",
    },
    {
      slug: "iphone-12-pro",
      name: "iPhone 12 Pro",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-12",
      releaseTier: "legacy",
    },
    {
      slug: "iphone-12-pro-max",
      name: "iPhone 12 Pro Max",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-12",
      releaseTier: "legacy",
    },
    {
      slug: "iphone-11",
      name: "iPhone 11",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-11",
      releaseTier: "legacy",
    },
    {
      slug: "iphone-11-pro",
      name: "iPhone 11 Pro",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-11",
      releaseTier: "legacy",
    },
    {
      slug: "iphone-11-pro-max",
      name: "iPhone 11 Pro Max",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-11",
      releaseTier: "legacy",
    },
    {
      slug: "iphone-x",
      name: "iPhone X",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-x",
      releaseTier: "legacy",
    },
    {
      slug: "iphone-xs",
      name: "iPhone XS",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-x",
      releaseTier: "legacy",
    },
    {
      slug: "iphone-xs-max",
      name: "iPhone XS Max",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-x",
      releaseTier: "legacy",
    },
    {
      slug: "iphone-xr",
      name: "iPhone XR",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-x",
      releaseTier: "legacy",
    },
    {
      slug: "iphone-8",
      name: "iPhone 8",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-8",
      releaseTier: "legacy",
    },
    {
      slug: "iphone-8-plus",
      name: "iPhone 8 Plus",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-8",
      releaseTier: "legacy",
    },
    {
      slug: "iphone-7",
      name: "iPhone 7",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-7",
      releaseTier: "legacy",
    },
    {
      slug: "iphone-7-plus",
      name: "iPhone 7 Plus",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-7",
      releaseTier: "legacy",
    },
    {
      slug: "iphone-6",
      name: "iPhone 6",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-6",
      releaseTier: "legacy",
    },
    {
      slug: "iphone-6-plus",
      name: "iPhone 6 Plus",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-6",
      releaseTier: "legacy",
    },
    {
      slug: "iphone-6s",
      name: "iPhone 6s",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-6",
      releaseTier: "legacy",
    },
    {
      slug: "iphone-6s-plus",
      name: "iPhone 6s Plus",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-6",
      releaseTier: "legacy",
    },
    {
      slug: "iphone-5",
      name: "iPhone 5",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-5",
      releaseTier: "legacy",
    },
    {
      slug: "iphone-5c",
      name: "iPhone 5c",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-5",
      releaseTier: "legacy",
    },
    {
      slug: "iphone-5s",
      name: "iPhone 5s",
      brandSlug: "apple",
      categorySlug: "mobile",
      seriesSlug: "iphone-5",
      releaseTier: "legacy",
    },
    {
      slug: "galaxy-s24",
      name: "Galaxy S24",
      brandSlug: "samsung",
      categorySlug: "mobile",
      seriesSlug: "galaxy-s24",
      releaseTier: "current",
    },
    {
      slug: "galaxy-s23",
      name: "Galaxy S23",
      brandSlug: "samsung",
      categorySlug: "mobile",
      seriesSlug: "galaxy-s23",
      releaseTier: "popular",
    },
    {
      slug: "oneplus-12",
      name: "OnePlus 12",
      brandSlug: "oneplus",
      categorySlug: "mobile",
      seriesSlug: "oneplus-12",
      releaseTier: "current",
    },
    {
      slug: "pixel-8",
      name: "Pixel 8",
      brandSlug: "google",
      categorySlug: "mobile",
      seriesSlug: "pixel-8",
      releaseTier: "popular",
    },
    {
      slug: "redmi-note-13",
      name: "Redmi Note 13",
      brandSlug: "xiaomi",
      categorySlug: "mobile",
      seriesSlug: "redmi-note-13",
      releaseTier: "popular",
    },
    {
      slug: "ipad-air-m2",
      name: "iPad Air M2",
      brandSlug: "apple",
      categorySlug: "tablet",
      seriesSlug: "ipad-air-m2",
      releaseTier: "current",
    },
    {
      slug: "ipad-10th-gen",
      name: "iPad 10th Gen",
      brandSlug: "apple",
      categorySlug: "tablet",
      seriesSlug: "ipad-10th-gen",
      releaseTier: "popular",
    },
    {
      slug: "galaxy-tab-s9",
      name: "Galaxy Tab S9",
      brandSlug: "samsung",
      categorySlug: "tablet",
      seriesSlug: "galaxy-tab-s9",
      releaseTier: "popular",
    },
    {
      slug: "tab-m10",
      name: "Tab M10",
      brandSlug: "lenovo",
      categorySlug: "tablet",
      seriesSlug: "tab-m10",
      releaseTier: "popular",
    },
    {
      slug: "macbook-air-m2",
      name: "MacBook Air M2",
      brandSlug: "apple",
      categorySlug: "laptop",
      seriesSlug: "macbook-air-m2",
      releaseTier: "popular",
    },
    {
      slug: "xps-13",
      name: "XPS 13",
      brandSlug: "dell",
      categorySlug: "laptop",
      seriesSlug: "xps-13",
      releaseTier: "popular",
    },
    {
      slug: "pavilion-14",
      name: "Pavilion 14",
      brandSlug: "hp",
      categorySlug: "laptop",
      seriesSlug: "pavilion-14",
      releaseTier: "popular",
    },
    {
      slug: "thinkpad-e14",
      name: "ThinkPad E14",
      brandSlug: "lenovo",
      categorySlug: "laptop",
      seriesSlug: "thinkpad-e14",
      releaseTier: "popular",
    },
    {
      slug: "apple-watch-series-9",
      name: "Watch Series 9",
      brandSlug: "apple",
      categorySlug: "watch",
      seriesSlug: "apple-watch-series-9",
      releaseTier: "popular",
    },
    {
      slug: "galaxy-watch-6",
      name: "Galaxy Watch 6",
      brandSlug: "samsung",
      categorySlug: "watch",
      seriesSlug: "galaxy-watch-6",
      releaseTier: "popular",
    },
    {
      slug: "airpods-pro-2",
      name: "AirPods Pro 2",
      brandSlug: "apple",
      categorySlug: "audio",
      seriesSlug: "airpods-pro-2",
      releaseTier: "popular",
    },
    {
      slug: "wf-1000xm5",
      name: "WF-1000XM5",
      brandSlug: "sony",
      categorySlug: "audio",
      seriesSlug: "wf-1000xm5",
      releaseTier: "current",
    },
    {
      slug: "oppo-reno-12",
      name: "Reno 12",
      brandSlug: "oppo",
      categorySlug: "mobile",
      seriesSlug: "oppo-reno-12",
      releaseTier: "current",
    },
    {
      slug: "oppo-pad-air",
      name: "Pad Air",
      brandSlug: "oppo",
      categorySlug: "tablet",
      seriesSlug: "oppo-pad-air",
      releaseTier: "popular",
    },
    {
      slug: "vivo-v30",
      name: "V30",
      brandSlug: "vivo",
      categorySlug: "mobile",
      seriesSlug: "vivo-v30",
      releaseTier: "popular",
    },
    {
      slug: "vivo-pad-3",
      name: "Pad 3",
      brandSlug: "vivo",
      categorySlug: "tablet",
      seriesSlug: "vivo-pad-3",
      releaseTier: "current",
    },
    {
      slug: "realme-12-pro",
      name: "12 Pro",
      brandSlug: "realme",
      categorySlug: "mobile",
      seriesSlug: "realme-12-pro",
      releaseTier: "popular",
    },
    {
      slug: "realme-pad-2",
      name: "Pad 2",
      brandSlug: "realme",
      categorySlug: "tablet",
      seriesSlug: "realme-pad-2",
      releaseTier: "popular",
    },
    {
      slug: "motorola-edge-50",
      name: "Edge 50",
      brandSlug: "motorola",
      categorySlug: "mobile",
      seriesSlug: "motorola-edge-50",
      releaseTier: "current",
    },
    {
      slug: "motorola-tab-g70",
      name: "Tab G70",
      brandSlug: "motorola",
      categorySlug: "tablet",
      seriesSlug: "motorola-tab-g70",
      releaseTier: "popular",
    },
    {
      slug: "nothing-phone-2a",
      name: "Phone (2a)",
      brandSlug: "nothing",
      categorySlug: "mobile",
      seriesSlug: "nothing-phone-2a",
      releaseTier: "current",
    },
    {
      slug: "nokia-g42",
      name: "G42",
      brandSlug: "nokia",
      categorySlug: "mobile",
      seriesSlug: "nokia-g42",
      releaseTier: "popular",
    },
    {
      slug: "nokia-t21",
      name: "T21",
      brandSlug: "nokia",
      categorySlug: "tablet",
      seriesSlug: "nokia-t21",
      releaseTier: "popular",
    },
    {
      slug: "asus-rog-phone-8",
      name: "ROG Phone 8",
      brandSlug: "asus",
      categorySlug: "mobile",
      seriesSlug: "asus-rog-phone-8",
      releaseTier: "current",
    },
    {
      slug: "asus-zenpad-10",
      name: "ZenPad 10",
      brandSlug: "asus",
      categorySlug: "tablet",
      seriesSlug: "asus-zenpad-10",
      releaseTier: "legacy",
    },
    {
      slug: "tecno-camon-30",
      name: "Camon 30",
      brandSlug: "tecno",
      categorySlug: "mobile",
      seriesSlug: "tecno-camon-30",
      releaseTier: "popular",
    },
    {
      slug: "infinix-note-40",
      name: "Note 40",
      brandSlug: "infinix",
      categorySlug: "mobile",
      seriesSlug: "infinix-note-40",
      releaseTier: "popular",
    },
    {
      slug: "iqoo-neo-9-pro",
      name: "Neo 9 Pro",
      brandSlug: "iqoo",
      categorySlug: "mobile",
      seriesSlug: "iqoo-neo-9-pro",
      releaseTier: "current",
    },
    {
      slug: "poco-x6-pro",
      name: "X6 Pro",
      brandSlug: "poco",
      categorySlug: "mobile",
      seriesSlug: "poco-x6-pro",
      releaseTier: "popular",
    },
    {
      slug: "honor-90",
      name: "90",
      brandSlug: "honor",
      categorySlug: "mobile",
      seriesSlug: "honor-90",
      releaseTier: "popular",
    },
    {
      slug: "honor-pad-9",
      name: "Pad 9",
      brandSlug: "honor",
      categorySlug: "tablet",
      seriesSlug: "honor-pad-9",
      releaseTier: "current",
    },
    {
      slug: "huawei-pura-70",
      name: "Pura 70",
      brandSlug: "huawei",
      categorySlug: "mobile",
      seriesSlug: "huawei-pura-70",
      releaseTier: "current",
    },
    {
      slug: "huawei-matepad-11",
      name: "MatePad 11",
      brandSlug: "huawei",
      categorySlug: "tablet",
      seriesSlug: "huawei-matepad-11",
      releaseTier: "popular",
    },
    {
      slug: "lava-agni-2",
      name: "Agni 2",
      brandSlug: "lava",
      categorySlug: "mobile",
      seriesSlug: "lava-agni-2",
      releaseTier: "popular",
    },
    {
      slug: "micromax-in-note-2",
      name: "IN Note 2",
      brandSlug: "micromax",
      categorySlug: "mobile",
      seriesSlug: "micromax-in-note-2",
      releaseTier: "popular",
    },
    {
      slug: "itel-p55",
      name: "P55",
      brandSlug: "itel",
      categorySlug: "mobile",
      seriesSlug: "itel-p55",
      releaseTier: "popular",
    },
    {
      slug: "acer-aspire-5",
      name: "Aspire 5",
      brandSlug: "acer",
      categorySlug: "laptop",
      seriesSlug: "acer-aspire-5",
      releaseTier: "popular",
    },
    {
      slug: "msi-modern-14",
      name: "Modern 14",
      brandSlug: "msi",
      categorySlug: "laptop",
      seriesSlug: "msi-modern-14",
      releaseTier: "popular",
    },
    {
      slug: "microsoft-surface-laptop-5",
      name: "Surface Laptop 5",
      brandSlug: "microsoft",
      categorySlug: "laptop",
      seriesSlug: "microsoft-surface-laptop-5",
      releaseTier: "popular",
    },
    {
      slug: "microsoft-surface-pro-9",
      name: "Surface Pro 9",
      brandSlug: "microsoft",
      categorySlug: "tablet",
      seriesSlug: "microsoft-surface-pro-9",
      releaseTier: "popular",
    },
    {
      slug: "razer-blade-14",
      name: "Blade 14",
      brandSlug: "razer",
      categorySlug: "laptop",
      seriesSlug: "razer-blade-14",
      releaseTier: "current",
    },
    {
      slug: "lg-gram-16",
      name: "Gram 16",
      brandSlug: "lg",
      categorySlug: "laptop",
      seriesSlug: "lg-gram-16",
      releaseTier: "popular",
    },
    {
      slug: "dynabook-satellite-pro",
      name: "Satellite Pro",
      brandSlug: "dynabook",
      categorySlug: "laptop",
      seriesSlug: "dynabook-satellite-pro",
      releaseTier: "popular",
    },
    {
      slug: "fujitsu-lifebook-u9312",
      name: "Lifebook U9312",
      brandSlug: "fujitsu",
      categorySlug: "laptop",
      seriesSlug: "fujitsu-lifebook-u9312",
      releaseTier: "popular",
    },
    {
      slug: "vaio-fe-14",
      name: "FE 14",
      brandSlug: "vaio",
      categorySlug: "laptop",
      seriesSlug: "vaio-fe-14",
      releaseTier: "popular",
    },
    {
      slug: "gigabyte-g5",
      name: "G5",
      brandSlug: "gigabyte",
      categorySlug: "laptop",
      seriesSlug: "gigabyte-g5",
      releaseTier: "popular",
    },
    {
      slug: "panasonic-toughbook-55",
      name: "Toughbook 55",
      brandSlug: "panasonic",
      categorySlug: "laptop",
      seriesSlug: "panasonic-toughbook-55",
      releaseTier: "popular",
    },
    {
      slug: "panasonic-toughbook-g2",
      name: "Toughbook G2",
      brandSlug: "panasonic",
      categorySlug: "tablet",
      seriesSlug: "panasonic-toughbook-g2",
      releaseTier: "popular",
    },
    {
      slug: "avita-liber-v14",
      name: "Liber V14",
      brandSlug: "avita",
      categorySlug: "laptop",
      seriesSlug: "avita-liber-v14",
      releaseTier: "popular",
    },
    {
      slug: "jbl-live-pro-2",
      name: "Live Pro 2",
      brandSlug: "jbl",
      categorySlug: "audio",
      seriesSlug: "jbl-live-pro-2",
      releaseTier: "popular",
    },
    {
      slug: "boat-airdopes-141",
      name: "Airdopes 141",
      brandSlug: "boat",
      categorySlug: "audio",
      seriesSlug: "boat-airdopes-141",
      releaseTier: "popular",
    },
    {
      slug: "noise-buds-x",
      name: "Buds X",
      brandSlug: "noise",
      categorySlug: "audio",
      seriesSlug: "noise-buds-x",
      releaseTier: "popular",
    },
    {
      slug: "boult-z40",
      name: "Z40",
      brandSlug: "boult",
      categorySlug: "audio",
      seriesSlug: "boult-z40",
      releaseTier: "popular",
    },
    {
      slug: "skullcandy-dime-3",
      name: "Dime 3",
      brandSlug: "skullcandy",
      categorySlug: "audio",
      seriesSlug: "skullcandy-dime-3",
      releaseTier: "popular",
    },
    {
      slug: "sennheiser-momentum-tw4",
      name: "Momentum True Wireless 4",
      brandSlug: "sennheiser",
      categorySlug: "audio",
      seriesSlug: "sennheiser-momentum-tw4",
      releaseTier: "current",
    },
    {
      slug: "bose-qc-earbuds",
      name: "QuietComfort Earbuds",
      brandSlug: "bose",
      categorySlug: "audio",
      seriesSlug: "bose-qc-earbuds",
      releaseTier: "popular",
    },
    {
      slug: "beats-studio-buds",
      name: "Studio Buds",
      brandSlug: "beats",
      categorySlug: "audio",
      seriesSlug: "beats-studio-buds",
      releaseTier: "popular",
    },
    {
      slug: "jabra-elite-8-active",
      name: "Elite 8 Active",
      brandSlug: "jabra",
      categorySlug: "audio",
      seriesSlug: "jabra-elite-8-active",
      releaseTier: "current",
    },
    {
      slug: "marshall-minor-iv",
      name: "Minor IV",
      brandSlug: "marshall",
      categorySlug: "audio",
      seriesSlug: "marshall-minor-iv",
      releaseTier: "current",
    },
    {
      slug: "soundcore-liberty-4",
      name: "Liberty 4",
      brandSlug: "soundcore",
      categorySlug: "audio",
      seriesSlug: "soundcore-liberty-4",
      releaseTier: "popular",
    },
    {
      slug: "harman-kardon-onyx-studio-8",
      name: "Onyx Studio 8",
      brandSlug: "harman-kardon",
      categorySlug: "audio",
      seriesSlug: "harman-kardon-onyx-studio-8",
      releaseTier: "popular",
    },
    {
      slug: "portronics-harmonics-twins-s6",
      name: "Harmonics Twins S6",
      brandSlug: "portronics",
      categorySlug: "audio",
      seriesSlug: "portronics-harmonics-twins-s6",
      releaseTier: "popular",
    },
    {
      slug: "zebronics-zeb-sound-bomb",
      name: "Zeb-Sound Bomb",
      brandSlug: "zebronics",
      categorySlug: "audio",
      seriesSlug: "zebronics-zeb-sound-bomb",
      releaseTier: "popular",
    },
    {
      slug: "garmin-venu-3",
      name: "Venu 3",
      brandSlug: "garmin",
      categorySlug: "watch",
      seriesSlug: "garmin-venu-3",
      releaseTier: "current",
    },
    {
      slug: "fitbit-versa-4",
      name: "Versa 4",
      brandSlug: "fitbit",
      categorySlug: "watch",
      seriesSlug: "fitbit-versa-4",
      releaseTier: "popular",
    },
    {
      slug: "amazfit-gtr-4",
      name: "GTR 4",
      brandSlug: "amazfit",
      categorySlug: "watch",
      seriesSlug: "amazfit-gtr-4",
      releaseTier: "popular",
    },
    {
      slug: "fossil-gen-6",
      name: "Gen 6",
      brandSlug: "fossil",
      categorySlug: "watch",
      seriesSlug: "fossil-gen-6",
      releaseTier: "popular",
    },
    {
      slug: "fire-boltt-ninja-call-pro",
      name: "Ninja Call Pro",
      brandSlug: "fire-boltt",
      categorySlug: "watch",
      seriesSlug: "fire-boltt-ninja-call-pro",
      releaseTier: "popular",
    },
    {
      slug: "pebble-cosmos",
      name: "Cosmos",
      brandSlug: "pebble",
      categorySlug: "watch",
      seriesSlug: "pebble-cosmos",
      releaseTier: "popular",
    },
    {
      slug: "crossbeats-orbit",
      name: "Orbit",
      brandSlug: "crossbeats",
      categorySlug: "watch",
      seriesSlug: "crossbeats-orbit",
      releaseTier: "popular",
    },
    {
      slug: "fastrack-reflex",
      name: "Reflex",
      brandSlug: "fastrack",
      categorySlug: "watch",
      seriesSlug: "fastrack-reflex",
      releaseTier: "popular",
    },
    {
      slug: "cultsport-active-t",
      name: "Active T",
      brandSlug: "cultsport",
      categorySlug: "watch",
      seriesSlug: "cultsport-active-t",
      releaseTier: "popular",
    },
  ],
  issues: [
    {
      slug: "screen-repair",
      name: "Screen repair",
      categorySlugs: ["mobile", "tablet", "laptop", "watch"],
      repairMode: "doorstep",
      warrantyEligible: true,
      warrantyDays: 90,
      customerHint:
        "A technician will inspect the display and quote before replacing any part.",
      technicianGuidance:
        "Confirm display variant, touch response, frame condition, and part grade before quoting.",
    },
    {
      slug: "battery-replacement",
      name: "Battery replacement",
      categorySlugs: ["mobile", "tablet", "laptop", "watch", "audio"],
      repairMode: "doorstep",
      warrantyEligible: true,
      warrantyDays: 90,
      customerHint:
        "Share battery drain, swelling, heating, or charging behavior so the technician calls prepared.",
      technicianGuidance:
        "Check cycle symptoms, swelling, charging IC risk, and warranty eligibility before repair.",
    },
    {
      slug: "charging-port",
      name: "Charging port issue",
      categorySlugs: ["mobile", "tablet", "laptop", "audio"],
      repairMode: "doorstep",
      warrantyEligible: true,
      warrantyDays: 90,
      customerHint:
        "Tell us if the device charges loosely, slowly, or only at a certain cable angle.",
      technicianGuidance:
        "Inspect port, cable behavior, board traces, and water marks before quoting.",
    },
    {
      slug: "speaker-mic",
      name: "Speaker or mic issue",
      categorySlugs: ["mobile", "tablet", "laptop", "audio"],
      repairMode: "doorstep",
      warrantyEligible: true,
      warrantyDays: 90,
      customerHint:
        "Best for no sound, distorted calls, low mic volume, or one-sided audio.",
      technicianGuidance:
        "Run audio tests, inspect mesh, flex, liquid damage, and software routing.",
    },
    {
      slug: "camera-repair",
      name: "Camera repair",
      categorySlugs: ["mobile", "tablet", "laptop"],
      repairMode: "doorstep",
      warrantyEligible: true,
      warrantyDays: 90,
      customerHint:
        "Upload a camera sample or describe blur, black screen, shake, or lens damage.",
      technicianGuidance:
        "Check camera module, lens glass, focus motor, and software permissions.",
    },
    {
      slug: "keyboard-repair",
      name: "Keyboard repair",
      categorySlugs: ["laptop"],
      repairMode: "hybrid",
      warrantyEligible: true,
      warrantyDays: 90,
      customerHint:
        "A technician may need pickup support if liquid damage or board-level work is found.",
      technicianGuidance:
        "Check spill history, key matrix, top case, and whether lab diagnosis is needed.",
    },
    {
      slug: "water-damage",
      name: "Water damage diagnosis",
      categorySlugs: ["mobile", "tablet", "laptop", "watch", "audio"],
      repairMode: "pickup",
      warrantyEligible: false,
      warrantyDays: 0,
      customerHint:
        "Water damage usually needs pickup or lab diagnosis before a safe quote.",
      technicianGuidance:
        "Do not promise on-site completion; inspect corrosion and explain diagnosis path.",
    },
  ],
};

function getModelSeriesName(model: CatalogModel) {
  return /series/i.test(model.name) ? model.name : `${model.name} Series`;
}

function buildModelSeries(models: CatalogModel[]): CatalogModelSeries[] {
  const series = new Map<string, CatalogModelSeries>();

  models.forEach((model, index) => {
    const key = `${model.categorySlug}:${model.brandSlug}:${model.seriesSlug}`;

    if (series.has(key)) return;

    series.set(key, {
      slug: model.seriesSlug,
      name: getModelSeriesName(model),
      brandSlug: model.brandSlug,
      categorySlug: model.categorySlug,
      order: index,
    });
  });

  return Array.from(series.values());
}

const publicCategorySlugs = new Set(
  catalogSeed.categories.map((category) => category.slug),
);

const publicBrands = catalogSeed.brands.filter((brand) =>
  publicCategorySlugs.has(brand.categorySlug),
);

const publicModels = catalogSeed.models.filter((model) =>
  publicCategorySlugs.has(model.categorySlug),
);

const publicIssues = catalogSeed.issues
  .map((issue) => ({
    ...issue,
    categorySlugs: issue.categorySlugs.filter((categorySlug) =>
      publicCategorySlugs.has(categorySlug),
    ),
  }))
  .filter((issue) => issue.categorySlugs.length > 0);

export const seededCatalog: {
  categories: CatalogCategory[];
  brands: CatalogBrand[];
  modelSeries: CatalogModelSeries[];
  models: CatalogModel[];
  issues: RepairIssue[];
} = {
  categories: catalogSeed.categories,
  brands: publicBrands,
  modelSeries: buildModelSeries(publicModels),
  models: publicModels,
  issues: publicIssues,
};

export function getBrandsForCategory(categorySlug: string) {
  return seededCatalog.brands.filter(
    (brand) => brand.categorySlug === categorySlug,
  );
}

export function getModelsForBrand(categorySlug: string, brandSlug: string) {
  return seededCatalog.models.filter(
    (model) =>
      model.categorySlug === categorySlug && model.brandSlug === brandSlug,
  );
}

export function getModelSeriesForBrand(categorySlug: string, brandSlug: string) {
  return seededCatalog.modelSeries
    .filter(
      (series) =>
        series.categorySlug === categorySlug && series.brandSlug === brandSlug,
    )
    .sort((left, right) => left.order - right.order);
}

export function getModelsForSeries(
  categorySlug: string,
  brandSlug: string,
  seriesSlug: string,
) {
  return getModelsForBrand(categorySlug, brandSlug).filter(
    (model) => model.seriesSlug === seriesSlug,
  );
}

export function getIssuesForCategory(categorySlug: string) {
  return seededCatalog.issues.filter((issue) =>
    issue.categorySlugs.includes(categorySlug),
  );
}

export function findRepairPath(input: {
  categorySlug: string;
  brandSlug: string;
  modelSlug: string;
  issueSlug: string;
}): RepairPath | null {
  const category = seededCatalog.categories.find(
    (item) => item.slug === input.categorySlug,
  );
  const brand = seededCatalog.brands.find(
    (item) =>
      item.slug === input.brandSlug &&
      item.categorySlug === input.categorySlug,
  );
  const model = seededCatalog.models.find(
    (item) =>
      item.slug === input.modelSlug &&
      item.brandSlug === input.brandSlug &&
      item.categorySlug === input.categorySlug,
  );
  const issue = seededCatalog.issues.find(
    (item) =>
      item.slug === input.issueSlug &&
      item.categorySlugs.includes(input.categorySlug),
  );

  if (!category || !brand || !model || !issue) {
    return null;
  }

  return { category, brand, model, issue };
}

export function getDeviceLabel(input: {
  categorySlug: string;
  brandSlug: string;
  modelSlug: string;
}) {
  const model = seededCatalog.models.find(
    (item) =>
      item.categorySlug === input.categorySlug &&
      item.brandSlug === input.brandSlug &&
      item.slug === input.modelSlug,
  );
  const brand = seededCatalog.brands.find(
    (item) =>
      item.categorySlug === input.categorySlug && item.slug === input.brandSlug,
  );

  return [brand?.name, model?.name].filter(Boolean).join(" ") || "Device";
}

export function getIssueLabel(issueSlug: string) {
  return (
    seededCatalog.issues.find((issue) => issue.slug === issueSlug)?.name ??
    "Repair issue"
  );
}

export function getGeneratedSeoPages() {
  return seededCatalog.models.flatMap((model) => {
    const category = seededCatalog.categories.find(
      (item) => item.slug === model.categorySlug,
    );
    const brand = seededCatalog.brands.find(
      (item) =>
        item.slug === model.brandSlug && item.categorySlug === model.categorySlug,
    );
    const issues = getIssuesForCategory(model.categorySlug);

    if (!category || !brand) {
      return [];
    }

    return issues.map((issue) => ({
      slug: `doha/${category.slug}/${brand.slug}/${model.slug}/${issue.slug}`,
      title: `${brand.name} ${model.name} ${issue.name.toLowerCase()} in Doha | Mobitron`,
      description: `Request an assessment for ${brand.name} ${model.name} ${issue.name.toLowerCase()} in Doha. Review the quote before work begins. ${issue.warrantyEligible ? "Ask about warranty eligibility for the proposed repair." : "Liquid damage requires diagnosis; repair suitability is confirmed after inspection."}`,
      city: "Doha",
      category: category.name,
      brand: brand.name,
      model: model.name,
      issue: issue.name,
      repairMode: issue.repairMode,
      warrantyEligible: issue.warrantyEligible,
    }));
  });
}
