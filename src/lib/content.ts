export interface MediaAsset {
  src: string;
  alt: string;
}

export interface CabinCategory {
  id: string;
  badge: string;
  title: string;
  listTitle: string;
  areaSqm: number;
  floors: number;
  guestsSummary: string;
  listSubtitle: string;
  specsLine: string;
  countOnSite: number;
  priceFromRub: number;
  priceLabel: string;
  popupSummary: string;
  description: string;
  bnovoRoomId: string;
  mainImage: string;
  mainImageAlt: string;
  gallery: MediaAsset[];
  mapIds: string[];
}

export interface MetricItem {
  value: string;
  label: string;
}

export interface InfraHomeCard {
  id: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  badgeValue?: string;
  badgeLabel?: string;
  mapIds?: string[];
}

export interface TerritoryElement {
  id: string;
  title: string;
  description: string;
  terms: string;
  icon: string;
  image: string;
  imageAlt: string;
  metrics: MetricItem[];
  mapIds?: string[];
}

export interface RuleFaqItem {
  id: string;
  title: string;
  body: string;
  defaultOpen: boolean;
  icon: string;
}

export interface NearbyLocation {
  id: string;
  title: string;
  badgeTop?: string;
  badgeBottom?: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface SiteContent {
  site: {
    brand: string;
    brandLatin: string;
    phoneDisplay: string;
    phoneHref: string;
    email: string;
    workingHours: string;
    receptionHours: string;
    legalName: string;
    inn: string;
    ogrnip: string;
    copyright: string;
    studioCredit: string;
  };
  geography: {
    address: string;
    lat: number;
    lng: number;
    territoryAreaSotok: number;
    distanceToSeaKm: number;
    distanceToSeaMinutes: number;
    distanceMetricDescriptionHome: string;
    distanceMetricDescriptionTerritory: string;
  };
  bnovo: {
    enabled: boolean;
    uid: string;
    mode: 'iframe_modal' | 'redirect';
    customBaseUrl: string;
    lang: string;
    scrollToRooms: boolean;
    openInNewTab: boolean;
  };
  seo: {
    enableJsonLd: boolean;
    enableLlmsTxt: boolean;
    main: {
      title: string;
      description: string;
      ogTitle: string;
      ogDescription: string;
    };
    territory: {
      title: string;
      description: string;
      ogTitle: string;
      ogDescription: string;
    };
  };
  homePage: {
    heroTitleLine1: string;
    heroTitleLine2: string;
    heroTitleLine3: string;
    heroSubtitle: string;
    heroImage: string;
    heroImageAlt: string;
    cabinsHeadingLine1: string;
    cabinsHeadingLine2: string;
    cabinsDescription: string;
    cabinsCountNumber: string;
    cabinsCountLabelLine1: string;
    cabinsCountLabelLine2: string;
    cabinsCountText: string;
    infraHeadingLine1: string;
    infraHeadingLine2: string;
    infraDescription: string;
    infraClosingTag: string;
    infraClosingText: string;
    infraCards: InfraHomeCard[];
    mapHeadingLine1: string;
    mapHeadingLine2: string;
    mapDescription: string;
    mapCtaLabel: string;
    footerCtaTitle: string;
    footerCtaButton: string;
  };
  territoryPage: {
    heroTitleLine1: string;
    heroTitleLine2: string;
    heroSubtitle: string;
    heroCtaLabel: string;
    heroIllustration: string;
    heroIllustrationAlt: string;
    elementsHeadingLine1: string;
    elementsHeadingLine2: string;
    elementsDescription: string;
    elementsCtaMidLabel: string;
    elementsCtaEndLabel: string;
    elements: TerritoryElement[];
    rulesHeadingLine1: string;
    rulesHeadingLine2: string;
    rulesDescription: string;
    rulesCtaLabel: string;
    rulesBgImage: string;
    rulesBgImageAlt: string;
    rules: RuleFaqItem[];
    nearbyHeadingLine1: string;
    nearbyHeadingLine2: string;
    nearbyDescription: string;
    nearbyClosingTag: string;
    nearbyClosingText: string;
    nearbyCtaLabel: string;
    nearbyLocations: NearbyLocation[];
  };
  cabins: CabinCategory[];
  mapLegend: {
    poolTitle: string;
    poolSubtitle: string;
    banyaTitle: string;
    banyaSubtitle: string;
    parkingTitle: string;
    parkingSubtitle: string;
    staffTitle: string;
    staffSubtitle: string;
  };
}

import rawContent from '../data/site-content.json';
import { prefixAssetPathsDeep } from './base';

export const defaultContent: SiteContent = prefixAssetPathsDeep(rawContent as SiteContent);
