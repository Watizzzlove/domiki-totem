export type IconType =
  | 'forest_clock'
  | 'closed_territory'
  | 'water_safety'
  | 'fire_safety'
  | 'no_smoking'
  | 'pets_and_care'
  | 'banya_steam'
  | 'guests'
  | 'price_ruble'
  | 'pool_included'
  | 'parking_included'
  | 'map_gear'
  | 'map_cabin'
  | 'map_entry'
  | 'bedroom'
  | 'shower'
  | 'kitchen'
  | 'terrace'
  | 'grill'
  | 'air_conditioner'
  | 'washer'
  | 'television'
  | 'dishwasher'
  | 'refrigerator'
  | 'tableware'
  | 'stairs'
  | 'bench'
  | 'forest'
  | 'toilet'
  | 'close'
  | 'chevron_down'
  | 'chevron_up'
  | 'burger'
  | 'arrow_curved'
  | 'arrow_straight'
  | 'star_fill';

export interface MediaAsset {
  src: string;
  alt: string;
}

export interface PageSeo {
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
}

export interface InfraObjectCard {
  id: string;
  title: string;
  description: string;
  image: MediaAsset;
  badgeValue?: string;
  badgeLabel?: string;
  href?: string;
  mapObjectIds?: string[];
}

export interface MetricCardData {
  label: string;
  value: string;
  description: string;
  href?: string;
}

export interface MapPinCoordinate {
  mapObjectId: string;
  label?: string;
  icon?: IconType;
  coords: {
    desktop: { cxPct: number; cyPct: number };
    tablet: { cxPct: number; cyPct: number };
    mobile: { cxPct: number; cyPct: number };
  };
}

export interface CabinAmenity {
  icon: IconType;
  label: string;
}

export interface CabinRoomFeature {
  icon: IconType;
  text: string;
}

export interface CabinRoom {
  id: string;
  title: string;
  photos: MediaAsset[];
  emptyPhotoText?: string;
  features: CabinRoomFeature[];
}

export interface CabinItem {
  id: string;
  slug: string;
  bnovoRoomId: string;
  badgeNumber: string;
  title: string;
  cardTitle: string;
  capacityLabel: string;
  areaSqm: number;
  countOnSite: number;
  specsParts: string[];
  priceFromRub: number;
  cardImage: MediaAsset;
  heroImage: MediaAsset;
  mapObjectIds: string[];
  amenities?: CabinAmenity[];
  amenitiesHeading?: string;
  roomsSectionHeading?: string;
  roomsSectionDescription?: string;
  rooms?: CabinRoom[];
  relatedHeading?: string;
  seo: PageSeo;
}

export interface TerritoryElement {
  id: string;
  title: string;
  description: string;
  termsTitle: string;
  termsIcon: IconType;
  termsBody: string;
  photos: MediaAsset[];
  emptyPhotoText?: string;
  metrics?: Array<{ value: string; label: string }>;
  mapObjectIds?: string[];
}

export interface RuleItem {
  id: string;
  icon: IconType;
  title: string;
  body: string;
  defaultOpen?: boolean;
}

export interface DocumentItem {
  id: string;
  title: string;
  meta: string;
  pagesLabel: string;
  fileUrl: string;
  previewImage: MediaAsset;
}

export interface MapLegendItem {
  id: string;
  type: 'cabin' | 'infra';
  badgeLabel?: string;
  badgeIcon?: IconType;
  title: string;
  subtitle: string;
  popupTitle?: string;
  popupSummary: string;
  popupPrice?: string;
  ctaLabel: string;
  ctaHref: string;
  mapObjectIds: string[];
}

export interface SiteContent {
  site: {
    brand: string;
    brandLatin: string;
    brandLocationTag: string;
    phoneDisplay: string;
    phoneHref: string;
    email: string;
    responseTimeHint: string;
    addressShort: string;
    addressFull: string;
    addressLabel: string;
    workingHoursLabel: string;
    workingHoursFooter: string;
    workingHoursFooterLabel: string;
    orgDataLabel: string;
    adminHours: string;
    checkInOutHours: string;
    receptionShort: string;
    messengers: {
      telegramUrl: string;
      whatsappUrl: string;
    };
    legal: {
      owner: string;
      inn: string;
      ogrnip?: string;
      copyright: string;
      studioCredit: string;
      studioUrl?: string;
      privacyPolicyLabel: string;
      privacyPolicyUrl: string;
    };
    navigation: Array<{
      id: 'cabins' | 'territory' | 'information';
      label: string;
      href: string;
    }>;
    footerLinks: Array<{
      label: string;
      href: string;
    }>;
    footerCta: {
      title: string;
      buttonLabel: string;
    };
    yandex: {
      oid: string;
      mapsPlaceUrl: string;
      mapEmbedUrl: string;
      mapPlaceholderText: string;
      reviewsEmbedUrl: string;
      reviewsPlaceholderText: string;
      lat: number;
      lng: number;
    };
    decorImages: {
      pineBranchCabins: MediaAsset;
      pineBranchFooter: MediaAsset;
    };
    seoDefaults: {
      enableJsonLd: boolean;
      enableLlmsTxt: boolean;
    };
  };

  booking: {
    bnovo: {
      enabled: boolean;
      uid: string;
      bookingBaseUrl: string;
      lang: 'ru' | 'en';
      openInNewTab: boolean;
    };
    limits: {
      minAdults: number;
      maxAdults: number;
      defaultAdults: number;
      maxChildren: number;
      maxTotalGuests: number;
      maxChildAge: number;
    };
    labels: {
      datesLabel: string;
      datesPlaceholder: string;
      guestsLabel: string;
      submitButton: string;
      cabinBookButton: string;
      detailsButton: string;
    };
  };

  cultureAndRules: {
    headingLines: [string, string];
    description: string;
    ctaLabel: string;
    backgroundImage: MediaAsset;
    backgroundImageMobile?: MediaAsset;
    rules: RuleItem[];
  };

  homePage: {
    hero: {
      titleLines: [string, string, string];
      descriptionLines: [string, string, string];
      backgroundImage: MediaAsset;
    };
    cabinsSection: {
      headingLines: [string, string];
      description: string;
      counterNumber: string;
      counterLabelLines: [string, string];
      counterText: string;
    };
    infrastructureSection: {
      headingLines: [string, string];
      description: string;
      cards: InfraObjectCard[];
      metricCard: MetricCardData;
      closingTag: string;
      closingText: string;
    };
    seo: PageSeo;
  };

  cabins: CabinItem[];

  territoryPage: {
    hero: {
      titleLines: [string, string];
      description: string;
      ctaLabel: string;
      illustration: MediaAsset;
    };
    elementsSection: {
      headingLines: [string, string];
      description: string;
      ctaMidLabel: string;
      ctaEndLabel: string;
      elements: TerritoryElement[];
    };
    nearbySection: {
      headingLines: [string, string];
      description: string;
      cards: InfraObjectCard[];
      metricCard: MetricCardData;
      closingTag: string;
      closingText: string;
      ctaLabel: string;
    };
    seo: PageSeo;
  };

  informationPage: {
    contactsHeading: string;
    documentsHeading: string;
    reviewsHeading: string;
    contactsCtaLabel: string;
    documents: DocumentItem[];
    seo: PageSeo;
  };

  territoryMap: {
    headingLines: [string, string];
    description: string;
    ctaLabel: string;
    entryBadgeLabel: string;
    selectedBadgeLabel: string;
    legendItems: MapLegendItem[];
    pins: MapPinCoordinate[];
  };
}

import rawContent from '../data/site-content.json';
import { prefixAssetPathsDeep } from './base';

export function money(value: number): string {
  return value.toLocaleString('ru-RU').replaceAll('\u00a0', ' ') + ' ₽';
}

export function priceLabel(cabin: CabinItem): string {
  return 'ОТ ' + money(cabin.priceFromRub) + ' / НОЧЬ';
}

function prepareContent(input: SiteContent): SiteContent {
  const data = prefixAssetPathsDeep(input);
  const demo = import.meta.env.TOTEM_DEMO_BOOKING;
  if (demo) {
    data.booking.bnovo = demo.bnovo;
    data.booking.limits = demo.limits;
    for (const cabin of data.cabins) cabin.bnovoRoomId = demo.rooms[cabin.id];
  }
  const minimum = money(Math.min(...data.cabins.map(c => c.priceFromRub)));
  data.homePage.seo.description = data.homePage.seo.description.replaceAll('[minPrice]', minimum);
  data.homePage.hero.descriptionLines[1] = data.homePage.hero.descriptionLines[1].replaceAll('[minPrice]', minimum);
  for (const cabin of data.cabins) {
    const price = money(cabin.priceFromRub);
    cabin.seo.description = cabin.seo.description.replaceAll('[price]', price);
    cabin.seo.ogDescription = cabin.seo.ogDescription?.replaceAll('[price]', price);
    const legend = data.territoryMap.legendItems.find(item => item.id === cabin.id);
    if (!legend) throw new Error('Missing map legend for ' + cabin.id);
    legend.subtitle = legend.subtitle.replaceAll('[price]', price);
    legend.popupPrice = priceLabel(cabin);
  }
  return data;
}

export const defaultContent = prepareContent(rawContent as SiteContent);

export function getRelatedCabins(currentCabinId: string): CabinItem[] {
  return defaultContent.cabins.filter((c) => c.id !== currentCabinId);
}
