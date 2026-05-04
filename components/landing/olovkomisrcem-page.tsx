"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, Check, Mail } from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

import { Reveal } from "@/components/ui/reveal";
import { getOlovkomISrcemContent } from "@/data/olovkomisrcem-content";
import {
  getOlovkomPdfProductById,
  olovkomPdfProducts,
  type OlovkomPdfCategory,
} from "@/lib/olovkomisrcem-pdf-products";
import { siteConfig } from "@/lib/site-config";
import type { Language } from "@/lib/types";

const logoUrl = "/olovkomisrcem-logo.jpg";
const workbookPreviewMap = {
  srpski: encodeURI("/srpski .jpeg"),
  matematika: "/matematika.jpeg",
  svet: encodeURI("/svet oko nas .jpeg"),
} as const;
const workbookInsidePreviewMap = {
  srpski: [
    workbookPreviewMap.srpski,
    "/srp11.jpeg",
    "/srp22.jpeg",
    "/srp33.jpeg",
  ],
  matematika: [workbookPreviewMap.matematika, "/mat11.jpeg", "/mat22.jpeg", "/mat33.jpeg"],
  svet: [
    workbookPreviewMap.svet,
    "/sv11.jpeg",
    "/sv22.jpeg",
    "/sv33.jpeg",
  ],
} as const;
const InstagramIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className={className} aria-hidden="true">
    <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
  </svg>
);
const olovkomWorkflowStorageKeys = [
  "olovkomisrcem:workflow",
  "olovkomisrcem:step",
  "olovkomisrcem:selection",
] as const;

function isInstagramInAppBrowser(userAgent: string) {
  const normalizedUserAgent = userAgent.toLowerCase();

  return (
    normalizedUserAgent.includes("instagram") ||
    normalizedUserAgent.includes("fban") ||
    normalizedUserAgent.includes("fbav")
  );
}

function clearOlovkomWorkflowStorage() {
  if (typeof window === "undefined") {
    return;
  }

  olovkomWorkflowStorageKeys.forEach((storageKey) => {
    window.localStorage.removeItem(storageKey);
    window.sessionStorage.removeItem(storageKey);
  });
}

const pdfCategoryMeta: Record<
  OlovkomPdfCategory,
  { label: string; accent: string; tone: string; watercolor: string }
> = {
  srpski: {
    label: "Srpski",
    accent: "#73b978",
    tone: "rgba(235,249,236,0.95)",
    watercolor:
      "radial-gradient(circle at 18% 18%, rgba(115,185,120,0.22), transparent 44%), radial-gradient(circle at 76% 72%, rgba(103,171,232,0.12), transparent 46%)",
  },
  matematika: {
    label: "Matematika",
    accent: "#e2b85c",
    tone: "rgba(255,246,218,0.95)",
    watercolor:
      "radial-gradient(circle at 18% 18%, rgba(226,184,92,0.2), transparent 44%), radial-gradient(circle at 78% 72%, rgba(233,116,142,0.1), transparent 46%)",
  },
};
const selectedPdfAccent = "#2f9e62";
const selectedPdfTone = "rgba(232, 248, 238, 0.98)";

const uiCopy = {
  sr: {
    packagesTitle: "Izaberi paket za poručivanje",
    packagesHint: "Prvo izaberi ponudu, zatim odaberi knjigu ili kombinaciju i ostavi podatke za porudžbinu.",
    pdfTitle: "Poruči samo dopunske PDF materijale",
    pdfHint: "Možete poručiti dopunske PDF materijale za štampu i vežbu.",
    pdfOrderHint: "",
    pdfEmailLabel: "Email adresa",
    pdfEmailPlaceholder: "ime@email.com",
    pdfSubmit: "Pošalji zahtev",
    pdfSubmitting: "Slanje...",
    pdfSuccessTitle: "Instrukcije za uplatu su poslate",
    pdfSuccessText:
      "Na vaš email su poslate instrukcije za uplatu sa QR kodom. Nakon potvrde uplate šaljemo odgovarajući PDF materijal.",
    pdfError: "Unesite ispravnu email adresu.",
    pdfFormRequired: "Popuni ime i prezime, adresu, email i broj telefona.",
    pdfRequired: "Izaberi bar jedan PDF materijal.",
    pdfOrderButton: "Naruči PDF",
    selected: "Odabrano",
    order: "Poruči",
    choose: "Izaberi",
    groupLabel: "Ponuda",
    pdfBadge: "Dopunski PDF",
    included: "Šta dobijate",
    optionLabel: "Izaberi knjigu ili kombinaciju",
    singleEyebrow: "Mini ponuda",
    doubleEyebrow: "Set od dve sveske",
    fullEyebrow: "Kompletna ponuda",
    quickFactOne: "1 sveska - 2.499 RSD",
    quickFactTwo: "2 sveske - 4.499 RSD",
    quickFactThree: "3 sveske - 6.499 RSD",
    subjectBadge: "Sadržaj",
    orderStepTitle: "Poručivanje",
    orderStepHint: "Izaberi opciju i ostavi osnovne podatke. Upit stiže odmah na email.",
    fullName: "Ime i prezime",
    address: "Adresa",
    email: "Email adresa",
    phone: "Broj telefona",
    fullNamePlaceholder: "Unesite ime i prezime",
    addressPlaceholder: "Ulica i broj, grad",
    emailPlaceholder: "ime@email.com",
    phonePlaceholder: "06x xxx xxxx",
    submit: "Pošalji porudžbinu",
    submitting: "Slanje...",
    successTitle: "Upit je uspešno poslat",
    successText:
      "Na vaš email su poslate instrukcije za uplatu sa QR kodom. Nakon potvrde uplate stiže novi email da je paket potvrđen i spreman za slanje.",
    close: "Zatvori",
    continue: "Nastavi",
    changeOffer: "Promeni ponudu",
    changeSelection: "Promeni izbor",
    selectedOffer: "Izabrana ponuda",
    confirmationTitle: "Potvrda porudžbine",
    confirmationText: "",
    successReset: "Nova porudžbina",
    packageRequired: "Izaberi knjigu ili kombinaciju.",
    formRequired: "Popuni ime i prezime, adresu, email i broj telefona.",
  },
  en: {
    packagesTitle: "Choose a package",
    packagesHint: "Choose an offer first, then pick the workbook or combination and leave your order details.",
    pdfTitle: "Bonus PDF materials",
    pdfHint: "You can also order extra PDF practice and print materials.",
    pdfOrderHint: "",
    pdfEmailLabel: "Email address",
    pdfEmailPlaceholder: "name@email.com",
    pdfSubmit: "Send request",
    pdfSubmitting: "Sending...",
    pdfSuccessTitle: "Payment instructions have been sent",
    pdfSuccessText:
      "Payment instructions with a QR code have been sent to your email. After payment confirmation we will send the matching PDF material.",
    pdfError: "Enter a valid email address.",
    pdfFormRequired: "Fill in full name, address, email, and phone number.",
    pdfRequired: "Choose at least one PDF material.",
    pdfOrderButton: "Order PDF",
    selected: "Selected",
    order: "Order",
    choose: "Choose",
    groupLabel: "Offer",
    pdfBadge: "PDF bonus",
    included: "Included",
    optionLabel: "Choose option",
    singleEyebrow: "Single offer",
    doubleEyebrow: "Most wanted",
    fullEyebrow: "Complete collection",
    quickFactOne: "1 workbook - 2,400 RSD",
    quickFactTwo: "2 workbooks - 4,500 RSD",
    quickFactThree: "3 workbooks - 6,000 RSD",
    subjectBadge: "Contents",
    orderStepTitle: "Order",
    orderStepHint: "Choose an option and leave your basic details. The inquiry arrives by email right away.",
    fullName: "Full name",
    address: "Address",
    email: "Email",
    phone: "Phone number",
    fullNamePlaceholder: "Enter full name",
    addressPlaceholder: "Street, number, city",
    emailPlaceholder: "name@email.com",
    phonePlaceholder: "+381 6x xxx xxxx",
    submit: "Send order",
    submitting: "Sending...",
    successTitle: "Inquiry sent successfully",
    successText:
      "Payment instructions with a QR code have been sent to your email. After payment confirmation you will receive a follow-up email that your package is on the way.",
    close: "Close",
    continue: "Continue",
    changeOffer: "Change offer",
    changeSelection: "Change selection",
    selectedOffer: "Selected offer",
    confirmationTitle: "Order confirmation",
    confirmationText: "",
    successReset: "New order",
    packageRequired: "Choose a workbook or combination.",
    formRequired: "Fill in full name, address, email, and phone number.",
  },
} satisfies Record<Language, Record<string, string>>;

type WorkbookInquiryForm = {
  parentName: string;
  address: string;
  email: string;
  phone: string;
};

type PdfOrderForm = {
  parentName: string;
  address: string;
  email: string;
  phone: string;
};

type PackageChoice = {
  id: "single" | "double" | "full";
  label: string;
  price: string;
  selectionCount: 1 | 2 | 3;
  eyebrow: string;
  accent: string;
  tone: string;
  recommended?: boolean;
};

export function OlovkomISrcemPage({
  language,
  className = "",
}: {
  language: Language;
  className?: string;
}) {
  const content = getOlovkomISrcemContent(language);
  const copy = uiCopy[language];
  const groups = content.packages.groups;
  const singleGroup = groups.find((group) => group.id === "single") ?? groups[0];
  const doubleGroup = groups.find((group) => group.id === "double") ?? groups[1] ?? groups[0];
  const fullGroup = groups.find((group) => group.id === "full") ?? groups[2] ?? groups[0];
  const workbookOptions = useMemo(
    () => [
      {
        id: "srpski",
        label: singleGroup.packages[0]?.shortTitle ?? "Srpski jezik",
      },
      {
        id: "matematika",
        label: singleGroup.packages[1]?.shortTitle ?? "Matematika",
      },
      {
        id: "svet",
        label: singleGroup.packages[2]?.shortTitle ?? "Svet oko nas",
      },
    ],
    [singleGroup.packages],
  );
  const packageChoices = useMemo<PackageChoice[]>(
    () => [
      {
        id: "single",
        label: language === "sr" ? "Mini ponuda" : "Mini offer",
        price: singleGroup.packages[0]?.price ?? "2.499 RSD",
        selectionCount: 1,
        eyebrow: copy.singleEyebrow,
        accent: "#e88db1",
        tone: "rgba(250,227,236,0.92)",
      },
      {
        id: "double",
        label: language === "sr" ? "Set od dve sveske" : "Set of two workbooks",
        price: doubleGroup.packages[0]?.price ?? "4.499 RSD",
        selectionCount: 2,
        eyebrow: copy.doubleEyebrow,
        accent: "#84b3e7",
        tone: "rgba(230,240,255,0.94)",
      },
      {
        id: "full",
        label: language === "sr" ? "Kompletna ponuda" : "Complete offer",
        price: fullGroup.packages[0]?.price ?? "6.499 RSD",
        selectionCount: 3,
        eyebrow: copy.fullEyebrow,
        accent: "#e7bc61",
        tone: "rgba(255,244,213,0.95)",
        recommended: true,
      },
    ],
    [
      copy.doubleEyebrow,
      copy.fullEyebrow,
      copy.singleEyebrow,
      doubleGroup.packages,
      fullGroup.packages,
      language,
      singleGroup.packages,
    ],
  );
  const allWorkbookIds = workbookOptions.map((item) => item.id);
  const pdfCards = useMemo(
    () =>
      olovkomPdfProducts.map((product) => ({
        ...product,
        accent: pdfCategoryMeta[product.category].accent,
        tone: pdfCategoryMeta[product.category].tone,
        categoryLabel: pdfCategoryMeta[product.category].label,
        watercolor: pdfCategoryMeta[product.category].watercolor,
      })),
    [],
  );
  const getPdfDisplayTitle = (title: string) => {
    const matchedProduct = pdfCards.find((product) => product.title === title);

    if (matchedProduct) {
      return matchedProduct.shortTitle;
    }

    return title
      .replace(/^Dopunski PDF uz\s*/i, "")
      .replace(/^Dopunski PDF\s*/i, "")
      .replace(/^PDF uz\s*/i, "");
  };
  const renderPdfCurriculumArea = (
    areaLabel: string | undefined,
    accent: string,
    compact = false,
  ) => {
    if (!areaLabel) {
      return null;
    }

    return (
      <span
        className={`inline-flex items-center rounded-full border font-semibold tracking-[0.12em] uppercase ${
          compact ? "px-2 py-0.5 text-[8px]" : "px-2.5 py-1 text-[9px]"
        }`}
        style={{
          backgroundColor: `${accent}12`,
          borderColor: `${accent}24`,
          color: accent,
        }}
      >
        {areaLabel}
      </span>
    );
  };
  const [selectedPackageId, setSelectedPackageId] = useState<PackageChoice["id"] | null>(null);
  const [selectedBooks, setSelectedBooks] = useState<string[]>([]);
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [formValues, setFormValues] = useState<WorkbookInquiryForm>({
    parentName: "",
    address: "",
    email: "",
    phone: "",
  });
  const [submitError, setSubmitError] = useState("");
  const [bookError, setBookError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [selectedPdfIds, setSelectedPdfIds] = useState<string[]>([]);
  const [selectedBundleAddonIds, setSelectedBundleAddonIds] = useState<string[]>([]);
  const [pdfFilter, setPdfFilter] = useState<"all" | OlovkomPdfCategory>("all");
  const [bundlePdfFilter, setBundlePdfFilter] = useState<"all" | OlovkomPdfCategory>("all");
  const [desktopPreviewPdfFilter, setDesktopPreviewPdfFilter] = useState<
    "all" | OlovkomPdfCategory
  >("all");
  const [pdfForm, setPdfForm] = useState<PdfOrderForm>({
    parentName: "",
    address: "",
    email: "",
    phone: "",
  });
  const [pdfError, setPdfError] = useState("");
  const [isPdfSubmitting, setIsPdfSubmitting] = useState(false);
  const [isPdfSuccess, setIsPdfSuccess] = useState(false);
  const [activePdfCardId, setActivePdfCardId] = useState<string>(pdfCards[0]?.id ?? "");
  const [isPdfMobileCoverflow, setIsPdfMobileCoverflow] = useState(false);
  const [isDesktopViewport, setIsDesktopViewport] = useState(false);
  const [activeWorkbookPreviewId, setActiveWorkbookPreviewId] = useState<
    keyof typeof workbookInsidePreviewMap
  >("srpski");
  const [isWorkbookPreviewMobileCoverflow, setIsWorkbookPreviewMobileCoverflow] = useState(false);
  const [previewFrameIndexes, setPreviewFrameIndexes] = useState({
    srpski: 0,
    matematika: 0,
    svet: 0,
  });
  const pdfCarouselRef = useRef<HTMLDivElement | null>(null);
  const desktopPdfPreviewRef = useRef<HTMLDivElement | null>(null);
  const pdfCardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const workbookPreviewCarouselRef = useRef<HTMLDivElement | null>(null);
  const workbookPreviewCardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const checkoutDetailsRef = useRef<HTMLDivElement | null>(null);

  const workbookPreviewCards = useMemo(
    () => [
      {
        id: "srpski" as const,
        title: "Srpski jezik",
        accent: "#73b978",
        tone: "rgba(235,249,236,0.94)",
      },
      {
        id: "matematika" as const,
        title: "Matematika",
        accent: "#e2b85c",
        tone: "rgba(255,246,218,0.94)",
      },
      {
        id: "svet" as const,
        title: "Svet oko nas",
        accent: "#67abe8",
        tone: "rgba(235,245,255,0.94)",
      },
    ],
    [],
  );
  const navItems = useMemo(
    () =>
      language === "sr"
        ? [
            { href: "#o-programu", label: "O programu" },
            { href: "#sveske", label: "Sveske" },
            { href: isDesktopViewport ? "#pdf-dodaci-desktop" : "#pdf-dodaci", label: "Dopunski PDF" },
            { href: "#kontakt", label: "Kontakt" },
          ]
        : [
            { href: "#o-programu", label: "About program" },
            { href: "#sveske", label: "Workbooks" },
            { href: isDesktopViewport ? "#pdf-dodaci-desktop" : "#pdf-dodaci", label: "PDF extras" },
            { href: "#kontakt", label: "Contact" },
          ],
    [isDesktopViewport, language],
  );
  const orderSectionHref = "#porucivanje";
  const packageDesktopSummaries = useMemo(
    () =>
      language === "sr"
        ? {
            single:
              "Idealno ako želiš da kreneš od jedne oblasti i vidiš šta detetu trenutno najviše prija.",
            double:
              "Najbolji balans za roditelje koji žele konkretniju pripremu, ali i dalje jednostavan izbor.",
            full:
              "Najpotpuniji paket za porodice koje žele celovit program bez razmišljanja oko kombinovanja.",
          }
        : {
            single:
              "Ideal if you want to begin with one area and see what your child responds to best right now.",
            double:
              "The clearest balance for parents who want a fuller preparation path with an easy decision.",
            full:
              "The most complete package for families who want the full program without extra combining.",
          },
    [language],
  );
  const instagramUrl = siteConfig.instagramUrl || content.brand.instagramUrl;

  const selectedPackage = packageChoices.find((item) => item.id === selectedPackageId) ?? null;
  const allSelectedPdfIds = useMemo(
    () => Array.from(new Set([...selectedBundleAddonIds, ...selectedPdfIds])),
    [selectedBundleAddonIds, selectedPdfIds],
  );
  const selectedPdfProducts = allSelectedPdfIds.reduce<
    NonNullable<ReturnType<typeof getOlovkomPdfProductById>>[]
  >((accumulator, productId) => {
    const product = getOlovkomPdfProductById(productId);

    if (product) {
      accumulator.push(product);
    }

    return accumulator;
  }, []);
  const hasPdfSelection = selectedPdfProducts.length > 0;
  const selectedBookLabels = workbookOptions
    .filter((item) => selectedBooks.includes(item.id))
    .map((item) => item.label);
  const summaryChoice =
    selectedBookLabels.length > 0 ? selectedBookLabels.join(" + ") : "-";
  const pdfSummaryPrice = hasPdfSelection
    ? `${selectedPdfProducts
        .reduce((total, product) => total + product.priceRsd, 0)
        .toLocaleString("sr-RS")} RSD`
    : "-";
  const basePackagePriceRsd = selectedPackage
    ? Number(selectedPackage.price.replace(/[^\d]/g, ""))
    : 0;
  const pdfExtrasPriceRsd = selectedPdfProducts.reduce(
    (total, product) => total + product.priceRsd,
    0,
  );
  const workbookTotalPriceRsd = basePackagePriceRsd + pdfExtrasPriceRsd;
  const workbookTotalPriceLabel = workbookTotalPriceRsd
    ? `${workbookTotalPriceRsd.toLocaleString("sr-RS")} RSD`
    : "-";
  const workbookAddonSummary =
    hasPdfSelection
      ? selectedPdfProducts.map((product) => product.shortTitle).join(" + ")
      : "-";
  const selectedCountText = selectedPackage
    ? `${selectedBooks.length}/${selectedPackage.selectionCount}`
    : "0/0";
  const activePdfAccent = allSelectedPdfIds.length
    ? pdfCards.find((card) => card.id === allSelectedPdfIds[0])?.accent
    : undefined;
  const activeAccent = selectedPackage?.accent ?? (activePdfAccent ?? "#df7e9f");
  const availableAddonCategories = useMemo(() => {
    const categories = new Set<OlovkomPdfCategory>();

    if (selectedPackage?.selectionCount === 3 || selectedBooks.includes("srpski")) {
      categories.add("srpski");
    }

    if (selectedPackage?.selectionCount === 3 || selectedBooks.includes("matematika")) {
      categories.add("matematika");
    }

    return Array.from(categories);
  }, [selectedBooks, selectedPackage?.selectionCount]);
  const filteredPdfCards = useMemo(
    () => pdfCards.filter((card) => pdfFilter === "all" || card.category === pdfFilter),
    [pdfCards, pdfFilter],
  );
  const availableBundleAddons = useMemo(
    () =>
      pdfCards.filter((card) => {
        if (!availableAddonCategories.includes(card.category)) {
          return false;
        }

        if (bundlePdfFilter === "all") {
          return true;
        }

        return card.category === bundlePdfFilter;
      }),
    [availableAddonCategories, bundlePdfFilter, pdfCards],
  );
  const desktopStandalonePdfCards = useMemo(
    () =>
      pdfCards.filter(
        (card) => desktopPreviewPdfFilter === "all" || card.category === desktopPreviewPdfFilter,
      ),
    [desktopPreviewPdfFilter, pdfCards],
  );
  const selectedBundleAddons = useMemo(
    () => availableBundleAddons.filter((addon) => allSelectedPdfIds.includes(addon.id)),
    [allSelectedPdfIds, availableBundleAddons],
  );

  useEffect(() => {
    if (!filteredPdfCards.length) {
      setActivePdfCardId("");
      return;
    }

    setActivePdfCardId((current) =>
      current && filteredPdfCards.some((card) => card.id === current)
        ? current
        : filteredPdfCards[0].id,
    );
  }, [filteredPdfCards]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 639px)");
    const updateMatch = () => setIsPdfMobileCoverflow(mediaQuery.matches);

    updateMatch();
    mediaQuery.addEventListener("change", updateMatch);

    return () => mediaQuery.removeEventListener("change", updateMatch);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    const updateMatch = () => setIsDesktopViewport(mediaQuery.matches);

    updateMatch();
    mediaQuery.addEventListener("change", updateMatch);

    return () => mediaQuery.removeEventListener("change", updateMatch);
  }, []);

  useEffect(() => {
    setActiveWorkbookPreviewId((current) =>
      workbookPreviewCards.some((card) => card.id === current)
        ? current
        : workbookPreviewCards[0]?.id ?? "srpski",
    );
  }, [workbookPreviewCards]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 639px)");
    const updateMatch = () => setIsWorkbookPreviewMobileCoverflow(mediaQuery.matches);

    updateMatch();
    mediaQuery.addEventListener("change", updateMatch);

    return () => mediaQuery.removeEventListener("change", updateMatch);
  }, []);

  useEffect(() => {
    if (!availableAddonCategories.length) {
      setSelectedBundleAddonIds([]);
      setBundlePdfFilter("all");
      return;
    }

    setSelectedBundleAddonIds((current) =>
      current.filter((productId) => {
        const product = getOlovkomPdfProductById(productId);
        return product ? availableAddonCategories.includes(product.category) : false;
      }),
    );

    if (
      bundlePdfFilter !== "all" &&
      !availableAddonCategories.includes(bundlePdfFilter)
    ) {
      setBundlePdfFilter("all");
    }
  }, [availableAddonCategories, bundlePdfFilter]);

  const syncActivePdfCard = () => {
    if (!isPdfMobileCoverflow) {
      return;
    }

    const container = pdfCarouselRef.current;

    if (!container || !filteredPdfCards.length) {
      return;
    }

    const containerCenter = container.scrollLeft + container.clientWidth / 2;
    let nextActiveId = filteredPdfCards[0].id;
    let smallestDistance = Number.POSITIVE_INFINITY;

    pdfCardRefs.current.forEach((cardNode, index) => {
      if (!cardNode) {
        return;
      }

      const cardCenter = cardNode.offsetLeft + cardNode.offsetWidth / 2;
      const distance = Math.abs(cardCenter - containerCenter);

      if (distance < smallestDistance) {
        smallestDistance = distance;
        nextActiveId = filteredPdfCards[index]?.id ?? nextActiveId;
      }
    });

    setActivePdfCardId(nextActiveId);
  };

  const focusPdfCard = (productId: string) => {
    if (!isPdfMobileCoverflow) {
      setActivePdfCardId(productId);
      return;
    }

    const index = filteredPdfCards.findIndex((card) => card.id === productId);
    const cardNode = pdfCardRefs.current[index];

    setActivePdfCardId(productId);
    cardNode?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  };

  const handlePdfFilterToggle = (filterValue: OlovkomPdfCategory) => {
    setPdfFilter((current) => (current === filterValue ? "all" : filterValue));
  };

  const handleBundleFilterToggle = (filterValue: OlovkomPdfCategory) => {
    setBundlePdfFilter((current) => (current === filterValue ? "all" : filterValue));
  };

  const handleDesktopPreviewFilterToggle = (filterValue: OlovkomPdfCategory) => {
    setDesktopPreviewPdfFilter((current) => (current === filterValue ? "all" : filterValue));
  };

  const scrollDesktopPdfPreview = (direction: "left" | "right") => {
    const container = desktopPdfPreviewRef.current;

    if (!container) {
      return;
    }

    container.scrollBy({
      left: direction === "left" ? -360 : 360,
      behavior: "smooth",
    });
  };

  const getPdfCardTransform = (productId: string) => {
    if (!isPdfMobileCoverflow) {
      return {
        transform: "none",
        opacity: 1,
        zIndex: 1,
      };
    }

    const activeIndex = filteredPdfCards.findIndex((card) => card.id === activePdfCardId);
    const currentIndex = filteredPdfCards.findIndex((card) => card.id === productId);
    const offset = currentIndex - activeIndex;

    if (offset === 0) {
      return {
        transform: "perspective(1200px) rotateY(0deg) scale(1.02) translateY(-2px)",
        opacity: 1,
        zIndex: 3,
        filter: "blur(0px)",
      };
    }

    if (offset === -1) {
      return {
        transform: "perspective(1200px) rotateY(15deg) scale(0.9) translateY(6px)",
        opacity: 0.72,
        zIndex: 2,
        filter: "blur(0.2px)",
      };
    }

    if (offset === 1) {
      return {
        transform: "perspective(1200px) rotateY(-15deg) scale(0.9) translateY(6px)",
        opacity: 0.72,
        zIndex: 2,
        filter: "blur(0.2px)",
      };
    }

    return {
      transform:
        offset < 0
          ? "perspective(1200px) rotateY(18deg) scale(0.82) translateY(10px)"
          : "perspective(1200px) rotateY(-18deg) scale(0.82) translateY(10px)",
      opacity: 0.48,
      zIndex: 1,
      filter: "blur(0.45px)",
    };
  };

  const getPdfCardParallax = (productId: string) => {
    const activeIndex = filteredPdfCards.findIndex((card) => card.id === activePdfCardId);
    const currentIndex = filteredPdfCards.findIndex((card) => card.id === productId);
    const offset = currentIndex - activeIndex;

    if (!isPdfMobileCoverflow) {
      return {
        badgeTransform: "translate3d(0,0,0)",
        priceTransform: "translate3d(0,0,0)",
        titleTransform: "translate3d(0,0,0)",
        highlightOpacity: 0.12,
      };
    }

    if (offset === 0) {
      return {
        badgeTransform: "translate3d(0,-1px,0)",
        priceTransform: "translate3d(0,-2px,0)",
        titleTransform: "translate3d(0,-1px,0)",
        highlightOpacity: 0.3,
      };
    }

    if (offset < 0) {
      return {
        badgeTransform: "translate3d(8px,0,0)",
        priceTransform: "translate3d(10px,1px,0)",
        titleTransform: "translate3d(6px,0,0)",
        highlightOpacity: 0.08,
      };
    }

    return {
      badgeTransform: "translate3d(-8px,0,0)",
      priceTransform: "translate3d(-10px,1px,0)",
      titleTransform: "translate3d(-6px,0,0)",
      highlightOpacity: 0.08,
    };
  };

  const normalizeBooksForPackage = (
    packageId: PackageChoice["id"],
    currentBooks: string[],
  ) => {
    if (packageId === "full") {
      return allWorkbookIds;
    }

    if (packageId === "double") {
      return currentBooks.filter((id) => allWorkbookIds.includes(id)).slice(0, 2);
    }

    return currentBooks.filter((id) => allWorkbookIds.includes(id)).slice(0, 1);
  };

  const handlePackageSelect = (packageId: PackageChoice["id"]) => {
    setSelectedPackageId(packageId);
    setSelectedBooks((current) => normalizeBooksForPackage(packageId, current));
    setCurrentStep(2);
    setBookError("");
    setSubmitError("");
    setIsSuccess(false);
  };

  const handleBookToggle = (bookId: string) => {
    if (!selectedPackage) {
      return;
    }

    if (selectedPackage.id === "full") {
      setSelectedBooks(allWorkbookIds);
      setBookError("");
      return;
    }

    setIsSuccess(false);
    setSubmitError("");

    if (selectedPackage.id === "single") {
      setSelectedBooks([bookId]);
      setBookError("");
      return;
    }

    setSelectedBooks((current) => {
      if (current.includes(bookId)) {
        setBookError("");
        return current.filter((item) => item !== bookId);
      }

      if (current.length >= 2) {
        setBookError(
          language === "sr"
            ? "Za ovaj paket možete izabrati tačno 2 knjige."
            : "You can select exactly 2 workbooks for this package.",
        );
        return current;
      }

      setBookError("");
      return [...current, bookId];
    });
  };

  const handleBundleAddonToggle = (productId: string) => {
    if (allSelectedPdfIds.includes(productId)) {
      setSelectedBundleAddonIds((current) => current.filter((item) => item !== productId));
      setSelectedPdfIds((current) => current.filter((item) => item !== productId));
      setPdfError("");
      setIsPdfSuccess(false);
      return;
    }

    setSelectedBundleAddonIds((current) =>
      current.includes(productId) ? current : [...current, productId],
    );
    setPdfError("");
    setIsPdfSuccess(false);
  };

  const handleBundleAddonRemove = (productId: string) => {
    setSelectedBundleAddonIds((current) => current.filter((item) => item !== productId));
    setSelectedPdfIds((current) => current.filter((item) => item !== productId));
    setPdfError("");
    setIsPdfSuccess(false);
  };

  const handleDesktopWorkbookToggle = (bookId: string) => {
    setSelectedBooks((current) => {
      const nextSelection = current.includes(bookId)
        ? current.filter((item) => item !== bookId)
        : [...current, bookId];
      const orderedSelection = allWorkbookIds.filter((id) => nextSelection.includes(id));
      const nextCount = orderedSelection.length;

      setSelectedPackageId(
        nextCount === 0 ? null : nextCount === 1 ? "single" : nextCount === 2 ? "double" : "full",
      );
      setBookError("");
      setSubmitError("");
      setIsSuccess(false);

      return orderedSelection;
    });
  };

  const handlePdfRemoveFromCart = (productId: string) => {
    setSelectedBundleAddonIds((current) => current.filter((item) => item !== productId));
    setSelectedPdfIds((current) => current.filter((item) => item !== productId));
  };

  const handleContinueToForm = () => {
    if (!selectedPackage) {
      setBookError(copy.packageRequired);
      return;
    }

    if (selectedBooks.length !== selectedPackage.selectionCount) {
      setBookError(
        language === "sr"
          ? selectedPackage.selectionCount === 1
            ? "Izaberite 1 knjigu da biste nastavili."
            : "Izaberite 2 knjige da biste nastavili."
          : selectedPackage.selectionCount === 1
            ? "Choose 1 workbook to continue."
            : "Choose 2 workbooks to continue.",
      );
      return;
    }

    setBookError("");
    setCurrentStep(3);
  };

  const handleFormValueChange = (field: keyof WorkbookInquiryForm, value: string) => {
    setFormValues((current) => ({ ...current, [field]: value }));
    setSubmitError("");
    setIsSuccess(false);
  };

  const handlePdfFormValueChange = (field: keyof PdfOrderForm, value: string) => {
    setPdfForm((current) => ({ ...current, [field]: value }));
    setPdfError("");
    setIsPdfSuccess(false);
  };

  const resetCheckout = () => {
    setSelectedPackageId(null);
    setSelectedBooks([]);
    setSelectedPdfIds([]);
    setSelectedBundleAddonIds([]);
    setCurrentStep(1);
    setFormValues({
      parentName: "",
      address: "",
      email: "",
      phone: "",
    });
    setBookError("");
    setSubmitError("");
    setIsSuccess(false);
    setPdfForm({
      parentName: "",
      address: "",
      email: "",
      phone: "",
    });
    setPdfError("");
    setIsPdfSuccess(false);
    setPdfFilter("all");
    setBundlePdfFilter("all");
  };

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const navigationEntry = window.performance
      .getEntriesByType("navigation")
      .at(0) as PerformanceNavigationTiming | undefined;
    const isInstagramBrowser = isInstagramInAppBrowser(window.navigator.userAgent);
    const shouldResetOnMount =
      isInstagramBrowser ||
      navigationEntry?.type === "reload" ||
      navigationEntry?.type === "navigate";

    if (shouldResetOnMount) {
      clearOlovkomWorkflowStorage();
      resetCheckout();
      window.scrollTo({ top: 0, behavior: "auto" });
    }

    const handlePageShow = (event: PageTransitionEvent) => {
      const restoredFromCache =
        event.persisted ||
        window.performance
          .getEntriesByType("navigation")
          .some(
            (entry) =>
              (entry as PerformanceNavigationTiming).type === "back_forward",
          );

      if (!restoredFromCache && !isInstagramBrowser) {
        return;
      }

      clearOlovkomWorkflowStorage();
      resetCheckout();
      window.scrollTo({ top: 0, behavior: "auto" });
    };

    window.addEventListener("pageshow", handlePageShow);

    return () => {
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, []);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setPreviewFrameIndexes((current) => ({
        srpski: (current.srpski + 1) % workbookInsidePreviewMap.srpski.length,
        matematika:
          (current.matematika + 1) % workbookInsidePreviewMap.matematika.length,
        svet: (current.svet + 1) % workbookInsidePreviewMap.svet.length,
      }));
    }, 3400);

    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (currentStep !== 3) {
      return;
    }

    const target = checkoutDetailsRef.current;

    if (!target) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [currentStep]);

  const handleInquirySubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedPackage || selectedBooks.length !== selectedPackage.selectionCount) {
      setSubmitError(copy.packageRequired);
      return;
    }

    const payload = {
      parentName: formValues.parentName.trim(),
      address: formValues.address.trim(),
      email: formValues.email.trim(),
      phone: formValues.phone.trim(),
    };

    if (
      !payload.parentName ||
      !payload.address ||
      !payload.phone ||
      !payload.email ||
      !payload.email.includes("@")
    ) {
      setSubmitError(copy.formRequired);
      return;
    }

    setSubmitError("");

    try {
      setIsSubmitting(true);

      const response = await fetch("/api/workbook-inquiry", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          locale: language,
          brandName: content.brand.name,
          parentName: payload.parentName,
          address: payload.address,
          email: payload.email,
          phone: payload.phone,
          priceRsd: workbookTotalPriceRsd,
          selectedPackage: `${
            language === "sr" ? "Paket" : "Package"
          }: ${selectedPackage.label}; ${language === "sr" ? "Izbor" : "Selection"}: ${summaryChoice}; ${
            language === "sr" ? "Dopunski PDF materijali" : "PDF add-ons"
          }: ${workbookAddonSummary}`,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to send inquiry");
      }

      setIsSuccess(true);
      setCurrentStep(3);
      setFormValues({
        parentName: "",
        address: "",
        email: "",
        phone: "",
      });
    } catch {
      setSubmitError(
        language === "sr"
          ? "Ne možemo sada da pošaljemo porudžbinu."
          : "We could not send your order right now.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePdfToggle = (productId: string) => {
    if (allSelectedPdfIds.includes(productId)) {
      setSelectedBundleAddonIds((current) => current.filter((item) => item !== productId));
      setSelectedPdfIds((current) => current.filter((item) => item !== productId));
    } else {
      setSelectedPdfIds((current) =>
        current.includes(productId) ? current : [...current, productId],
      );
    }

    setPdfError("");
    setIsPdfSuccess(false);
    focusPdfCard(productId);
  };

  const continuePdfToForm = () => {
    if (!allSelectedPdfIds.length) {
      setPdfError(copy.pdfRequired);
      return;
    }

    setPdfError("");
    setCurrentStep(3);
  };

  const syncActiveWorkbookPreviewCard = () => {
    if (!isWorkbookPreviewMobileCoverflow || !workbookPreviewCarouselRef.current) {
      return;
    }

    const carousel = workbookPreviewCarouselRef.current;
    const carouselBounds = carousel.getBoundingClientRect();
    const carouselCenter = carouselBounds.left + carouselBounds.width / 2;
    let nextActiveId = activeWorkbookPreviewId;
    let closestDistance = Number.POSITIVE_INFINITY;

    workbookPreviewCardRefs.current.forEach((node, index) => {
      if (!node) {
        return;
      }

      const bounds = node.getBoundingClientRect();
      const cardCenter = bounds.left + bounds.width / 2;
      const distance = Math.abs(cardCenter - carouselCenter);

      if (distance < closestDistance) {
        closestDistance = distance;
        nextActiveId = workbookPreviewCards[index]?.id ?? nextActiveId;
      }
    });

    setActiveWorkbookPreviewId(nextActiveId);
  };

  const focusWorkbookPreviewCard = (previewId: keyof typeof workbookInsidePreviewMap) => {
    if (!isWorkbookPreviewMobileCoverflow) {
      setActiveWorkbookPreviewId(previewId);
      return;
    }

    const index = workbookPreviewCards.findIndex((card) => card.id === previewId);
    const cardNode = workbookPreviewCardRefs.current[index];

    setActiveWorkbookPreviewId(previewId);
    cardNode?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  };

  const getWorkbookPreviewCardTransform = (previewId: keyof typeof workbookInsidePreviewMap) => {
    if (!isWorkbookPreviewMobileCoverflow) {
      return {
        transform: "none",
        opacity: 1,
        zIndex: 1,
        filter: "blur(0px)",
      };
    }

    const activeIndex = workbookPreviewCards.findIndex((card) => card.id === activeWorkbookPreviewId);
    const currentIndex = workbookPreviewCards.findIndex((card) => card.id === previewId);
    const offset = currentIndex - activeIndex;

    if (offset === 0) {
      return {
        transform: "perspective(1200px) rotateY(0deg) scale(1.015) translateY(-3px)",
        opacity: 1,
        zIndex: 3,
        filter: "blur(0px)",
      };
    }

    if (offset === -1) {
      return {
        transform: "perspective(1200px) rotateY(13deg) scale(0.9) translateY(10px)",
        opacity: 0.72,
        zIndex: 2,
        filter: "blur(0.18px)",
      };
    }

    if (offset === 1) {
      return {
        transform: "perspective(1200px) rotateY(-13deg) scale(0.9) translateY(10px)",
        opacity: 0.72,
        zIndex: 2,
        filter: "blur(0.18px)",
      };
    }

    return {
      transform:
        offset < 0
          ? "perspective(1200px) rotateY(16deg) scale(0.84) translateY(12px)"
          : "perspective(1200px) rotateY(-16deg) scale(0.84) translateY(12px)",
      opacity: 0.48,
      zIndex: 1,
      filter: "blur(0.4px)",
    };
  };

  const getWorkbookPreviewCardParallax = (previewId: keyof typeof workbookInsidePreviewMap) => {
    const activeIndex = workbookPreviewCards.findIndex((card) => card.id === activeWorkbookPreviewId);
    const currentIndex = workbookPreviewCards.findIndex((card) => card.id === previewId);
    const offset = currentIndex - activeIndex;

    if (!isWorkbookPreviewMobileCoverflow) {
      return {
        badgeTransform: "translate3d(0,0,0)",
        titleTransform: "translate3d(0,0,0)",
        frameTransform: "translate3d(0,0,0)",
        highlightOpacity: 0.16,
      };
    }

    if (offset === 0) {
      return {
        badgeTransform: "translate3d(0,-1px,0)",
        titleTransform: "translate3d(0,-1px,0)",
        frameTransform: "translate3d(0,-2px,0)",
        highlightOpacity: 0.28,
      };
    }

    if (offset < 0) {
      return {
        badgeTransform: "translate3d(8px,0,0)",
        titleTransform: "translate3d(6px,0,0)",
        frameTransform: "translate3d(10px,0,0)",
        highlightOpacity: 0.08,
      };
    }

    return {
      badgeTransform: "translate3d(-8px,0,0)",
      titleTransform: "translate3d(-6px,0,0)",
      frameTransform: "translate3d(-10px,0,0)",
      highlightOpacity: 0.08,
    };
  };

  const handlePdfSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!allSelectedPdfIds.length) {
      setPdfError(copy.pdfRequired);
      return;
    }

    const payload = {
      parentName: pdfForm.parentName.trim(),
      address: pdfForm.address.trim(),
      email: pdfForm.email.trim(),
      phone: pdfForm.phone.trim(),
    };

    if (
      !payload.parentName ||
      !payload.address ||
      !payload.phone ||
      !payload.email ||
      !payload.email.includes("@")
    ) {
      setPdfError(copy.pdfFormRequired);
      return;
    }

    setPdfError("");

    try {
      setIsPdfSubmitting(true);

      const response = await fetch("/api/pdf-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          parentName: payload.parentName,
          address: payload.address,
          email: payload.email,
          phone: payload.phone,
          productIds: allSelectedPdfIds,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to submit PDF order");
      }

      setIsPdfSuccess(true);
      setPdfForm({
        parentName: "",
        address: "",
        email: "",
        phone: "",
      });
    } catch {
      setPdfError(
        language === "sr"
          ? "Ne možemo sada da pošaljemo instrukcije za uplatu."
          : "We could not send payment instructions right now.",
      );
    } finally {
      setIsPdfSubmitting(false);
    }
  };

  const workbookStepTitle =
    !selectedPackage
      ? language === "sr"
        ? "Prvo izaberi paket"
        : "Choose a package first"
      : selectedPackage.selectionCount === 1
        ? language === "sr"
          ? "Izaberi 1 knjigu"
          : "Choose 1 workbook"
        : selectedPackage.selectionCount === 2
          ? language === "sr"
            ? "Izaberi 2 knjige"
            : "Choose 2 workbooks"
          : language === "sr"
            ? "Dobijas sve 3 knjige"
            : "You get all 3 workbooks";
  const canOpenStepThree =
    (selectedPackage !== null &&
      selectedBooks.length === selectedPackage.selectionCount) ||
    hasPdfSelection;
  const isPdfOnlyCheckout = !selectedPackage && hasPdfSelection;
  const currentOrderLabel = !selectedPackage && hasPdfSelection
    ? language === "sr"
      ? `${selectedPdfProducts.length} PDF materijala`
      : `${selectedPdfProducts.length} PDF materials`
    : selectedPackage?.label ?? null;

  return (
    <main
      className={`min-h-screen bg-[linear-gradient(180deg,#fffdfb_0%,#fff8f5_28%,#f9fbff_100%)] text-[#20324f] [font-family:var(--font-nunito)] ${className}`}
    >
      <header className="sticky top-0 z-40 hidden border-b border-white/50 bg-[rgba(255,253,251,0.78)] backdrop-blur-xl lg:block">
        <div className="container-shell">
          <div className="mx-auto flex max-w-[92rem] items-center justify-between gap-8 py-3.5 xl:max-w-[98rem]">
            <a
              href="#pocetna"
              className="inline-flex items-center gap-3 rounded-full border border-white/70 bg-white/72 px-3 py-2 shadow-[0_18px_38px_-30px_rgba(32,50,79,0.24)]"
            >
              <span
                className="h-10 w-10 rounded-full border border-white/80 bg-cover bg-center bg-no-repeat"
                style={{ backgroundImage: `url("${logoUrl}")` }}
                aria-hidden="true"
              />
              <span className="text-sm font-semibold tracking-[-0.03em] text-[#233750]">
                {content.brand.name}
              </span>
            </a>

            <nav aria-label="Primary" className="flex items-center gap-1.5">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="rounded-full px-3.5 py-2 text-sm font-semibold text-[#667c99] hover:bg-white/70 hover:text-[#233750]"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <a
              href={orderSectionHref}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-[linear-gradient(135deg,#e88db1,#df7e9f)] px-7 text-base font-semibold text-white shadow-[0_22px_38px_-24px_rgba(223,126,159,0.54)]"
            >
              {language === "sr" ? "Poruči" : "Order"}
            </a>
          </div>
        </div>
      </header>

      <div className="container-shell py-4 sm:py-6 lg:py-10">
        <div className="mx-auto max-w-[50rem] lg:max-w-[88rem] xl:max-w-[92rem]">
          <div className="relative overflow-hidden rounded-[36px] border border-white/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(255,249,250,0.96))] px-3 py-4 shadow-[0_28px_90px_-54px_rgba(32,50,79,0.36)] sm:p-5 lg:px-6 lg:py-6">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-[radial-gradient(circle_at_top_left,rgba(249,221,230,0.94),transparent_42%),radial-gradient(circle_at_top_right,rgba(220,238,255,0.84),transparent_38%)]" />

            <div className="relative z-10 flex flex-col gap-4 lg:gap-16">
              <Reveal>
                <section
                  id="pocetna"
                  className="landing-anchor relative overflow-hidden rounded-[30px] border border-white/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.93),rgba(255,248,246,0.95)_52%,rgba(247,250,255,0.97))] px-4 pb-5 pt-4 text-center shadow-[0_26px_64px_-40px_rgba(32,50,79,0.3)] backdrop-blur-sm lg:px-10 lg:py-6 lg:text-left"
                >
                  <div className="pointer-events-none absolute inset-0 rounded-[30px] border-[7px] border-transparent [background:linear-gradient(180deg,rgba(255,255,255,0.16),rgba(255,255,255,0.02))_padding-box,linear-gradient(135deg,rgba(229,121,138,0.5),rgba(255,219,98,0.5),rgba(112,190,124,0.38),rgba(103,171,232,0.5))_border-box]" />
                  <div className="pointer-events-none absolute inset-x-8 top-0 h-28 rounded-b-[34px] bg-[linear-gradient(180deg,rgba(255,255,255,0.72),rgba(255,255,255,0))]" />
                  <div className="pointer-events-none absolute -left-10 top-4 h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(229,121,138,0.26),rgba(255,255,255,0))]" />
                  <div className="pointer-events-none absolute right-4 top-5 h-24 w-24 rounded-full bg-[radial-gradient(circle,rgba(255,218,106,0.24),rgba(255,255,255,0))]" />
                  <div className="pointer-events-none absolute left-1/2 top-16 h-24 w-24 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(112,190,124,0.18),rgba(255,255,255,0))]" />
                  <div className="pointer-events-none absolute -right-8 top-10 h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(103,171,232,0.24),rgba(255,255,255,0))]" />

                  <div className="relative grid gap-5 lg:grid-cols-[minmax(25rem,34rem)_minmax(0,1fr)] lg:items-center lg:gap-10">
                    <div className="relative mx-auto flex h-30 w-30 items-center justify-center rounded-[34px] border border-white/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(250,252,255,0.9))] p-3.5 shadow-[0_22px_46px_-28px_rgba(32,50,79,0.32)] lg:h-[23.5rem] lg:w-full lg:max-w-[33.5rem] lg:items-center lg:justify-center lg:overflow-hidden lg:rounded-[40px] lg:p-4.5 lg:shadow-[0_34px_60px_-34px_rgba(32,50,79,0.34)]">
                      <div className="pointer-events-none absolute inset-x-4 top-0 h-px bg-[linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,0.9),rgba(255,255,255,0))]" />
                      <div
                        className="h-full w-full rounded-[26px] bg-contain bg-center bg-no-repeat lg:hidden lg:rounded-[32px]"
                        style={{ backgroundImage: `url("${logoUrl}")` }}
                        aria-label={content.brand.name}
                      />
                      <div className="hidden h-full w-full lg:flex lg:flex-col lg:items-center lg:justify-start lg:pt-4">
                        <div className="inline-flex items-center justify-center gap-3 rounded-full border border-white/80 bg-white/86 px-4 py-2 text-center shadow-[0_18px_40px_-30px_rgba(32,50,79,0.2)]">
                          <span
                            className="h-12 w-12 rounded-full border border-white/80 bg-cover bg-center bg-no-repeat"
                            style={{ backgroundImage: `url("${logoUrl}")` }}
                          />
                          <span className="text-sm font-semibold tracking-[-0.03em] text-[#233750]">
                            {content.brand.badge}
                          </span>
                        </div>
                        <div className="relative mt-4 h-[14.25rem] w-full max-w-[22rem]">
                          <div className="absolute left-[4%] top-[16%] w-[66%] rotate-[-8deg] rounded-[24px] border border-white/80 bg-white/94 p-2.5 shadow-[0_28px_48px_-28px_rgba(32,50,79,0.24)]">
                            <Image
                              src={workbookPreviewMap.srpski}
                              alt={language === "sr" ? "Naslovnica sveske srpski jezik" : "Serbian workbook cover"}
                              width={720}
                              height={920}
                              className="block h-auto w-full rounded-[18px] object-cover object-center"
                              priority
                            />
                          </div>
                          <div className="absolute left-1/2 top-[2%] z-10 w-[72%] -translate-x-1/2 rounded-[28px] border border-white/85 bg-white/96 p-3 shadow-[0_30px_54px_-30px_rgba(32,50,79,0.26)]">
                            <Image
                              src={workbookPreviewMap.matematika}
                              alt={language === "sr" ? "Naslovnica sveske matematika" : "Math workbook cover"}
                              width={720}
                              height={920}
                              className="block h-auto w-full rounded-[20px] object-cover object-center"
                              priority
                            />
                          </div>
                          <div className="absolute right-[4%] top-[16%] w-[66%] rotate-[8deg] rounded-[24px] border border-white/80 bg-white/94 p-2.5 shadow-[0_28px_48px_-28px_rgba(32,50,79,0.24)]">
                            <Image
                              src={workbookPreviewMap.svet}
                              alt={language === "sr" ? "Naslovnica sveske svet oko nas" : "World around us workbook cover"}
                              width={720}
                              height={920}
                              className="block h-auto w-full rounded-[18px] object-cover object-center"
                              priority
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="relative">
                      <span className="inline-flex rounded-full border border-[rgba(47,158,98,0.18)] bg-[rgba(232,248,238,0.95)] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2f9e62] lg:hidden">
                        {content.hero.kicker}
                      </span>

                      <h1 className="relative mx-auto mt-5 max-w-[11ch] text-[2.08rem] leading-[0.92] font-semibold tracking-[-0.08em] text-[#21354f] [font-family:var(--font-outfit)] sm:max-w-none sm:text-[2.5rem] lg:mx-0 lg:mt-4 lg:max-w-[11ch] lg:text-[4rem] lg:leading-[0.9]">
                        {content.brand.name}
                      </h1>

                      <p className="relative mx-auto mt-3 max-w-[30rem] text-[0.98rem] leading-[1.28] text-[#5c718f] lg:mx-0 lg:mt-4 lg:max-w-[38rem] lg:text-[1.08rem] lg:leading-7">
                        {content.hero.description}
                      </p>

                      <div className="mt-5 hidden items-center gap-3.5 lg:flex">
                        <a
                          href={orderSectionHref}
                          className="inline-flex min-h-12 items-center justify-center rounded-full bg-[linear-gradient(135deg,#e88db1,#df7e9f)] px-6 text-base font-semibold text-white shadow-[0_24px_38px_-24px_rgba(223,126,159,0.54)]"
                        >
                          {content.hero.primaryCta}
                        </a>
                      </div>
                    </div>
                  </div>
                </section>
              </Reveal>

              <Reveal delay={0.06}>
                <section
                  id="o-programu"
                  className="landing-anchor hidden rounded-[30px] border border-white/85 bg-[linear-gradient(180deg,rgba(255,255,255,0.985),rgba(245,250,255,0.965))] px-4 py-5 shadow-[0_26px_62px_-40px_rgba(32,50,79,0.22)] lg:block lg:px-8 lg:py-8"
                >
                  <div className="mx-auto mb-10 max-w-[48rem] text-center">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#91a3bb]">
                      {language === "sr" ? "O programu" : "About the program"}
                    </p>
                    <h2 className="mt-2 text-[1.72rem] leading-[1.02] font-semibold tracking-[-0.055em] text-[#233750] [font-family:var(--font-outfit)] lg:text-[2.28rem]">
                      {language === "sr" ? "O programu" : "About the program"}
                    </h2>
                    <p className="mx-auto mt-3 max-w-[42rem] text-sm leading-7 text-[#677b95] lg:text-[0.99rem]">
                      {content.benefits.description}
                    </p>
                  </div>

                  <div className="grid gap-3 lg:grid-cols-4">
                    {content.benefits.items.map((item, index) => (
                      <article
                        key={`${item.title}-${index}`}
                        className="rounded-[24px] border border-white/85 bg-white/86 p-4 shadow-[0_20px_40px_-32px_rgba(32,50,79,0.16)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_48px_-34px_rgba(32,50,79,0.2)]"
                      >
                        <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-[rgba(232,248,238,0.95)] px-2.5 text-[11px] font-semibold text-[#2f9e62]">
                          0{index + 1}
                        </span>
                        <h3 className="mt-3 text-[1.02rem] font-semibold tracking-[-0.03em] text-[#233750] [font-family:var(--font-outfit)]">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-[13px] leading-6 text-[#607693]">
                          {item.description}
                        </p>
                      </article>
                    ))}
                  </div>
                </section>
              </Reveal>

              <Reveal delay={0.06}>
                <section id="sveske" className="landing-anchor px-1 py-1 sm:px-0 sm:py-0">
                  <div className="mb-3 flex flex-col items-center gap-2 text-center lg:hidden">
                    <span className="inline-flex rounded-full border border-[rgba(47,158,98,0.18)] bg-[rgba(232,248,238,0.95)] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2f9e62]">
                      {content.hero.kicker}
                    </span>
                    <p className="max-w-[34rem] text-[12px] leading-5 text-[#6a809d]">
                      {language === "sr"
                        ? "Sve tri sveske pripadaju istom programu i zajedno čine celovitu pripremu za školu. Zavirite u prve tri strane."
                        : "All three workbooks belong to the same program and together form a complete school-readiness set."}
                    </p>
                  </div>
                  <div className="mb-10 hidden lg:block">
                    <div className="mx-auto max-w-[48rem] text-center">
                      <span className="inline-flex rounded-full border border-[rgba(47,158,98,0.16)] bg-[rgba(232,248,238,0.86)] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2f9e62]">
                        {language === "sr" ? "Sveske i dopunski PDF" : "Workbooks and extras"}
                      </span>
                      <h2 className="mt-3 text-[1.72rem] leading-[1.02] font-semibold tracking-[-0.055em] text-[#233750] [font-family:var(--font-outfit)] lg:text-[2.28rem]">
                        {language === "sr"
                          ? "Prelistaj sveske i pregledaj dopunske PDF materijale"
                          : "Preview workbooks and the first pages of extra PDF materials."}
                      </h2>
                      <p className="mx-auto mt-3 max-w-[42rem] text-[0.97rem] leading-7 text-[#677b95]">
                        {language === "sr"
                          ? "Sve tri sveske i dopunski materijali pripadaju istom programu i zajedno čine celovitu pripremu za školu. Ispod možeš prelistati prvih nekoliko strana iz svake sveske."
                          : "Browse the three main workbooks together with the extra PDF materials in one clear section."}
                      </p>
                    </div>
                  </div>
                  <div
                    ref={workbookPreviewCarouselRef}
                    onScroll={syncActiveWorkbookPreviewCard}
                    className="-mx-1 mt-4 flex gap-2.5 overflow-x-auto px-[10%] py-4 [scrollbar-width:none] snap-x snap-mandatory [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:py-0 lg:gap-6"
                  >
                    {workbookPreviewCards.map((previewCard, index) => {
                      const coverflowStyle = getWorkbookPreviewCardTransform(previewCard.id);
                      const parallaxStyle = getWorkbookPreviewCardParallax(previewCard.id);
                      const isActiveCard = activeWorkbookPreviewId === previewCard.id;

                      return (
                      <button
                        key={`inside-preview-${previewCard.id}`}
                        type="button"
                        ref={(node) => {
                          workbookPreviewCardRefs.current[index] = node;
                        }}
                        onClick={() => {
                          focusWorkbookPreviewCard(previewCard.id);
                          setPreviewFrameIndexes((current) => ({
                            ...current,
                            [previewCard.id]:
                              (current[previewCard.id] + 1) %
                              workbookInsidePreviewMap[previewCard.id].length,
                          }));
                        }}
                        className="group relative w-[78%] max-w-[14.5rem] shrink-0 snap-center overflow-hidden rounded-[26px] px-2 pb-2 pt-2 text-left shadow-[0_20px_44px_-30px_rgba(32,50,79,0.22)] transition-[transform,opacity,box-shadow,border-color,filter] duration-300 sm:h-full sm:w-auto sm:max-w-none sm:min-w-0 sm:shrink sm:snap-start lg:mx-auto lg:w-[21.6rem] lg:max-w-[21.6rem] lg:rounded-[28px] lg:bg-white/46 lg:p-3"
                        style={{
                          backgroundColor: "rgba(255,255,255,0.28)",
                          boxShadow: isActiveCard
                            ? `0 18px 26px -20px rgba(255,255,255,0.72), 0 42px 62px -36px ${previewCard.accent}44, 0 22px 44px -34px rgba(32,50,79,0.2)`
                            : `0 18px 36px -30px rgba(32,50,79,0.16)`,
                          transform: coverflowStyle.transform,
                          opacity: coverflowStyle.opacity,
                          zIndex: coverflowStyle.zIndex,
                          filter: coverflowStyle.filter,
                        }}
                      >
                        <div
                          className="pointer-events-none absolute inset-x-6 -bottom-6 h-10 rounded-full blur-2xl"
                          style={{
                            background: isActiveCard
                              ? `radial-gradient(circle, ${previewCard.accent}38 0%, rgba(255,255,255,0) 72%)`
                              : "transparent",
                            opacity: isActiveCard ? 1 : 0,
                          }}
                        />
                        <div
                          className="pointer-events-none absolute inset-x-3 top-0 h-24 rounded-b-[22px] opacity-90 blur-[2px]"
                          style={{
                            background: `linear-gradient(180deg, ${previewCard.accent}20 0%, rgba(255,255,255,0) 100%)`,
                          }}
                        />
                        <div
                          className="pointer-events-none absolute -left-[16%] top-3 h-28 w-24 rotate-[18deg] rounded-full blur-2xl"
                          style={{
                            background: `linear-gradient(180deg, rgba(255,255,255,${parallaxStyle.highlightOpacity}) 0%, rgba(255,255,255,0) 100%)`,
                            opacity: isActiveCard ? 1 : 0.72,
                          }}
                        />
                        <div
                          className="pointer-events-none absolute inset-x-0 top-0 h-px"
                          style={{
                            background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, ${previewCard.accent}55 50%, rgba(255,255,255,0) 100%)`,
                          }}
                        />
                        <div className="relative">
                          <div className="flex justify-center">
                            <h3
                              className="text-center text-[1rem] font-semibold leading-[1.02] tracking-[-0.05em] text-[#233750] [font-family:var(--font-outfit)] transition-transform duration-300 lg:text-[1.12rem]"
                              style={{ transform: parallaxStyle.titleTransform }}
                            >
                              {previewCard.title}
                            </h3>
                          </div>
                        </div>
                        <div
                          className="relative mt-3 overflow-hidden rounded-[20px] border border-white/80 bg-white/96 transition-transform duration-300 lg:mt-3.5 lg:rounded-[24px]"
                          style={{
                            transform: parallaxStyle.frameTransform,
                            boxShadow: isActiveCard
                              ? `0 0 0 1.5px ${previewCard.accent}30, 0 16px 32px -24px rgba(32,50,79,0.18)`
                              : "0 10px 24px -22px rgba(32,50,79,0.14)",
                          }}
                        >
                          <div className="relative aspect-[0.78] w-full bg-white">
                            {workbookInsidePreviewMap[previewCard.id].map((imageSrc, frameIndex) => (
                              <div
                                key={`${previewCard.id}-frame-${frameIndex}`}
                                className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-700"
                                style={{
                                  backgroundImage: `url("${imageSrc}")`,
                                  opacity:
                                    previewFrameIndexes[previewCard.id] === frameIndex ? 1 : 0,
                                }}
                              />
                            ))}
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-[linear-gradient(180deg,rgba(255,255,255,0),rgba(255,255,255,0.82))]" />
                          </div>
                        </div>
                        <div className="relative mt-3 flex items-center justify-end gap-3 lg:mt-4">
                          <div className="flex items-center gap-1.5">
                            {workbookInsidePreviewMap[previewCard.id].map((_, frameIndex) => (
                              <span
                                key={`${previewCard.id}-dot-${frameIndex}`}
                                className="h-1.5 rounded-full transition-all duration-500"
                                style={{
                                  width:
                                    previewFrameIndexes[previewCard.id] === frameIndex
                                      ? "1.1rem"
                                      : "0.38rem",
                                  backgroundColor:
                                    previewFrameIndexes[previewCard.id] === frameIndex
                                      ? previewCard.accent
                                      : `${previewCard.accent}40`,
                                }}
                              />
                            ))}
                          </div>
                        </div>
                      </button>
                    )})}
                  </div>

                  <div
                    id="pdf-dodaci-desktop"
                    className="landing-anchor mt-10 hidden rounded-[26px] border border-white/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.88),rgba(247,250,255,0.82))] p-5 shadow-[0_22px_44px_-34px_rgba(32,50,79,0.14)] lg:block"
                  >
                    <div className="mb-3 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#91a3bb]">
                          {language === "sr" ? "Dopunski PDF materijali" : "PDF extras"}
                        </p>
                        <p className="mt-1 text-[0.96rem] leading-6 text-[#677b95]">
                          {language === "sr"
                            ? "Mali pregled dopunskih materijala."
                            : "A smaller swipe preview of extra materials you can browse separately."}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => scrollDesktopPdfPreview("left")}
                          aria-label={language === "sr" ? "Pomeri ulevo" : "Scroll left"}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/80 bg-white/90 text-[#5f7899] shadow-[0_14px_28px_-22px_rgba(32,50,79,0.18)] transition hover:-translate-y-0.5"
                        >
                          <ArrowLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => scrollDesktopPdfPreview("right")}
                          aria-label={language === "sr" ? "Pomeri udesno" : "Scroll right"}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/80 bg-white/90 text-[#5f7899] shadow-[0_14px_28px_-22px_rgba(32,50,79,0.18)] transition hover:-translate-y-0.5"
                        >
                          <ArrowRight className="h-4 w-4" />
                        </button>
                        <a
                          href="#porucivanje"
                          className="inline-flex min-h-10 items-center justify-center rounded-full border border-white/80 bg-white/86 px-4 text-sm font-semibold text-[#5f7899] shadow-[0_14px_28px_-22px_rgba(32,50,79,0.18)]"
                        >
                          {language === "sr" ? "Dodaj u porudžbinu" : "Add to order"}
                        </a>
                      </div>
                    </div>

                    <div className="mb-4 flex justify-center">
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {(["srpski", "matematika"] as const).map((filterValue) => {
                          const isActive = desktopPreviewPdfFilter === filterValue;
                          const filterLabel =
                            filterValue === "srpski"
                              ? language === "sr"
                                ? "Srpski jezik"
                                : "Serbian language"
                              : language === "sr"
                                ? "Matematika"
                                : "Mathematics";

                          return (
                            <button
                              key={`desktop-preview-filter-${filterValue}`}
                              type="button"
                              onClick={() => handleDesktopPreviewFilterToggle(filterValue)}
                              className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] transition"
                              style={{
                                borderColor: isActive
                                  ? `${pdfCategoryMeta[filterValue].accent}88`
                                  : "rgba(160,179,204,0.42)",
                                backgroundColor: isActive
                                  ? `${pdfCategoryMeta[filterValue].accent}20`
                                  : "rgba(255,255,255,0.9)",
                                color: isActive
                                  ? pdfCategoryMeta[filterValue].accent
                                  : "#5e7492",
                                boxShadow: isActive
                                  ? `0 10px 24px -18px ${pdfCategoryMeta[filterValue].accent}88`
                                  : "0 8px 18px -18px rgba(32,50,79,0.16)",
                              }}
                            >
                              <span
                                className="h-1.5 w-1.5 rounded-full"
                                style={{
                                  backgroundColor: isActive
                                    ? pdfCategoryMeta[filterValue].accent
                                    : `${pdfCategoryMeta[filterValue].accent}88`,
                                }}
                              />
                              {filterLabel}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mb-3 flex items-center justify-center gap-2 text-[11px] font-medium text-[#7b8ea8]">
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>
                        {language === "sr"
                          ? "Prevuci ili koristi strelice za horizontalni pregled"
                          : "Swipe or use arrows for horizontal browsing"}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>

                    <div
                      ref={desktopPdfPreviewRef}
                      className="-mx-1 flex gap-3 overflow-x-auto px-1 py-2 [scrollbar-width:none] snap-x snap-mandatory [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                    >
                      {desktopStandalonePdfCards.map((card) => (
                        <article
                          key={`desktop-pdf-preview-${card.id}`}
                          className="w-[16.5rem] shrink-0 snap-start rounded-[24px] border border-white/85 bg-white/90 p-3 shadow-[0_18px_34px_-28px_rgba(32,50,79,0.14)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_40px_-30px_rgba(32,50,79,0.18)]"
                        >
                          <div
                            className="aspect-[1.15] w-full rounded-[20px] border border-white/80 bg-cover bg-center bg-no-repeat"
                            style={{
                              backgroundImage: card.previewImagePath
                                ? `url("${card.previewImagePath}")`
                                : `linear-gradient(135deg, ${card.tone}, rgba(255,255,255,0.98))`,
                            }}
                          />
                          <div className="mt-3 flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex items-start gap-2">
                                <p className="truncate text-[0.95rem] font-semibold text-[#233750]">
                                  {card.shortTitle}
                                </p>
                                {renderPdfCurriculumArea(card.curriculumArea, card.accent, true)}
                              </div>
                              <p className="mt-1 text-[12px] text-[#6d83a0]">{card.priceLabel}</p>
                            </div>
                            <span
                              className="rounded-full px-2.5 py-1 text-[10px] font-semibold"
                              style={{
                                backgroundColor: `${card.accent}14`,
                                color: card.accent,
                              }}
                            >
                              PDF
                            </span>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                </section>
              </Reveal>

              <Reveal delay={0.08}>
                <section id="porucivanje" className="landing-anchor rounded-[30px] border border-white/85 bg-[linear-gradient(180deg,rgba(255,255,255,0.985),rgba(253,248,250,0.955))] px-3 py-4 shadow-[0_26px_60px_-40px_rgba(32,50,79,0.22)] sm:p-4 lg:px-7 lg:py-8">
                  <div className="mx-auto text-center lg:max-w-[48rem]">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#91a3bb]">
                      {copy.groupLabel}
                    </p>
                    <h2 className="mt-2 text-[1.42rem] leading-[1.02] font-semibold tracking-[-0.055em] text-[#233750] [font-family:var(--font-outfit)] lg:text-[2.28rem]">
                      {language === "sr" ? "Poruči" : "Order"}
                    </h2>
                    <p className="mx-auto mt-3 hidden max-w-[42rem] text-sm leading-7 text-[#677b95] lg:block">
                      {copy.packagesHint}
                    </p>
                  </div>
                  <div className="mt-6 hidden lg:grid lg:gap-6">
                    <section className="sticky top-28 z-10 rounded-[24px] border border-white/85 bg-[linear-gradient(180deg,rgba(255,255,255,0.985),rgba(250,252,255,0.955))] p-4 shadow-[0_20px_42px_-32px_rgba(32,50,79,0.14)] backdrop-blur-sm">
                      <div className="flex items-end justify-between gap-4">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
                            {language === "sr" ? "Cenovnik paketa" : "Package pricing"}
                          </p>
                          <h3 className="mt-2 text-[1.14rem] font-semibold tracking-[-0.04em] text-[#233750] [font-family:var(--font-outfit)]">
                            {language === "sr"
                              ? "Cena se menja automatski prema broju izabranih svezaka"
                              : "The price updates automatically based on selected workbooks"}
                          </h3>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-3 xl:grid-cols-3">
                        {packageChoices.map((item) => {
                          const isActive = selectedBooks.length === item.selectionCount;

                          return (
                            <div
                              key={`desktop-pricing-${item.id}`}
                                className="rounded-[22px] border px-4 py-3 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_40px_-30px_rgba(32,50,79,0.16)]"
                              style={{
                                borderColor: isActive ? `${item.accent}66` : "rgba(198,211,230,0.34)",
                                background: isActive
                                  ? `linear-gradient(180deg, ${item.tone} 0%, rgba(255,255,255,0.98) 100%)`
                                  : "rgba(255,255,255,0.84)",
                                boxShadow: isActive
                                  ? `0 20px 38px -28px ${item.accent}66`
                                  : "0 18px 34px -28px rgba(32,50,79,0.14)",
                              }}
                            >
                              <div className="flex items-center justify-between gap-3">
                                <div>
                                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
                                    {item.selectionCount === 1
                                      ? language === "sr"
                                        ? "1 sveska"
                                        : "1 workbook"
                                      : item.selectionCount === 2
                                        ? language === "sr"
                                          ? "2 sveske"
                                          : "2 workbooks"
                                        : language === "sr"
                                          ? "3 sveske"
                                          : "3 workbooks"}
                                  </p>
                                  <p className="mt-1 text-[1.05rem] font-semibold text-[#233750]">
                                    {item.label}
                                  </p>
                                </div>
                                <span
                                  className="rounded-full px-3 py-1.5 text-sm font-semibold text-white"
                                  style={{ backgroundColor: item.accent }}
                                >
                                  {item.price}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>

                    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.18fr)_minmax(23rem,0.88fr)]">
                      <div className="grid gap-5">
                        <section className="rounded-[24px] border border-white/85 bg-[linear-gradient(180deg,rgba(255,255,255,0.975),rgba(248,251,255,0.945))] p-4 shadow-[0_20px_42px_-32px_rgba(32,50,79,0.14)]">
                          <div className="flex items-end justify-between gap-4">
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
                                {language === "sr" ? "Izaberi sveske" : "Choose workbooks"}
                              </p>
                              <h3 className="mt-2 text-[1.22rem] font-semibold tracking-[-0.04em] text-[#233750] [font-family:var(--font-outfit)]">
                                {language === "sr"
                                  ? "Sve je na jednom mestu: sveske, dodaci i podaci"
                                  : "Everything in one place: workbooks, add-ons, and details"}
                              </h3>
                            </div>
                            <span className="rounded-full bg-white/82 px-3 py-1.5 text-[11px] font-semibold text-[#7388a4] shadow-[0_12px_24px_-20px_rgba(32,50,79,0.18)]">
                              {selectedBooks.length}/3
                            </span>
                          </div>

                          <div className="mt-4 grid gap-4 xl:grid-cols-3">
                            {workbookOptions.map((item) => {
                              const isActive = selectedBooks.includes(item.id);

                              return (
                                <button
                                  key={`desktop-book-${item.id}`}
                                  type="button"
                                  onClick={() => handleDesktopWorkbookToggle(item.id)}
                                  aria-pressed={isActive}
                                  className="group text-left transition duration-300 hover:-translate-y-1"
                                >
                                  <div
                                    className="relative overflow-hidden rounded-[28px] border bg-white p-2 shadow-[0_20px_42px_-28px_rgba(32,50,79,0.18)] transition duration-300 group-hover:shadow-[0_26px_48px_-30px_rgba(32,50,79,0.22)]"
                                    style={{
                                      borderColor: isActive ? `${activeAccent}95` : "rgba(198,211,230,0.34)",
                                      background: isActive
                                        ? `linear-gradient(180deg, ${selectedPackage?.tone ?? "rgba(255,249,252,0.95)"} 0%, rgba(255,255,255,1) 100%)`
                                        : "rgba(255,255,255,0.96)",
                                      boxShadow: isActive
                                        ? `0 28px 54px -30px rgba(32,50,79,0.34), 0 0 0 4px ${activeAccent}36`
                                        : "0 20px 42px -28px rgba(32,50,79,0.24)",
                                    }}
                                  >
                                    <div className="pointer-events-none absolute right-4 top-4 z-10">
                                      <span
                                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border bg-white/94 shadow-[0_10px_22px_-18px_rgba(32,50,79,0.3)]"
                                        style={{
                                          borderColor: isActive ? `${activeAccent}70` : "rgba(198,211,230,0.3)",
                                          color: isActive ? activeAccent : "transparent",
                                        }}
                                      >
                                        {isActive ? <Check className="h-4.5 w-4.5" /> : "."}
                                      </span>
                                    </div>
                                    <div
                                      className="aspect-[0.78] w-full rounded-[22px] bg-cover bg-center bg-no-repeat"
                                      style={{
                                        backgroundImage: `url("${workbookPreviewMap[item.id as keyof typeof workbookPreviewMap]}")`,
                                      }}
                                    />
                                  </div>
                                  <div className="px-2 pt-3 text-center">
                                    <span className="block text-[1rem] font-semibold leading-5 text-[#233750]">
                                      {item.label}
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </section>

                        <section className="rounded-[24px] border border-white/85 bg-[linear-gradient(180deg,rgba(255,255,255,0.97),rgba(248,251,255,0.94))] p-4 shadow-[0_20px_42px_-32px_rgba(32,50,79,0.14)]">
                          <div className="flex items-end justify-between gap-4">
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
                                {language === "sr" ? "Dopunski PDF materijali" : "PDF add-ons"}
                              </p>
                              <h3 className="mt-2 text-[1.14rem] font-semibold tracking-[-0.04em] text-[#233750] [font-family:var(--font-outfit)]">
                                {language === "sr"
                                  ? selectedBooks.length
                                    ? "Odmah dodajte i materijale koji ulaze u finalnu cenu"
                                    : "Poruči samo dopunske PDF materijale"
                                  : "Add materials that go into the same order"}
                              </h3>
                            </div>
                          </div>

                          {selectedBooks.length === 0 ? (
                            <div className="mt-4 grid gap-3 xl:grid-cols-2">
                              {desktopStandalonePdfCards.map((addon) => {
                                const isSelected = allSelectedPdfIds.includes(addon.id);
                                const categoryMeta = pdfCategoryMeta[addon.category];

                                return (
                                  <button
                                    key={`desktop-standalone-pdf-${addon.id}`}
                                    type="button"
                                    onClick={() => handlePdfToggle(addon.id)}
                                    className="flex items-center gap-3 rounded-[20px] border px-4 py-3 text-left shadow-[0_14px_28px_-24px_rgba(32,50,79,0.14)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_36px_-28px_rgba(32,50,79,0.18)]"
                                    style={{
                                      borderColor: isSelected ? `${selectedPdfAccent}88` : "rgba(198,211,230,0.34)",
                                      background: isSelected
                                        ? `linear-gradient(180deg, ${selectedPdfTone} 0%, rgba(255,255,255,0.98) 100%)`
                                        : "rgba(255,255,255,0.86)",
                                    }}
                                  >
                                    <span
                                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                                      style={{ backgroundColor: categoryMeta.accent }}
                                    />
                                    <div className="min-w-0 flex-1">
                                      <p className="truncate text-[0.95rem] font-semibold text-[#233750]">
                                        {addon.shortTitle}
                                      </p>
                                      <div className="mt-1 flex items-center justify-between gap-3">
                                        <span className="text-[12px] text-[#6d83a0]">
                                          {addon.priceLabel}
                                        </span>
                                      </div>
                                    </div>
                                    <div className="flex shrink-0 flex-col items-end gap-2 self-start">
                                      {renderPdfCurriculumArea(
                                        addon.curriculumArea,
                                        categoryMeta.accent,
                                        true,
                                      )}
                                      <span
                                        className="rounded-full px-3 py-1 text-[10px] font-semibold"
                                        style={{
                                          backgroundColor: isSelected
                                            ? `${selectedPdfAccent}16`
                                            : "rgba(255,255,255,0.82)",
                                          color: isSelected ? selectedPdfAccent : "#6c84a2",
                                        }}
                                      >
                                        {isSelected
                                          ? language === "sr"
                                            ? "Ukloni"
                                            : "Remove"
                                          : language === "sr"
                                            ? "Dodaj"
                                            : "Add"}
                                      </span>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          ) : availableBundleAddons.length ? (
                            <div className="mt-4 grid gap-3 xl:grid-cols-2">
                              {availableBundleAddons.map((addon) => {
                                const isSelected = allSelectedPdfIds.includes(addon.id);
                                const categoryMeta = pdfCategoryMeta[addon.category];

                                return (
                                  <button
                                    key={`desktop-addon-${addon.id}`}
                                    type="button"
                                    onClick={() => handleBundleAddonToggle(addon.id)}
                                    className="flex items-center gap-3 rounded-[20px] border px-4 py-3 text-left shadow-[0_14px_28px_-24px_rgba(32,50,79,0.14)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_36px_-28px_rgba(32,50,79,0.18)]"
                                    style={{
                                      borderColor: isSelected ? `${selectedPdfAccent}88` : "rgba(198,211,230,0.34)",
                                      background: isSelected
                                        ? `linear-gradient(180deg, ${selectedPdfTone} 0%, rgba(255,255,255,0.98) 100%)`
                                        : "rgba(255,255,255,0.86)",
                                    }}
                                  >
                                    <span
                                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                                      style={{ backgroundColor: categoryMeta.accent }}
                                    />
                                    <div className="min-w-0 flex-1">
                                      <p className="truncate text-[0.95rem] font-semibold text-[#233750]">
                                        {addon.shortTitle}
                                      </p>
                                      <div className="mt-1 flex items-center justify-between gap-3">
                                        <span className="text-[12px] text-[#6d83a0]">
                                          {addon.priceLabel}
                                        </span>
                                      </div>
                                    </div>
                                    <div className="flex shrink-0 flex-col items-end gap-2 self-start">
                                      {renderPdfCurriculumArea(
                                        addon.curriculumArea,
                                        categoryMeta.accent,
                                        true,
                                      )}
                                      <span
                                        className="rounded-full px-3 py-1 text-[10px] font-semibold"
                                        style={{
                                          backgroundColor: isSelected
                                            ? `${selectedPdfAccent}16`
                                            : "rgba(255,255,255,0.82)",
                                          color: isSelected ? selectedPdfAccent : "#6c84a2",
                                        }}
                                      >
                                        {isSelected
                                          ? language === "sr"
                                            ? "Ukloni"
                                            : "Remove"
                                          : language === "sr"
                                            ? "Dodaj"
                                            : "Add"}
                                      </span>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="mt-4 rounded-[20px] border border-dashed border-[rgba(187,202,226,0.35)] bg-white/70 px-4 py-5 text-sm leading-6 text-[#6d83a0]">
                              {language === "sr"
                                ? "Dopunski PDF materijali se prikazuju kada izabereš sveske iz oblasti za koje postoje dopunski materijali."
                                : "PDF add-ons appear after you choose workbooks from categories with extra materials."}
                            </div>
                          )}
                        </section>
                      </div>

                      <div className="grid gap-5 lg:sticky lg:top-28 lg:self-start">
                        <section
                          className="rounded-[22px] border p-4 shadow-[0_20px_40px_-28px_rgba(32,50,79,0.14)]"
                          style={{
                            borderColor: `${activeAccent}26`,
                            background:
                              "linear-gradient(180deg, rgba(255,255,255,0.985) 0%, rgba(246,250,255,0.96) 100%)",
                          }}
                        >
                          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7d93af]">
                            {language === "sr" ? "Tvoja porudžbina" : "Your order"}
                          </p>
                          <div className="mt-3 grid gap-2.5 text-sm text-[#4e6483]">
                            <div className="flex items-center justify-between gap-3 rounded-[16px] bg-white/76 px-3 py-2.5">
                              <span className="text-[#7388a4]">{language === "sr" ? "Broj svezaka" : "Workbook count"}</span>
                              <span className="font-semibold text-[#233750]">
                                {selectedBooks.length
                                  ? language === "sr"
                                    ? `${selectedBooks.length} knjiga`
                                    : `${selectedBooks.length} workbooks`
                                  : language === "sr"
                                    ? "Nije izabrano"
                                    : "Nothing selected"}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-3 rounded-[16px] bg-white/66 px-3 py-2.5">
                              <span className="text-[#7388a4]">{language === "sr" ? "Izbor" : "Selection"}</span>
                              <span className="max-w-[65%] text-right font-semibold text-[#233750]">
                                {selectedBookLabels.length
                                  ? selectedBookLabels.join(" + ")
                                  : hasPdfSelection
                                    ? currentOrderLabel
                                  : language === "sr"
                                    ? "Odaberi sveske ili PDF"
                                    : "Choose workbooks or PDF"}
                              </span>
                            </div>
                            {hasPdfSelection ? (
                              <div className="rounded-[16px] bg-white/62 px-3 py-2.5">
                                <div className="flex items-start justify-between gap-3">
                                  <span className="text-[#7388a4]">
                                    {language === "sr" ? "Dopunski PDF materijali" : "PDF add-ons"}
                                  </span>
                                  <span className="max-w-[68%] text-right font-semibold text-[#233750]">
                                    {workbookAddonSummary}
                                  </span>
                                </div>
                              </div>
                            ) : null}
                            <div className="flex items-center justify-between gap-3 rounded-[16px] bg-white/58 px-3 py-2.5">
                              <span className="text-[#7388a4]">{language === "sr" ? "Cena" : "Price"}</span>
                              <span
                                className="rounded-full px-3 py-1 text-[15px] font-semibold text-[#233750] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]"
                                style={{ backgroundColor: `${activeAccent}14` }}
                              >
                                {selectedBooks.length
                                  ? workbookTotalPriceLabel
                                  : hasPdfSelection
                                    ? pdfSummaryPrice
                                  : language === "sr"
                                    ? "Izaberi sveske ili PDF"
                                    : "Choose workbooks or PDF"}
                              </span>
                            </div>
                          </div>
                        </section>

                        <div>
                          {(isPdfOnlyCheckout ? isPdfSuccess : isSuccess) ? (
                            <section
                              role="status"
                              aria-live="polite"
                              className="grid justify-items-center gap-3 rounded-[20px] bg-white/88 px-4 py-6 text-center shadow-[0_12px_28px_-24px_rgba(32,50,79,0.18)]"
                            >
                              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[linear-gradient(135deg,#ef8eaf,#df7e9f)] text-white">
                                <Check className="h-7 w-7" />
                              </div>
                              <div className="grid gap-1">
                                <p className="text-base font-semibold text-[#233750]">
                                  {isPdfOnlyCheckout ? copy.pdfSuccessTitle : copy.successTitle}
                                </p>
                                <p className="text-sm leading-6 text-[#607693]">
                                  {isPdfOnlyCheckout ? copy.pdfSuccessText : copy.successText}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={resetCheckout}
                                className="inline-flex rounded-full border border-[rgba(187,202,226,0.35)] bg-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6c84a2]"
                              >
                                {copy.successReset}
                              </button>
                            </section>
                          ) : (
                            <form
                              onSubmit={isPdfOnlyCheckout ? handlePdfSubmit : handleInquirySubmit}
                              className="relative overflow-hidden rounded-[24px] border p-4 shadow-[0_24px_52px_-34px_rgba(32,50,79,0.16)]"
                              style={{
                                borderColor: `${activeAccent}2c`,
                                background:
                                  "linear-gradient(180deg, rgba(255,255,255,0.985) 0%, rgba(248,251,255,0.96) 48%, rgba(255,255,255,0.95) 100%)",
                              }}
                            >
                              <div
                                className="pointer-events-none absolute inset-x-6 top-0 h-20 rounded-b-[26px] blur-2xl"
                                style={{ background: `${activeAccent}18` }}
                              />
                              <div className="relative">
                                <h3 className="text-[1.1rem] font-semibold tracking-[-0.05em] text-[#233750] [font-family:var(--font-outfit)]">
                                  {language === "sr"
                                    ? isPdfOnlyCheckout
                                      ? "Unesi podatke i poruči PDF"
                                      : "Unesi podatke i pošalji upit"
                                    : "Enter details and send inquiry"}
                                </h3>
                              </div>

                              <div className="relative mt-4 grid gap-3">
                                <label className="grid gap-2">
                                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
                                    {copy.fullName}
                                  </span>
                                  <input
                                    type="text"
                                    value={isPdfOnlyCheckout ? pdfForm.parentName : formValues.parentName}
                                    onChange={(event) =>
                                      isPdfOnlyCheckout
                                        ? handlePdfFormValueChange("parentName", event.target.value)
                                        : handleFormValueChange("parentName", event.target.value)
                                    }
                                    placeholder={copy.fullNamePlaceholder}
                                    className="min-h-13 rounded-[18px] border border-[rgba(198,211,230,0.34)] bg-white/88 px-4 py-3 text-sm text-[#233750] outline-none placeholder:text-[#9aaac0] shadow-[inset_0_1px_0_rgba(255,255,255,0.72)] transition focus:shadow-[0_0_0_4px_rgba(223,126,159,0.08)]"
                                    style={{ caretColor: activeAccent }}
                                  />
                                </label>

                                <label className="grid gap-2">
                                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
                                    {copy.phone}
                                  </span>
                                  <input
                                    type="tel"
                                    value={isPdfOnlyCheckout ? pdfForm.phone : formValues.phone}
                                    onChange={(event) =>
                                      isPdfOnlyCheckout
                                        ? handlePdfFormValueChange("phone", event.target.value)
                                        : handleFormValueChange("phone", event.target.value)
                                    }
                                    placeholder={copy.phonePlaceholder}
                                    className="min-h-13 rounded-[18px] border border-[rgba(198,211,230,0.34)] bg-white/88 px-4 py-3 text-sm text-[#233750] outline-none placeholder:text-[#9aaac0] shadow-[inset_0_1px_0_rgba(255,255,255,0.72)] transition focus:shadow-[0_0_0_4px_rgba(223,126,159,0.08)]"
                                    style={{ caretColor: activeAccent }}
                                  />
                                </label>

                                <label className="grid gap-2">
                                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
                                    {copy.email}
                                  </span>
                                  <input
                                    type="email"
                                    value={isPdfOnlyCheckout ? pdfForm.email : formValues.email}
                                    onChange={(event) =>
                                      isPdfOnlyCheckout
                                        ? handlePdfFormValueChange("email", event.target.value)
                                        : handleFormValueChange("email", event.target.value)
                                    }
                                    placeholder={copy.emailPlaceholder}
                                    className="min-h-13 rounded-[18px] border border-[rgba(198,211,230,0.34)] bg-white/88 px-4 py-3 text-sm text-[#233750] outline-none placeholder:text-[#9aaac0] shadow-[inset_0_1px_0_rgba(255,255,255,0.72)] transition focus:shadow-[0_0_0_4px_rgba(223,126,159,0.08)]"
                                    style={{ caretColor: activeAccent }}
                                  />
                                </label>

                                <label className="grid gap-2">
                                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
                                    {copy.address}
                                  </span>
                                  <input
                                    type="text"
                                    value={isPdfOnlyCheckout ? pdfForm.address : formValues.address}
                                    onChange={(event) =>
                                      isPdfOnlyCheckout
                                        ? handlePdfFormValueChange("address", event.target.value)
                                        : handleFormValueChange("address", event.target.value)
                                    }
                                    placeholder={copy.addressPlaceholder}
                                    className="min-h-13 rounded-[18px] border border-[rgba(198,211,230,0.34)] bg-white/88 px-4 py-3 text-sm text-[#233750] outline-none placeholder:text-[#9aaac0] shadow-[inset_0_1px_0_rgba(255,255,255,0.72)] transition focus:shadow-[0_0_0_4px_rgba(223,126,159,0.08)]"
                                    style={{ caretColor: activeAccent }}
                                  />
                                </label>

                                <div className="rounded-[18px] border border-white/70 bg-white/68 px-4 py-3 text-center text-[14px] leading-[1.45] text-[#607693]">
                                  {isPdfOnlyCheckout
                                    ? language === "sr"
                                      ? "Na email dobijate instrukcije za uplatu i QR kod. Posle potvrde uplate šaljemo PDF."
                                      : "You will receive payment instructions and a QR code by email. After payment confirmation we send the PDF."
                                    : language === "sr"
                                      ? "Nakon slanja dobijate email sa instrukcijama, a zatim i potvrdu porudžbine."
                                      : "After submitting you receive instructions by email, followed by the order confirmation."}
                                  {!isPdfOnlyCheckout ? (
                                    <p className="mt-2 text-[12px] leading-5 text-[#8aa0bc]">
                                      {language === "sr"
                                        ? "Tro?kove dostave snosi kupac i oni se obra?unavaju dodatno prema cenovniku kurirske slu?be."
                                        : "Shipping costs are covered by the customer and charged separately according to the courier price list."}
                                    </p>
                                  ) : null}
                                  {!isPdfOnlyCheckout ? (
                                    <p className="mt-2 text-[12px] leading-5 text-[#8aa0bc]">
                                      {language === "sr"
                                        ? "Tro?kove dostave snosi kupac i oni se obra?unavaju dodatno prema cenovniku kurirske slu?be."
                                        : "Shipping costs are covered by the customer and charged separately according to the courier price list."}
                                    </p>
                                  ) : null}
                                </div>

                                <button
                                  type="submit"
                                  disabled={
                                    isPdfOnlyCheckout
                                      ? isPdfSubmitting
                                      : isSubmitting || !canOpenStepThree
                                  }
                                  className="inline-flex min-h-14 items-center justify-center rounded-full px-5 py-3 text-base font-semibold text-white shadow-[0_20px_38px_-20px_rgba(32,50,79,0.24)] transition duration-200 disabled:cursor-not-allowed disabled:opacity-75"
                                  style={{
                                    background: `linear-gradient(135deg, ${activeAccent}, #df7e9f)`,
                                  }}
                                >
                                  {isPdfOnlyCheckout
                                    ? isPdfSubmitting
                                      ? copy.pdfSubmitting
                                      : copy.pdfSubmit
                                    : isSubmitting
                                      ? copy.submitting
                                      : language === "sr"
                                        ? "Poruči odmah"
                                        : "Order now"}
                                </button>

                                {(isPdfOnlyCheckout ? pdfError : submitError) ? (
                                  <p className="rounded-[16px] border border-[rgba(180,35,24,0.12)] bg-[rgba(180,35,24,0.04)] px-4 py-3 text-center text-sm leading-6 text-[#b42318]">
                                    {isPdfOnlyCheckout ? pdfError : submitError}
                                  </p>
                                ) : null}
                              </div>
                            </form>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 rounded-[24px] bg-[linear-gradient(180deg,rgba(255,255,255,0.82),rgba(249,251,255,0.82))] px-1 py-1.5 sm:px-2 lg:hidden lg:bg-transparent lg:px-0 lg:py-0">
                    <div className="grid gap-2.5 lg:grid-cols-[minmax(0,1.5fr)_minmax(20rem,0.9fr)] lg:items-start lg:gap-5">
                      <div className="grid gap-2.5">
                      <section className="hidden rounded-[24px] border border-white/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(250,252,255,0.94))] p-4 shadow-[0_18px_40px_-30px_rgba(32,50,79,0.18)] lg:block">
                        <div className="flex items-end justify-between gap-4">
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
                              {language === "sr" ? "Cenovnik paketa" : "Package pricing"}
                            </p>
                            <h3 className="mt-2 text-[1.35rem] font-semibold tracking-[-0.04em] text-[#233750] [font-family:var(--font-outfit)]">
                              {language === "sr"
                                ? "Izaberi paket i odmah vidi ukupnu cenu"
                                : "Choose a package and see the total right away"}
                            </h3>
                          </div>
                          <a
                            href={isDesktopViewport ? "#pdf-dodaci-desktop" : "#pdf-dodaci"}
                            className="inline-flex min-h-10 items-center justify-center rounded-full border border-white/80 bg-white/86 px-4 text-sm font-semibold text-[#5f7899] shadow-[0_14px_28px_-22px_rgba(32,50,79,0.18)]"
                          >
                            {language === "sr" ? "Pogledaj dopunski PDF" : "See PDF extras"}
                          </a>
                        </div>

                        <div className="mt-4 grid gap-3 xl:grid-cols-3">
                          {packageChoices.map((item) => (
                            <button
                              key={`desktop-summary-${item.id}`}
                              type="button"
                              onClick={() => handlePackageSelect(item.id)}
                              aria-pressed={selectedPackageId === item.id}
                              className={`rounded-[22px] border p-4 text-left shadow-[0_18px_34px_-28px_rgba(32,50,79,0.18)] transition ${
                                selectedPackageId === item.id
                                  ? "bg-white ring-2 ring-[rgba(223,126,159,0.18)] ring-offset-2 ring-offset-[#fff9fb]"
                                  : "bg-white/80"
                              }`}
                              style={{
                                borderColor:
                                  selectedPackageId === item.id
                                    ? `${item.accent}66`
                                    : "rgba(198,211,230,0.34)",
                                boxShadow:
                                  selectedPackageId === item.id
                                    ? `0 20px 38px -28px ${item.accent}66`
                                    : undefined,
                              }}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
                                    {item.eyebrow}
                                  </span>
                                  <h4 className="mt-2 text-[1.12rem] font-semibold tracking-[-0.04em] text-[#233750] [font-family:var(--font-outfit)]">
                                    {item.label}
                                  </h4>
                                </div>
                                <span
                                  className="rounded-full px-3 py-1.5 text-sm font-semibold text-white"
                                  style={{ backgroundColor: item.accent }}
                                >
                                  {item.price}
                                </span>
                              </div>

                              <p className="mt-3 text-[0.95rem] leading-6 text-[#607693]">
                                {packageDesktopSummaries[item.id]}
                              </p>

                              <div className="mt-4 flex items-center justify-between gap-3">
                                <span className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#7b90ab]">
                                  {item.selectionCount === 1
                                    ? language === "sr"
                                      ? "1 sveska"
                                      : "1 workbook"
                                    : item.selectionCount === 2
                                      ? language === "sr"
                                        ? "2 sveske"
                                        : "2 workbooks"
                                      : language === "sr"
                                        ? "3 sveske"
                                        : "3 workbooks"}
                                </span>
                                <span
                                  className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold"
                                  style={{
                                    backgroundColor: `${item.accent}14`,
                                    color: item.accent,
                                  }}
                                >
                                  {language === "sr" ? "Izaberi" : "Choose"}
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </section>

                      {currentStep === 1 ? (
                      <section className="rounded-[20px] bg-white/78 p-3.5 shadow-[0_12px_28px_-24px_rgba(32,50,79,0.18)] sm:p-4 lg:hidden">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
                            {language === "sr" ? "Korak 1" : "Step 1"}
                          </p>
                          <h3 className="mt-1 text-[1.12rem] font-semibold tracking-[-0.04em] text-[#233750] [font-family:var(--font-outfit)]">
                            {language === "sr" ? "Izaberi paket" : "Choose package"}
                          </h3>
                        </div>
                        {selectedPackage ? (
                          <button
                            type="button"
                            onClick={resetCheckout}
                            className="rounded-full border border-[rgba(187,202,226,0.35)] bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6c84a2]"
                          >
                            {language === "sr" ? "Reset" : "Reset"}
                          </button>
                        ) : null}
                      </div>

                      <div className="mt-4 grid gap-3 lg:grid-cols-3">
                        {packageChoices.map((item) => {
                          const isActive = selectedPackageId === item.id;

                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handlePackageSelect(item.id)}
                              aria-pressed={isActive}
                              className={`h-full rounded-[18px] border px-3.5 py-3 text-left transition ${
                                isActive
                                  ? "border-[rgba(223,126,159,0.42)] bg-white ring-2 ring-[rgba(223,126,159,0.2)] ring-offset-2 ring-offset-[#fff9fb] shadow-[0_18px_36px_-26px_rgba(32,50,79,0.22)]"
                                  : "border-[rgba(198,211,230,0.34)] bg-[rgba(255,255,255,0.72)]"
                              }`}
                            >
                              <div className="grid gap-2.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
                                    {item.eyebrow}
                                  </span>
                                  {item.recommended ? (
                                    <span className="rounded-full bg-[rgba(223,126,159,0.12)] px-2.5 py-1 text-[9px] font-semibold text-[#ce6d93]">
                                      {language === "sr" ? "Najpopularnije" : "Most popular"}
                                    </span>
                                  ) : null}
                                </div>

                                <div className="flex items-center justify-between gap-3">
                                  <div className="min-w-0">
                                    <p className="text-[1rem] font-semibold leading-none text-[#233750]">
                                      {item.label}
                                    </p>
                                    <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#7a8faa] lg:hidden">
                                      {language === "sr" ? "Dodirni za nastavak" : "Tap to continue"}
                                      <ArrowRight className="h-3.5 w-3.5" />
                                    </span>
                                  </div>
                                  <div
                                    className="shrink-0 rounded-full px-3 py-1.5 text-right text-white"
                                    style={{ backgroundColor: item.accent }}
                                  >
                                    <span className="block text-[0.9rem] font-semibold leading-none">
                                      {item.price}
                                    </span>
                                  </div>
                                </div>

                                <p className="hidden text-[13px] leading-6 text-[#607693] lg:block">
                                  {packageDesktopSummaries[item.id]}
                                </p>

                                <div className="hidden items-center justify-between gap-2 lg:flex">
                                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8ea3be]">
                                    {item.selectionCount === 1
                                      ? language === "sr"
                                        ? "1 sveska"
                                        : "1 workbook"
                                      : item.selectionCount === 2
                                        ? language === "sr"
                                          ? "2 sveske"
                                          : "2 workbooks"
                                        : language === "sr"
                                          ? "3 sveske"
                                          : "3 workbooks"}
                                  </span>
                                  <span
                                    className="rounded-full px-3 py-1.5 text-[11px] font-semibold"
                                    style={{
                                      backgroundColor: `${item.accent}12`,
                                      color: item.accent,
                                    }}
                                  >
                                    {language === "sr" ? "Izaberi" : "Choose"}
                                  </span>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                      ) : null}

                    {selectedPackage ? (
                      <section
                        className={`relative overflow-hidden rounded-[24px] border p-3.5 shadow-[0_22px_52px_-32px_rgba(32,50,79,0.24)] sm:p-4 ${
                          currentStep === 2 ? "block" : "hidden lg:block"
                        }`}
                        style={{
                          borderColor: `${selectedPackage.accent}33`,
                          background:
                            "linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(247,250,255,0.96) 52%, rgba(255,255,255,0.94) 100%)",
                        }}
                      >
                        <div
                          className="pointer-events-none absolute inset-x-5 top-0 h-20 rounded-b-[26px] blur-2xl"
                          style={{ background: `${selectedPackage.accent}1c` }}
                        />
                        <div
                          className="pointer-events-none absolute right-3 top-3 h-24 w-24 rounded-full blur-3xl"
                          style={{ background: `${selectedPackage.accent}16` }}
                        />

                        <div className="relative">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/82 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7e92ad] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                                <span
                                  className="h-2 w-2 rounded-full"
                                  style={{ backgroundColor: selectedPackage.accent }}
                                />
                                {language === "sr" ? "Korak 2" : "Step 2"}
                              </div>
                              <h3 className="mt-3 whitespace-nowrap text-[1.06rem] leading-tight font-semibold tracking-[-0.05em] text-[#233750] [font-family:var(--font-outfit)] sm:text-[1.18rem]">
                                {workbookStepTitle}
                              </h3>
                              {selectedPackage.selectionCount === 3 ? (
                                <p className="mt-1 text-[13px] leading-5 text-[#6d83a0]">
                                  {language === "sr"
                                    ? "Sve tri knjige su već uključene u ovom paketu."
                                    : "All three books are already included in this package."}
                                </p>
                              ) : null}
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <span
                                className="rounded-full px-3 py-1.5 text-[12px] font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]"
                                style={{
                                  backgroundColor: `${selectedPackage.accent}1a`,
                                  color: selectedPackage.accent,
                                }}
                              >
                                {selectedCountText}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setCurrentStep(1);
                                  setSelectedBooks([]);
                                  setSelectedBundleAddonIds([]);
                                  setBookError("");
                                }}
                                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]"
                                style={{
                                  borderColor: `${selectedPackage.accent}36`,
                                  backgroundColor: `${selectedPackage.accent}12`,
                                  color: selectedPackage.accent,
                                }}
                              >
                                <ArrowLeft className="h-3.5 w-3.5" />
                                {language === "sr" ? "Promeni" : "Change"}
                              </button>
                            </div>
                          </div>

                          <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-4 lg:grid-cols-3">
                            {workbookOptions.map((item, index) => {
                              const isActive = selectedBooks.includes(item.id);
                              const isLocked = selectedPackage.selectionCount === 3;
                              const isCenteredLastCard =
                                workbookOptions.length === 3 && index === workbookOptions.length - 1;

                              return (
                                <div
                                  key={item.id}
                                  className={
                                    isCenteredLastCard
                                      ? "col-span-2 flex justify-center lg:col-span-1 lg:block"
                                      : ""
                                  }
                                >
                                  <button
                                    type="button"
                                    onClick={() => handleBookToggle(item.id)}
                                    disabled={isLocked}
                                    aria-pressed={isActive}
                                      className={`group relative text-left transition duration-300 ${
                                      isCenteredLastCard
                                        ? "w-[calc(50%-0.375rem)] max-w-[15rem] lg:w-full lg:max-w-none"
                                        : "w-full"
                                    } ${
                                      isLocked ? "cursor-default" : "hover:-translate-y-0.5"
                                    }`}
                                  >
                                    <div
                                      className={`relative overflow-hidden rounded-[28px] border bg-white shadow-[0_20px_42px_-28px_rgba(32,50,79,0.24)] transition duration-300 ${
                                        isActive
                                          ? "scale-[1.02] shadow-[0_28px_52px_-28px_rgba(32,50,79,0.34)]"
                                          : ""
                                      }`}
                                      style={
                                        isActive
                                          ? {
                                              borderColor: `${selectedPackage.accent}95`,
                                              background: `linear-gradient(180deg, ${selectedPackage.tone} 0%, rgba(255,255,255,1) 100%)`,
                                              boxShadow: `0 28px 54px -30px rgba(32,50,79,0.34), 0 0 0 4px ${selectedPackage.accent}48, inset 0 0 0 1px rgba(255,255,255,0.92)`,
                                            }
                                          : {
                                              borderColor: "rgba(198,211,230,0.34)",
                                            }
                                      }
                                    >
                                      {isActive ? (
                                        <div
                                          className="pointer-events-none absolute inset-x-0 top-0 h-1.5 z-10"
                                          style={{
                                            background: `linear-gradient(90deg, ${selectedPackage.accent} 0%, rgba(255,255,255,0.92) 50%, ${selectedPackage.accent} 100%)`,
                                          }}
                                        />
                                      ) : null}
                                      <div className="pointer-events-none absolute right-3 top-3 z-10">
                                        <span
                                          className={`inline-flex h-8 w-8 items-center justify-center rounded-full border bg-white/92 shadow-[0_10px_22px_-18px_rgba(32,50,79,0.3)] ${
                                            isActive ? "text-[#233750]" : "text-transparent"
                                          }`}
                                          style={
                                            isActive
                                              ? {
                                                  borderColor: `${selectedPackage.accent}70`,
                                                  color: selectedPackage.accent,
                                                }
                                              : {
                                                  borderColor: "rgba(198,211,230,0.3)",
                                                }
                                          }
                                        >
                                          {isActive ? <Check className="h-4.5 w-4.5" /> : "."}
                                        </span>
                                      </div>
                                      <div
                                        className="aspect-square w-full bg-cover bg-center bg-no-repeat"
                                        style={{
                                          backgroundImage: `url("${
                                            workbookPreviewMap[item.id as keyof typeof workbookPreviewMap]
                                          }")`,
                                        }}
                                      />
                                    </div>
                                    <div className="px-2 pt-2 text-center">
                                      <span className="block text-[0.95rem] font-semibold leading-5 text-[#233750]">
                                        {item.label}
                                      </span>
                                      <span
                                        className="mt-1 inline-flex min-h-5 items-center justify-center text-[11px] font-semibold"
                                        style={{
                                          color: isActive ? selectedPackage.accent : "#8ca0ba",
                                        }}
                                      >
                                        {isActive
                                          ? language === "sr"
                                            ? "Izabrano"
                                            : "Selected"
                                          : "\u00A0"}
                                      </span>
                                    </div>
                                  </button>
                                </div>
                              );
                            })}
                          </div>

                          </div>

                          {availableAddonCategories.length ? (
                            <div className="mt-4 rounded-[22px] border border-[rgba(187,202,226,0.22)] bg-[linear-gradient(180deg,rgba(255,255,255,0.92),rgba(250,252,255,0.9))] p-3.5 shadow-[0_16px_36px_-26px_rgba(32,50,79,0.16)]">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
                                    {language === "sr" ? "Dodaj dopunske PDF materijale" : "Add PDF extras"}
                                  </p>
                                  <p className="mt-1 text-[13px] leading-5 text-[#6d83a0]">
                                    {language === "sr"
                                      ? "Odmah dodajte dopunske materijale koji ulaze u finalnu cenu."
                                      : "Add materials that go straight into the final price."}
                                  </p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {availableAddonCategories.map((filterValue) => {
                                    const isActive = bundlePdfFilter === filterValue;

                                    return (
                                      <button
                                        key={`bundle-filter-${filterValue}`}
                                        type="button"
                                        onClick={() => handleBundleFilterToggle(filterValue)}
                                        className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] transition"
                                        style={{
                                          borderColor: isActive
                                            ? `${pdfCategoryMeta[filterValue].accent}44`
                                            : "rgba(187,202,226,0.35)",
                                          backgroundColor: isActive
                                            ? `${pdfCategoryMeta[filterValue].accent}14`
                                            : "rgba(255,255,255,0.72)",
                                          color: isActive
                                            ? pdfCategoryMeta[filterValue].accent
                                            : "#7388a4",
                                          boxShadow: isActive
                                            ? `0 10px 22px -18px ${pdfCategoryMeta[filterValue].accent}`
                                            : undefined,
                                        }}
                                      >
                                        <span
                                          className="h-1.5 w-1.5 rounded-full"
                                          style={{
                                            backgroundColor: isActive
                                              ? pdfCategoryMeta[filterValue].accent
                                              : `${pdfCategoryMeta[filterValue].accent}88`,
                                          }}
                                        />
                                        {pdfCategoryMeta[filterValue].label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className="mt-3 grid gap-2 lg:grid-cols-2">
                                {availableBundleAddons.map((addon) => {
                                  const isSelected = allSelectedPdfIds.includes(addon.id);
                                  const categoryMeta = pdfCategoryMeta[addon.category];

                                  return (
                                    <div
                                      key={`bundle-addon-${addon.id}`}
                                      className="rounded-[18px] border px-3 py-3 shadow-[0_14px_28px_-24px_rgba(32,50,79,0.18)] sm:px-3 sm:py-2.5"
                                      style={{
                                        borderColor: isSelected
                                          ? `${selectedPdfAccent}a8`
                                          : "rgba(198,211,230,0.34)",
                                        background: isSelected
                                          ? `linear-gradient(180deg, ${selectedPdfTone} 0%, rgba(255,255,255,0.98) 100%)`
                                          : "rgba(255,255,255,0.86)",
                                        boxShadow: isSelected
                                          ? `0 0 0 2px ${selectedPdfAccent}24, 0 18px 34px -26px ${selectedPdfAccent}66`
                                          : "0 14px 28px -24px rgba(32,50,79,0.18)",
                                      }}
                                    >
                                      <div className="flex items-start gap-3">
                                        <span
                                          className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                                          style={{ backgroundColor: categoryMeta.accent }}
                                        />
                                        <div className="min-w-0 flex-1">
                                          <p className="truncate text-[0.9rem] font-semibold leading-tight text-[#233750]">
                                            {addon.shortTitle}
                                          </p>
                                          <div className="mt-2 flex flex-wrap items-center gap-2">
                                            {renderPdfCurriculumArea(
                                              addon.curriculumArea,
                                              categoryMeta.accent,
                                              true,
                                            )}
                                            <span
                                              className="rounded-full border px-2 py-0.5 text-[8px] font-medium uppercase tracking-[0.16em]"
                                              style={{
                                                backgroundColor: `${categoryMeta.accent}0d`,
                                                borderColor: `${categoryMeta.accent}22`,
                                                color: `${categoryMeta.accent}dd`,
                                              }}
                                            >
                                              {categoryMeta.label}
                                            </span>
                                          </div>
                                          <div className="mt-3 flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-2">
                                              <span className="text-[12px] font-semibold text-[#233750]">
                                                {addon.priceLabel}
                                              </span>
                                              {isSelected ? (
                                                <span
                                                  className="inline-flex h-5 w-5 items-center justify-center rounded-full border"
                                                  style={{
                                                    backgroundColor: `${selectedPdfAccent}14`,
                                                    borderColor: `${selectedPdfAccent}4f`,
                                                    color: selectedPdfAccent,
                                                  }}
                                                  aria-label={copy.selected}
                                                  title={copy.selected}
                                                >
                                                  <Check className="h-3 w-3" />
                                                </span>
                                              ) : null}
                                            </div>
                                            <button
                                              type="button"
                                              onClick={() => handleBundleAddonToggle(addon.id)}
                                              className="inline-flex min-h-7 items-center rounded-full px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]"
                                              style={{
                                                backgroundColor: isSelected
                                                  ? `${selectedPdfAccent}16`
                                                  : "rgba(255,255,255,0.82)",
                                                color: isSelected ? selectedPdfAccent : "#6c84a2",
                                                border: `1px solid ${
                                                  isSelected
                                                    ? `${selectedPdfAccent}54`
                                                    : "rgba(187,202,226,0.32)"
                                                }`,
                                                boxShadow: isSelected
                                                  ? `0 10px 22px -18px ${selectedPdfAccent}70`
                                                  : "inset 0 1px 0 rgba(255,255,255,0.7)",
                                              }}
                                            >
                                              {isSelected
                                                ? language === "sr"
                                                  ? "Ukloni"
                                                  : "Remove"
                                                : language === "sr"
                                                  ? "Dodaj"
                                                  : "Add"}
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>

                              {selectedBundleAddons.length ? (
                                <div className="mt-3 flex flex-wrap gap-2">
                                  {selectedBundleAddons.map((addon) => {
                                    const categoryMeta = pdfCategoryMeta[addon.category];

                                    return (
                                      <button
                                        key={`selected-addon-chip-${addon.id}`}
                                        type="button"
                                        onClick={() => handleBundleAddonRemove(addon.id)}
                                        className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]"
                                        style={{
                                          backgroundColor: `${categoryMeta.accent}16`,
                                          color: categoryMeta.accent,
                                        }}
                                      >
                                        {addon.shortTitle}
                                        <span className="text-[12px]">×</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              ) : null}
                            </div>
                          ) : null}

                          {bookError ? (
                            <p className="mt-3 rounded-[16px] border border-[rgba(180,35,24,0.12)] bg-[rgba(180,35,24,0.04)] px-4 py-3 text-sm text-[#b42318]">
                              {bookError}
                            </p>
                          ) : null}

                          <div className="mt-4 flex justify-end">
                          <button
                            type="button"
                            onClick={handleContinueToForm}
                            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_34px_-18px_rgba(32,50,79,0.24)] transition-transform duration-200 hover:-translate-y-0.5"
                            style={{
                              background: `linear-gradient(135deg, ${selectedPackage.accent}, #df7e9f)`,
                            }}
                          >
                            {language === "sr" ? "Nastavi na podatke" : "Continue to details"}
                            <ArrowRight className="h-4 w-4" />
                          </button>
                          </div>
                      </section>
                    ) : null}

                      </div>
                      <div className="grid gap-2.5 lg:sticky lg:top-28">
                      <section
                        className="rounded-[22px] border p-3.5 shadow-[0_18px_38px_-24px_rgba(32,50,79,0.16)] sm:p-4"
                        style={{
                          borderColor: `${activeAccent}26`,
                          background:
                            "linear-gradient(180deg, rgba(255,255,255,0.985) 0%, rgba(246,250,255,0.96) 100%)",
                        }}
                      >
                        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7d93af]">
                          {language === "sr" ? "Tvoja porudžbina" : "Your order"}
                        </p>
                        <div className="mt-3 grid gap-2.5 text-sm text-[#4e6483]">
                          <div className="flex items-center justify-between gap-3 rounded-[16px] bg-white/76 px-3 py-2.5">
                            <span className="text-[#7388a4]">
                              {language === "sr" ? "Paket" : "Package"}
                            </span>
                            <span className="font-semibold text-[#233750]">
                              {currentOrderLabel ?? (language === "sr" ? "Izaberi paket" : "Choose package")}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-3 rounded-[16px] bg-white/66 px-3 py-2.5">
                            <span className="text-[#7388a4]">{language === "sr" ? "Izbor" : "Selection"}</span>
                            <span className="max-w-[65%] text-right font-semibold text-[#233750]">
                              {selectedPackage
                                ? summaryChoice
                                : language === "sr"
                                  ? "Odaberi sveske"
                                  : "Choose workbooks"}
                            </span>
                          </div>
                          {hasPdfSelection ? (
                            <div className="rounded-[16px] bg-white/62 px-3 py-2.5">
                              <div className="flex items-start justify-between gap-3">
                                <span className="text-[#7388a4]">
                                  {language === "sr" ? "Dopunski PDF materijali" : "PDF add-ons"}
                                </span>
                                <div className="max-w-[68%] text-right">
                                  <span className="font-semibold text-[#233750]">
                                    {workbookAddonSummary}
                                  </span>
                                  {selectedPdfProducts.length ? (
                                    <div className="mt-2 flex flex-wrap justify-end gap-2">
                                      {selectedPdfProducts.map((addon) => {
                                        const categoryMeta = pdfCategoryMeta[addon.category];

                                        return (
                                          <button
                                            key={`summary-addon-${addon.id}`}
                                            type="button"
                                            onClick={() => handlePdfRemoveFromCart(addon.id)}
                                            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold"
                                            style={{
                                              backgroundColor: `${categoryMeta.accent}14`,
                                              color: categoryMeta.accent,
                                            }}
                                          >
                                            {addon.shortTitle}
                                            <span>×</span>
                                          </button>
                                        );
                                      })}
                                    </div>
                                  ) : null}
                                </div>
                              </div>
                            </div>
                          ) : null}
                          <div className="flex items-center justify-between gap-3 rounded-[16px] bg-white/58 px-3 py-2.5">
                            <span className="text-[#7388a4]">{language === "sr" ? "Cena" : "Price"}</span>
                            <span
                              className="rounded-full px-3 py-1 text-[15px] font-semibold text-[#233750] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]"
                              style={{ backgroundColor: `${activeAccent}14` }}
                            >
                              {selectedPackage
                                ? workbookTotalPriceLabel
                                : hasPdfSelection
                                  ? pdfSummaryPrice
                                  : language === "sr"
                                    ? "Izaberi paket"
                                    : "Choose package"}
                            </span>
                          </div>
                        </div>
                      </section>

                      <div
                        ref={checkoutDetailsRef}
                        className={currentStep === 3 ? "block" : "hidden lg:block"}
                      >
                      {(isPdfOnlyCheckout ? isPdfSuccess : isSuccess) ? (
                        <section
                          role="status"
                          aria-live="polite"
                          className="grid justify-items-center gap-3 rounded-[20px] bg-white/88 px-4 py-6 text-center shadow-[0_12px_28px_-24px_rgba(32,50,79,0.18)]"
                        >
                          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[linear-gradient(135deg,#ef8eaf,#df7e9f)] text-white">
                            <Check className="h-7 w-7" />
                          </div>
                          <div className="grid gap-1">
                            <p className="text-base font-semibold text-[#233750]">
                              {isPdfOnlyCheckout ? copy.pdfSuccessTitle : copy.successTitle}
                            </p>
                            <p className="text-sm leading-6 text-[#607693]">
                              {isPdfOnlyCheckout ? copy.pdfSuccessText : copy.successText}
                            </p>
                            <p className="text-[12px] font-semibold tracking-[0.02em] text-[#6d83a0]">
                                  {isPdfOnlyCheckout
                                    ? language === "sr"
                                      ? "Sledeće: proverite email i pratite instrukcije za uplatu."
                                      : "Next: check your email and follow the payment instructions."
                                    : language === "sr"
                                      ? "Sledeće: proverite email i očekujte potvrdu porudžbine."
                                      : "Next: check your email and expect the order confirmation."}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={resetCheckout}
                            className="inline-flex rounded-full border border-[rgba(187,202,226,0.35)] bg-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6c84a2]"
                          >
                            {copy.successReset}
                          </button>
                        </section>
                      ) : (
                        <form
                          onSubmit={isPdfOnlyCheckout ? handlePdfSubmit : handleInquirySubmit}
                          className="relative overflow-hidden rounded-[24px] border p-3.5 shadow-[0_22px_50px_-32px_rgba(32,50,79,0.2)] sm:p-4"
                          style={{
                            borderColor: `${activeAccent}2c`,
                            background:
                              "linear-gradient(180deg, rgba(255,255,255,0.985) 0%, rgba(248,251,255,0.96) 48%, rgba(255,255,255,0.95) 100%)",
                          }}
                        >
                          <div
                            className="pointer-events-none absolute inset-x-6 top-0 h-20 rounded-b-[26px] blur-2xl"
                            style={{ background: `${activeAccent}18` }}
                          />
                          <div className="relative flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <div className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/88 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7e92ad] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                                <span
                                  className="h-2 w-2 rounded-full"
                                  style={{ backgroundColor: activeAccent }}
                                />
                                {language === "sr" ? "Korak 3" : "Step 3"}
                              </div>
                              <h3 className="mt-2 text-[1.05rem] font-semibold tracking-[-0.05em] text-[#233750] [font-family:var(--font-outfit)] sm:text-[1.12rem]">
                                {language === "sr" ? "Unesi podatke" : "Enter details"}
                              </h3>
                            </div>
                            {selectedPackage || hasPdfSelection ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setCurrentStep(isPdfOnlyCheckout ? 1 : 2);
                                  setSubmitError("");
                                  setPdfError("");
                                }}
                                className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] backdrop-blur-sm"
                                style={{
                                  borderColor: `${activeAccent}38`,
                                  backgroundColor: `${activeAccent}12`,
                                  color: activeAccent,
                                  boxShadow: `0 12px 28px -22px ${activeAccent}5c, inset 0 1px 0 rgba(255,255,255,0.75)`,
                                }}
                              >
                                <ArrowLeft className="h-3.5 w-3.5" />
                                {copy.changeSelection}
                              </button>
                            ) : null}
                          </div>

                          <div
                            className={`relative mt-4 grid gap-3 ${
                              currentStep < 3
                                ? "pointer-events-none opacity-55 lg:pointer-events-auto lg:opacity-100"
                                : ""
                            }`}
                          >
                            <label className="grid gap-2">
                              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
                                {copy.fullName}
                              </span>
                              <input
                                type="text"
                                value={isPdfOnlyCheckout ? pdfForm.parentName : formValues.parentName}
                                onChange={(event) =>
                                  isPdfOnlyCheckout
                                    ? handlePdfFormValueChange("parentName", event.target.value)
                                    : handleFormValueChange("parentName", event.target.value)
                                }
                                placeholder={copy.fullNamePlaceholder}
                                className="min-h-13 rounded-[18px] border border-[rgba(198,211,230,0.34)] bg-white/88 px-4 py-3 text-sm text-[#233750] outline-none placeholder:text-[#9aaac0] shadow-[inset_0_1px_0_rgba(255,255,255,0.72)] transition focus:shadow-[0_0_0_4px_rgba(223,126,159,0.08)]"
                                style={{ caretColor: activeAccent }}
                              />
                            </label>

                            <label className="grid gap-2">
                              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
                                {copy.phone}
                              </span>
                              <input
                                type="tel"
                                value={isPdfOnlyCheckout ? pdfForm.phone : formValues.phone}
                                onChange={(event) =>
                                  isPdfOnlyCheckout
                                    ? handlePdfFormValueChange("phone", event.target.value)
                                    : handleFormValueChange("phone", event.target.value)
                                }
                                placeholder={copy.phonePlaceholder}
                                className="min-h-13 rounded-[18px] border border-[rgba(198,211,230,0.34)] bg-white/88 px-4 py-3 text-sm text-[#233750] outline-none placeholder:text-[#9aaac0] shadow-[inset_0_1px_0_rgba(255,255,255,0.72)] transition focus:shadow-[0_0_0_4px_rgba(223,126,159,0.08)]"
                                style={{ caretColor: activeAccent }}
                              />
                            </label>

                            <label className="grid gap-2">
                              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
                                {copy.email}
                              </span>
                              <input
                                type="email"
                                value={isPdfOnlyCheckout ? pdfForm.email : formValues.email}
                                onChange={(event) =>
                                  isPdfOnlyCheckout
                                    ? handlePdfFormValueChange("email", event.target.value)
                                    : handleFormValueChange("email", event.target.value)
                                }
                                placeholder={copy.emailPlaceholder}
                                className="min-h-13 rounded-[18px] border border-[rgba(198,211,230,0.34)] bg-white/88 px-4 py-3 text-sm text-[#233750] outline-none placeholder:text-[#9aaac0] shadow-[inset_0_1px_0_rgba(255,255,255,0.72)] transition focus:shadow-[0_0_0_4px_rgba(223,126,159,0.08)]"
                                style={{ caretColor: activeAccent }}
                              />
                            </label>

                            <label className="grid gap-2">
                              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8ea3be]">
                                {copy.address}
                              </span>
                              <input
                                type="text"
                                value={isPdfOnlyCheckout ? pdfForm.address : formValues.address}
                                onChange={(event) =>
                                  isPdfOnlyCheckout
                                    ? handlePdfFormValueChange("address", event.target.value)
                                    : handleFormValueChange("address", event.target.value)
                                }
                                placeholder={copy.addressPlaceholder}
                                className="min-h-13 rounded-[18px] border border-[rgba(198,211,230,0.34)] bg-white/88 px-4 py-3 text-sm text-[#233750] outline-none placeholder:text-[#9aaac0] shadow-[inset_0_1px_0_rgba(255,255,255,0.72)] transition focus:shadow-[0_0_0_4px_rgba(223,126,159,0.08)]"
                                style={{ caretColor: activeAccent }}
                              />
                            </label>

                            <div className="rounded-[18px] border border-white/70 bg-white/68 px-4 py-3 text-center text-[14px] leading-[1.45] text-[#607693]">
                              {isPdfOnlyCheckout
                                ? language === "sr"
                                  ? "Na email dobijate instrukcije za uplatu i QR kod. Posle potvrde uplate šaljemo PDF."
                                  : "You will receive payment instructions and a QR code by email. After payment confirmation we send the PDF."
                                : language === "sr"
                                  ? "Nakon slanja dobijate email sa instrukcijama, a zatim i potvrdu porudžbine."
                                  : "After submitting you receive instructions by email, followed by the order confirmation."}
                            </div>

                            <button
                              type="submit"
                              disabled={
                                isPdfOnlyCheckout
                                  ? isPdfSubmitting
                                  : isSubmitting || !canOpenStepThree
                              }
                              className="inline-flex min-h-14 items-center justify-center rounded-full px-5 py-3 text-base font-semibold text-white shadow-[0_20px_38px_-20px_rgba(32,50,79,0.24)] transition duration-200 disabled:cursor-not-allowed disabled:opacity-75"
                              style={{
                                background: `linear-gradient(135deg, ${activeAccent}, #df7e9f)`,
                              }}
                            >
                              {isPdfOnlyCheckout
                                ? isPdfSubmitting
                                  ? copy.pdfSubmitting
                                  : copy.pdfSubmit
                                : isSubmitting
                                  ? copy.submitting
                                  : language === "sr"
                                    ? "Poruči odmah"
                                    : "Order now"}
                            </button>

                            {(isPdfOnlyCheckout ? pdfError : submitError) ? (
                              <p className="rounded-[16px] border border-[rgba(180,35,24,0.12)] bg-[rgba(180,35,24,0.04)] px-4 py-3 text-center text-sm leading-6 text-[#b42318]">
                                {isPdfOnlyCheckout ? pdfError : submitError}
                              </p>
                            ) : null}
                          </div>
                        </form>
                      )}
                      </div>
                      </div>
                  </div>
                </div>
                </section>
              </Reveal>

              <Reveal delay={0.09}>
                <section
                  id="pdf-dodaci"
                  className="landing-anchor rounded-[28px] border border-white/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.97),rgba(248,251,255,0.95))] px-3 py-4 shadow-[0_20px_48px_-34px_rgba(32,50,79,0.24)] sm:p-4 lg:hidden lg:px-6 lg:py-6"
                >
                  <div className="lg:flex lg:items-end lg:justify-between lg:gap-8">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#91a3bb]">
                        {copy.pdfTitle}
                      </p>
                      <p className="mt-2 max-w-[42rem] text-sm leading-6 text-[#607693] lg:text-[1rem]">
                        {copy.pdfHint}
                      </p>
                    </div>
                      <p className="hidden max-w-[24rem] text-sm leading-6 text-[#6b809d] lg:block">
                        {language === "sr"
                          ? "Materijali su organizovani tako da se lako uporede i dodaju bez narušavanja glavne porudžbine."
                          : "The materials are organized to be compared and added quickly without interrupting the main order flow."}
                      </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {(["srpski", "matematika"] as const).map((filterValue) => {
                      const isActive = pdfFilter === filterValue;

                      return (
                        <button
                          key={`pdf-filter-${filterValue}`}
                          type="button"
                          onClick={() => handlePdfFilterToggle(filterValue)}
                          className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] transition"
                          style={{
                            borderColor: isActive
                              ? `${pdfCategoryMeta[filterValue].accent}88`
                              : "rgba(160,179,204,0.42)",
                            backgroundColor: isActive
                              ? `${pdfCategoryMeta[filterValue].accent}2a`
                              : "rgba(255,255,255,0.9)",
                            color: isActive
                              ? pdfCategoryMeta[filterValue].accent
                              : "#5e7492",
                            boxShadow: isActive
                              ? `0 14px 28px -18px ${pdfCategoryMeta[filterValue].accent}, 0 0 0 2px ${pdfCategoryMeta[filterValue].accent}2a`
                              : "0 8px 18px -18px rgba(32,50,79,0.16)",
                          }}
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{
                              backgroundColor: isActive
                                ? pdfCategoryMeta[filterValue].accent
                                : `${pdfCategoryMeta[filterValue].accent}88`,
                            }}
                          />
                          {pdfCategoryMeta[filterValue].label}
                        </button>
                      );
                    })}
                  </div>

                  <div
                    ref={pdfCarouselRef}
                    onScroll={syncActivePdfCard}
                    className="-mx-1 mt-4 flex gap-2.5 overflow-x-auto px-[10%] py-4 [scrollbar-width:none] snap-x snap-mandatory [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:py-0 lg:grid-cols-3 lg:gap-5 xl:grid-cols-4"
                  >
                    {filteredPdfCards.map((card, index) => {
                      const isSelected = allSelectedPdfIds.includes(card.id);
                      const isActiveCard = activePdfCardId === card.id;
                      const coverflowStyle = getPdfCardTransform(card.id);
                      const parallaxStyle = getPdfCardParallax(card.id);
                      const hasPreviewImage = Boolean(card.previewImagePath);

                      return (
                        <button
                          key={card.id}
                          ref={(node) => {
                            pdfCardRefs.current[index] = node;
                          }}
                          type="button"
                          onClick={() => handlePdfToggle(card.id)}
                          aria-pressed={isSelected}
                          aria-label={`${card.shortTitle} - ${card.priceLabel}`}
                          className={`relative w-[78%] max-w-[14.25rem] shrink-0 snap-center overflow-hidden rounded-[26px] border text-left shadow-[0_18px_40px_-28px_rgba(32,50,79,0.22)] transition-[transform,opacity,box-shadow,border-color,filter] duration-300 sm:w-auto sm:max-w-none sm:min-w-0 sm:shrink sm:snap-start lg:min-h-[23rem] lg:rounded-[30px] ${
                            isActiveCard
                              ? "shadow-[0_28px_54px_-32px_rgba(32,50,79,0.3)]"
                              : "border-white/80"
                          }`}
                          style={{
                            backgroundColor:
                              hasPreviewImage && !isSelected
                                ? "#ffffff"
                                : isSelected
                                  ? selectedPdfTone
                                  : card.tone,
                            borderColor: isActiveCard
                              ? isSelected
                                ? `${selectedPdfAccent}cc`
                                : `${card.accent}66`
                              : isSelected
                                ? `${selectedPdfAccent}a8`
                                : undefined,
                            boxShadow:
                              isActiveCard
                                ? isSelected
                                  ? `0 0 0 2px ${selectedPdfAccent}55, 0 18px 26px -20px rgba(255,255,255,0.72), 0 42px 62px -36px ${selectedPdfAccent}66, 0 22px 44px -34px rgba(32,50,79,0.24)`
                                  : `0 0 0 1.5px ${card.accent}40, 0 18px 26px -20px rgba(255,255,255,0.72), 0 42px 62px -36px ${card.accent}55, 0 22px 44px -34px rgba(32,50,79,0.24)`
                                : isSelected
                                  ? `0 0 0 2px ${selectedPdfAccent}35, 0 20px 42px -30px ${selectedPdfAccent}44`
                                  : undefined,
                            transform: coverflowStyle.transform,
                            opacity: coverflowStyle.opacity,
                            zIndex: coverflowStyle.zIndex,
                            filter: coverflowStyle.filter,
                          }}
                        >
                          {hasPreviewImage ? (
                            <>
                              <div
                                className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                                style={{
                                  backgroundImage: `url("${card.previewImagePath}")`,
                                }}
                              />
                              <div
                                className="absolute inset-0"
                                style={{
                                  background:
                                    "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 38%, rgba(24,39,58,0.12) 100%)",
                                }}
                              />
                            </>
                          ) : null}
                          <div
                            className="pointer-events-none absolute inset-x-6 -bottom-6 h-10 rounded-full blur-2xl"
                            style={{
                              background: isActiveCard
                                ? `radial-gradient(circle, ${card.accent}3d 0%, rgba(255,255,255,0) 72%)`
                                : "transparent",
                              opacity: isActiveCard ? 1 : 0,
                            }}
                          />
                          {!hasPreviewImage ? (
                            <>
                              <div
                                className="pointer-events-none absolute inset-x-3 top-0 h-24 rounded-b-[22px] opacity-90 blur-[2px]"
                                style={{
                                  background: `linear-gradient(180deg, ${card.accent}22 0%, rgba(255,255,255,0) 100%)`,
                                }}
                              />
                              <div
                                className="pointer-events-none absolute -left-[16%] top-3 h-28 w-24 rotate-[18deg] rounded-full blur-2xl"
                                style={{
                                  background: `linear-gradient(180deg, rgba(255,255,255,${parallaxStyle.highlightOpacity}) 0%, rgba(255,255,255,0) 100%)`,
                                  opacity: isActiveCard ? 1 : 0.72,
                                }}
                              />
                              <div
                                className="pointer-events-none absolute inset-x-0 top-0 h-px"
                                style={{
                                  background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, ${card.accent}55 50%, rgba(255,255,255,0) 100%)`,
                                }}
                              />
                            </>
                          ) : null}
                          <div
                            className={`relative flex items-start justify-between gap-2 ${
                              hasPreviewImage ? "min-h-[19.5rem] p-3" : "px-3 pb-3 pt-3"
                            }`}
                          >
                            <div className="max-w-[78%]">
                              <span
                                className="inline-flex rounded-full border border-white/80 bg-white/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#6f84a1] shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-sm transition-transform duration-300 lg:hidden"
                                style={{ transform: parallaxStyle.badgeTransform }}
                              >
                                {copy.pdfBadge}
                              </span>
                              {hasPreviewImage ? (
                                <>
                                  <span className="sr-only">{card.shortTitle}</span>
                                  <div
                                    className="mt-3 hidden min-h-[56px] sm:block lg:mt-0 lg:min-h-[3.5rem]"
                                    style={{ transform: parallaxStyle.titleTransform }}
                                  >
                                    <h3 className="text-[0.96rem] font-semibold leading-[1.05] tracking-[-0.05em] text-[#233750] [font-family:var(--font-outfit)] lg:text-[1.08rem] lg:leading-[1.1]">
                                      {card.shortTitle}
                                    </h3>
                                    <div className="mt-1">
                                      {renderPdfCurriculumArea(card.curriculumArea, card.accent)}
                                    </div>
                                  </div>
                                </>
                              ) : (
                                <div
                                  className="mt-3 min-h-[56px] lg:mt-0 lg:min-h-[3.5rem]"
                                  style={{ transform: parallaxStyle.titleTransform }}
                                >
                                  <h3 className="text-[0.96rem] font-semibold leading-[1.05] tracking-[-0.05em] text-[#233750] [font-family:var(--font-outfit)] lg:text-[1.08rem] lg:leading-[1.1]">
                                    {card.shortTitle}
                                  </h3>
                                  <div className="mt-1">
                                    {renderPdfCurriculumArea(card.curriculumArea, card.accent)}
                                  </div>
                                </div>
                              )}
                            </div>
                            <span
                              className={`mt-0.5 inline-flex h-8 min-w-8 items-center justify-center rounded-full border px-0 text-[11px] font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-sm lg:min-w-[6rem] lg:px-3 ${
                                isSelected
                                  ? "border-transparent"
                                  : "border-white/70 bg-white/82 text-[#6c84a2]"
                              }`}
                              style={
                                isSelected
                                  ? {
                                      backgroundColor: `${selectedPdfAccent}18`,
                                      color: selectedPdfAccent,
                                      boxShadow: `0 10px 24px -18px ${selectedPdfAccent}88`,
                                    }
                                  : undefined
                              }
                            >
                              {isSelected ? <Check className="h-3.5 w-3.5 lg:hidden" /> : <span className="lg:hidden">+</span>}
                              <span className="hidden lg:inline">
                                {isSelected
                                  ? language === "sr"
                                    ? "Odabrano"
                                    : "Selected"
                                  : language === "sr"
                                    ? "Dodaj"
                                    : "Add"}
                              </span>
                            </span>
                          </div>
                          {hasPreviewImage ? (
                            <>
                              <div className="absolute inset-x-3 bottom-3 flex items-end justify-end gap-2 sm:hidden">
                                <span
                                  className="inline-flex min-h-9 items-center rounded-full border border-white/80 bg-white/92 px-3.5 text-[1rem] font-semibold text-[#233750] shadow-[0_10px_24px_-20px_rgba(32,50,79,0.35)] backdrop-blur-sm transition-transform duration-300"
                                  style={{
                                    boxShadow: isSelected
                                      ? `0 12px 28px -22px ${card.accent}99`
                                      : undefined,
                                    transform: parallaxStyle.priceTransform,
                                  }}
                                >
                                  {card.priceLabel}
                                </span>
                              </div>
                              <p className="relative hidden min-h-[62px] px-3 pt-2 line-clamp-3 text-[12px] leading-5 text-[#5f7390] sm:block lg:min-h-[4.8rem] lg:text-[13px] lg:leading-6">
                                {card.description}
                              </p>
                              <div className="relative mt-3 hidden items-end justify-end gap-2 px-3 pb-3 sm:flex">
                                <span
                                  className="inline-flex min-h-9 items-center rounded-full border border-white/80 bg-white/92 px-3.5 text-[1rem] font-semibold text-[#233750] shadow-[0_10px_24px_-20px_rgba(32,50,79,0.35)] backdrop-blur-sm transition-transform duration-300"
                                  style={{
                                    boxShadow: isSelected
                                      ? `0 12px 28px -22px ${card.accent}99`
                                      : undefined,
                                    transform: parallaxStyle.priceTransform,
                                  }}
                                >
                                  {card.priceLabel}
                                </span>
                              </div>
                            </>
                          ) : (
                            <>
                              <p className="relative min-h-[62px] px-3 pt-2 line-clamp-3 text-[12px] leading-5 text-[#5f7390] lg:min-h-[4.8rem] lg:text-[13px] lg:leading-6">
                                {card.description}
                              </p>
                              <div className="relative mt-3 flex items-end justify-end gap-2 px-3 pb-3">
                                <span
                                  className="inline-flex min-h-9 items-center rounded-full border border-white/80 bg-white/84 px-3.5 text-[1rem] font-semibold text-[#233750] shadow-[0_10px_24px_-20px_rgba(32,50,79,0.35)] backdrop-blur-sm transition-transform duration-300"
                                  style={{
                                    boxShadow: isSelected
                                      ? `0 12px 28px -22px ${card.accent}99`
                                      : undefined,
                                    transform: parallaxStyle.priceTransform,
                                  }}
                                >
                                  {card.priceLabel}
                                </span>
                              </div>
                            </>
                          )}
                        </button>
                      )})}
                  </div>

                  <div className="mt-1 flex items-center justify-center gap-2 sm:hidden">
                    {filteredPdfCards.map((card) => {
                      const isActive = card.id === activePdfCardId;

                      return (
                        <button
                          key={`pdf-dot-${card.id}`}
                          type="button"
                          aria-label={`Prikazi karticu ${getPdfDisplayTitle(card.title)}`}
                          onClick={() => focusPdfCard(card.id)}
                          className={`rounded-full transition-all duration-300 ${
                            isActive ? "w-6 h-2.5" : "h-2.5 w-2.5"
                          }`}
                          style={{
                            backgroundColor: isActive ? card.accent : "rgba(145,163,187,0.26)",
                            boxShadow: isActive ? `0 8px 18px -12px ${card.accent}` : undefined,
                          }}
                        />
                      );
                    })}
                  </div>

                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={continuePdfToForm}
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-white/80 bg-[linear-gradient(135deg,#f3a8c2,#ea95b3)] px-4.5 text-[0.92rem] font-semibold text-white shadow-[0_12px_24px_-18px_rgba(236,149,179,0.5)] backdrop-blur-sm"
                    >
                      {copy.pdfOrderButton}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </section>
              </Reveal>

              <Reveal delay={0.11}>
                <section
                  id="kontakt"
                  className="landing-anchor hidden rounded-[28px] border border-white/85 bg-[linear-gradient(180deg,rgba(255,255,255,0.99),rgba(246,250,255,0.965))] px-5 py-6 shadow-[0_24px_52px_-38px_rgba(32,50,79,0.18)] lg:mx-auto lg:block lg:max-w-[88rem] lg:px-7 lg:py-8"
                >
                  <div className="mx-auto mb-10 max-w-[48rem] text-center">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#91a3bb]">
                      {language === "sr" ? "Pitaj nas" : "Ask us"}
                    </p>
                    <h2 className="mt-2 text-[1.72rem] leading-[1.02] font-semibold tracking-[-0.055em] text-[#233750] [font-family:var(--font-outfit)] lg:text-[2.28rem]">
                      {language === "sr" ? "Pitaj nas" : "Ask us"}
                    </h2>
                    <p className="mx-auto mt-3 max-w-[42rem] text-[0.98rem] leading-7 text-[#677b95]">
                      {language === "sr"
                        ? "Sve važne informacije, brzi linkovi i načini da stupiš u kontakt nalaze se na jednom mestu."
                        : "All important links and contact details are grouped here in one clear footer section."}
                    </p>
                  </div>

                  <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(11rem,0.8fr)_minmax(14rem,0.9fr)_minmax(12rem,0.8fr)]">
                    <div>
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 overflow-hidden rounded-[16px] border border-white/80 bg-white/90 shadow-[0_14px_28px_-22px_rgba(32,50,79,0.18)]">
                          <Image
                            src={logoUrl}
                            alt={`${content.brand.name} logo`}
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        </div>
                        <h2 className="text-[1.3rem] font-semibold tracking-[-0.04em] text-[#233750] [font-family:var(--font-outfit)]">
                          {content.brand.name}
                        </h2>
                      </div>
                      <p className="mt-4 max-w-[30rem] text-[1rem] leading-8 text-[#607693]">
                        {language === "sr"
                          ? "Pažljivo osmišljeni edukativni materijali."
                          : "A warm and structured school-readiness program with workbooks and extra materials for home use."}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#233750]">
                        {language === "sr" ? "Brzi linkovi" : "Quick links"}
                      </p>
                      <div className="mt-4 grid gap-3 text-[1rem] text-[#607693]">
                        <a href="#o-programu">O programu</a>
                        <a href="#sveske">Sveske</a>
                        <a href="#porucivanje">Poručivanje</a>
                      </div>
                    </div>

                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#233750]">
                        {language === "sr" ? "Kontakt" : "Contact"}
                      </p>
                      <div className="mt-4 grid gap-3 text-[1rem] text-[#607693]">
                        <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
                        {instagramUrl ? (
                          <a
                            href={instagramUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2"
                          >
                            <InstagramIcon className="h-4 w-4" />
                            {content.brand.instagramLabel}
                          </a>
                        ) : null}
                        <a href="#pocetna">{language === "sr" ? "Nazad na vrh" : "Back to top"}</a>
                      </div>
                    </div>

                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#233750]">
                        {language === "sr" ? "Izrada sajta" : "Site by"}
                      </p>
                      <div className="mt-4 grid gap-3 text-[1rem] text-[#607693]">
                        <a
                          href={siteConfig.studioBookingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-[#233750]"
                        >
                          studiobooking.com
                        </a>
                        <p>
                          {language === "sr"
                            ? "Websajt izradio studiobooking.com."
                            : "Website built by studiobooking.com."}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 border-t border-[rgba(187,202,226,0.35)] pt-5 text-sm text-[#7085a0]">
                    {language === "sr"
                      ? `Copyright ${new Date().getFullYear()} Olovkom i srcem. Sva prava zadržana.`
                      : `Copyright ${new Date().getFullYear()} Olovkom i srcem. All rights reserved.`}
                  </div>
                </section>
              </Reveal>

              <div className="flex flex-col items-center justify-center gap-2 pt-1 text-sm text-[#7085a0] lg:hidden">
                <a href={`mailto:${siteConfig.email}`} className="inline-flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  {siteConfig.email}
                </a>
                <a
                  href={siteConfig.studioBookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[12px] font-medium text-[#8aa0bc] transition hover:text-[#5f7899]"
                >
                  Web dizajn i izrada: <span className="font-semibold">studiobooking.com</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

    </main>
  );
}
