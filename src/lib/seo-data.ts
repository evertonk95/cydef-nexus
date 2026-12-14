/**
 * Structured data builders (JSON-LD) — NEX-P2-04 (SEO técnico).
 * Organization + WebSite globais; BlogPosting nos artigos; Course nas páginas
 * de curso com ementa publicada. Nenhum dado inventado: sem ratings, sem
 * offers (preço sob consulta), sem sameAs (perfis sociais não confirmados).
 * Reference: https://schema.org
 */
import type { Lang } from "@/i18n";
import type { BlogPost } from "@/lib/blog/posts";
import { SITE_ORIGIN } from "@/lib/site";
import { areaSlugFor, slugFor, withTrailingSlash } from "@/lib/routes";

/** schema.org inLanguage: pt -> pt-BR; en/es são códigos válidos diretos. */
const htmlLang = (lang: Lang): string => (lang === "pt" ? "pt-BR" : lang);

export const orgLd = () => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_ORIGIN}/#org`,
  name: "CyDef",
  url: SITE_ORIGIN,
  logo: `${SITE_ORIGIN}/assets/cydef-icon.png`,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Boston Post Road East",
    addressLocality: "Boston",
    addressRegion: "Massachusetts",
    addressCountry: "US",
  },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    availableLanguage: ["en", "pt", "es"],
  },
});

export const webSiteLd = (lang: Lang) => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_ORIGIN}/#website`,
  url: SITE_ORIGIN,
  name: "CyDef",
  inLanguage: htmlLang(lang),
  publisher: { "@id": `${SITE_ORIGIN}/#org` },
});

/** Artigo do blog (URL canônica por idioma).
 *  Autor: posts com `authorRole` são de autor pessoa (ex.: Everton Nascimento,
 *  decisão 09/2026) — schema Person + afiliação CyDef. Posts sem `authorRole`
 *  seguem como Organization (padrão histórico "Equipe CyDef"). */
export const blogPostingLd = (post: BlogPost, lang: Lang) => ({
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  mainEntityOfPage: {
    "@type": "WebPage",
    "@id": `${SITE_ORIGIN}/${lang}/blog/${post.slug}`,
  },
  headline: post.title,
  description: post.excerpt,
  image: `${SITE_ORIGIN}${post.image}`,
  datePublished: post.dateISO,
  dateModified: post.dateISO,
  inLanguage: htmlLang(lang),
  url: `${SITE_ORIGIN}/${lang}/blog/${post.slug}`,
  author: post.authorRole
    ? {
        "@type": "Person",
        name: post.author,
        affiliation: { "@id": `${SITE_ORIGIN}/#org`, name: "CyDef" },
      }
    : {
        "@type": "Organization",
        "@id": `${SITE_ORIGIN}/#org`,
        name: "CyDef",
        url: SITE_ORIGIN,
      },
  publisher: {
    "@type": "Organization",
    "@id": `${SITE_ORIGIN}/#org`,
    name: "CyDef",
    url: SITE_ORIGIN,
  },
});

/** Curso da Academy com ementa publicada (sem offers/ratings inventados). */
export const courseLd = ({
  name,
  description,
  lang,
  courseId,
  price,
  hours,
  teachers = [],
}: {
  name: string;
  description: string;
  lang: Lang;
  courseId: string;
  /** Preço em centavos de real, só quando o curso está à venda (fase 14). */
  price?: number;
  /** Carga horária em horas. */
  hours?: number;
  teachers?: string[];
}) => {
  const url = `${SITE_ORIGIN}/${lang}/${areaSlugFor("courses", lang)}/${courseId}`;
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name,
    description,
    inLanguage: htmlLang(lang),
    url,
    provider: {
      "@type": "Organization",
      "@id": `${SITE_ORIGIN}/#org`,
      name: "CyDef",
      url: SITE_ORIGIN,
    },
    ...(price != null
      ? {
          offers: {
            "@type": "Offer",
            category: "Paid",
            price: (price / 100).toFixed(2),
            priceCurrency: "BRL",
            availability: "https://schema.org/InStock",
            url,
          },
        }
      : {}),
    ...(hours != null || teachers.length > 0
      ? {
          hasCourseInstance: {
            "@type": "CourseInstance",
            courseMode: "Online",
            ...(hours != null ? { courseWorkload: `PT${Math.round(Number(hours) * 60)}M` } : {}),
            ...(teachers.length > 0 ? { instructor: teachers.map((n) => ({ "@type": "Person", name: n })) } : {}),
          },
        }
      : {}),
  };
};

/** Serviços da CyDef Consulting (página de Consultoria). Um `Service` por
 *  serviço, com a CyDef como provedora. Sem offers (preço sob consulta), sem
 *  ratings e sem prazos: só nome, descrição e tipo do serviço. */
export const consultingServicesLd = (
  lang: Lang,
  services: { key: string; title: string; desc: string }[],
) => {
  const url = `${SITE_ORIGIN}${withTrailingSlash(`/${lang}/${slugFor("consulting", lang)}`)}`;
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    url,
    inLanguage: htmlLang(lang),
    itemListElement: services.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Service",
        "@id": `${url}#${s.key}`,
        name: s.title,
        description: s.desc,
        serviceType: s.title,
        provider: { "@id": `${SITE_ORIGIN}/#org` },
      },
    })),
  };
};

/** CyDef Inora (página comercial). `SoftwareApplication` com a CyDef como
 *  publicadora. Sem `offers` (preço sob consulta) e sem avaliações: só nome,
 *  descrição, categoria, plataforma e versão. */
export const inoraSoftwareLd = (lang: Lang, description: string) => {
  const url = `${SITE_ORIGIN}${withTrailingSlash(`/${lang}/${slugFor("inora", lang)}`)}`;
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${url}#software`,
    name: "CyDef Inora",
    url,
    description,
    inLanguage: htmlLang(lang),
    applicationCategory: "SecurityApplication",
    operatingSystem: "Linux (Docker)",
    softwareVersion: "1.0.0",
    publisher: { "@id": `${SITE_ORIGIN}/#org` },
  };
};
