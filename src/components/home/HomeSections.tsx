import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { L } from "@/lib/lang";
import type { BlogPostMeta } from "@/lib/blog/posts";
import type { CursoMeta } from "@/lib/academy/catalogo-meta";
import { NIVEL_KEY } from "@/lib/academy/nivel-chave";
import { caminhoCurso } from "@/lib/academy/caminhos";
import { CONSULTING_ICONS, CONSULTING_KEYS } from "@/lib/consulting";

/**
 * Secoes da home alimentadas por dado real (issue #143).
 * Cada componente devolve null quando a fonte vem vazia, entao a secao some
 * sozinha quando nao ha conteudo publicado no idioma.
 */

const SectionHeading = ({
  id,
  title,
  lead,
  cta,
  href,
}: {
  id: string;
  title: string;
  lead: string;
  cta: string;
  href: string;
}) => (
  <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 px-6 md:px-10">
    <div>
      <h2 id={id} className="text-3xl md:text-4xl font-bold tracking-tighter text-white mb-2">
        {title}
      </h2>
      <p className="text-neutral-400 max-w-xl">{lead}</p>
    </div>
    <Link
      to={href}
      className="inline-flex items-center gap-2 text-sm font-medium text-orange-400 hover:text-orange-300 transition-colors duration-200"
    >
      {cta}
      <ArrowRight className="w-4 h-4" aria-hidden="true" />
    </Link>
  </div>
);

/** Serviços da Consultoria na home: cada card leva ao serviço na página. */
export const ConsultingSection = () => {
  const { t } = useTranslation();
  return (
    <section aria-labelledby="home-consultoria" className="mt-8 pt-16 pb-8 border-t border-white/5">
      <SectionHeading
        id="home-consultoria"
        title={t("home.consultingSectionTitle")}
        lead={t("home.consultingSectionLead")}
        cta={t("home.consultingSectionCta")}
        href={L("/consultoria")}
      />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 px-6 md:px-10">
        {CONSULTING_KEYS.map((key) => {
          const Icon = CONSULTING_ICONS[key];
          return (
            <Link
              key={key}
              to={L(`/consultoria#${key}`)}
              className="group flex items-start gap-4 bg-neutral-900 border border-white/10 rounded-2xl p-6 hover:border-orange-500/50 transition-colors duration-200"
            >
              <div className="w-11 h-11 shrink-0 rounded-lg bg-orange-500/10 flex items-center justify-center border border-orange-500/20">
                <Icon className="w-5 h-5 text-orange-400" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white mb-1 group-hover:text-orange-400 transition-colors">
                  {t(`consulting.items.${key}.title`)}
                </h3>
                <p className="text-sm text-neutral-400 leading-snug line-clamp-2">{t(`consulting.items.${key}.format`)}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export const PostsSection = ({ posts }: { posts: BlogPostMeta[] }) => {
  const { t } = useTranslation();
  if (posts.length === 0) return null;

  return (
    <section aria-labelledby="home-artigos" className="mt-8 pt-16 pb-8 border-t border-white/5">
      <SectionHeading
        id="home-artigos"
        title={t("home.blogSectionTitle")}
        lead={t("home.blogSectionLead")}
        cta={t("home.blogSectionCta")}
        href={L("/blog")}
      />
      <div className="grid md:grid-cols-3 gap-6 px-6 md:px-10">
        {posts.map((post) => (
          <Link
            key={post.slug}
            to={L(`/blog/${post.slug}`)}
            className="group bg-neutral-900 border border-white/10 rounded-2xl overflow-hidden hover:border-orange-500/50 transition-colors duration-200 flex flex-col"
          >
            <div className="aspect-[16/10] overflow-hidden bg-neutral-950">
              <img
                src={post.image}
                alt=""
                width={640}
                height={400}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
              />
            </div>
            <div className="p-6 flex flex-col gap-3 flex-1">
              <span className="text-xs font-medium text-neutral-500">{post.date}</span>
              <h3 className="text-lg font-semibold text-white leading-snug group-hover:text-orange-400 transition-colors duration-200">
                {post.title}
              </h3>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export const AcademySection = ({ courses }: { courses: CursoMeta[] }) => {
  const { t } = useTranslation();
  if (courses.length === 0) return null;

  return (
    <section aria-labelledby="home-academy" className="mt-8 pt-16 pb-8 border-t border-white/5">
      <SectionHeading
        id="home-academy"
        title={t("home.academySectionTitle")}
        lead={t("home.academySectionLead")}
        cta={t("home.academySectionCta")}
        href={L("/academy")}
      />
      <div className="grid md:grid-cols-3 gap-6 px-6 md:px-10">
        {courses.map((curso) => (
          <Link
            key={curso.slug}
            to={caminhoCurso(curso.slug)}
            className="group bg-neutral-900 border border-white/10 rounded-2xl p-6 hover:border-orange-500/50 transition-colors duration-200 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-orange-500/10 border border-orange-500/30 text-orange-400">
                {t(`academy.level.${NIVEL_KEY[curso.nivel]}`)}
              </span>
              {curso.carga_horaria_h != null ? (
                <span className="text-xs font-medium text-neutral-500">{Number(curso.carga_horaria_h)}h</span>
              ) : null}
            </div>
            <h3 className="text-lg font-semibold text-white leading-snug group-hover:text-orange-400 transition-colors duration-200">
              {curso.titulo}
            </h3>
          </Link>
        ))}
      </div>
    </section>
  );
};

export const LabsSection = ({ visible }: { visible: boolean }) => {
  const { t } = useTranslation();
  if (!visible) return null;

  return (
    <section aria-labelledby="home-labs" className="mt-8 pt-16 pb-24 border-t border-white/5">
      <div className="px-6 md:px-10">
        <h2 id="home-labs" className="text-3xl md:text-4xl font-bold tracking-tighter text-white mb-2">
          {t("home.labsSectionTitle")}
        </h2>
        <p className="text-neutral-400 max-w-xl mb-10">{t("home.labsSectionLead")}</p>
        <Link
          to={L("/labs")}
          className="group block bg-neutral-900 border border-white/10 rounded-3xl p-8 md:p-10 hover:border-orange-500/50 transition-colors duration-200"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="text-2xl font-bold text-white group-hover:text-orange-400 transition-colors duration-200">
                {t("labs.inoraName")}
              </h3>
              <p className="text-orange-400/90 text-sm font-medium mt-1">{t("labs.inoraRole")}</p>
            </div>
            <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider border bg-emerald-500/10 border-emerald-500/30 text-emerald-400">
              {t("labs.inoraState")}
            </span>
          </div>
          <p className="text-neutral-300 leading-relaxed line-clamp-3">{t("labs.inoraBody")}</p>
          <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-orange-400">
            {t("home.labsSectionCta")}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </span>
        </Link>
      </div>
    </section>
  );
};

export const PrinciplesSection = () => {
  const { t } = useTranslation();
  const principles = t("home.principles", { returnObjects: true }) as
    | { title: string; desc: string }[]
    | string;
  if (!Array.isArray(principles) || principles.length === 0) return null;

  return (
    <section aria-labelledby="home-principios" className="mt-8 pt-16 pb-24 border-t border-white/5">
      <div className="px-6 md:px-10">
        <h2 id="home-principios" className="text-3xl md:text-4xl font-bold tracking-tighter text-white mb-2">
          {t("home.principlesTitle")}
        </h2>
        <p className="text-neutral-400 max-w-xl mb-10">{t("home.principlesLead")}</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {principles.map((item, i) => (
            <div
              key={item.title}
              className="bg-neutral-900 border border-white/10 rounded-2xl p-6 hover:border-orange-500/40 transition-colors duration-200"
            >
              <span className="block text-xs font-semibold tracking-widest text-orange-400/80 mb-4">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="text-lg font-semibold text-white mb-2 leading-snug">{item.title}</h3>
              <p className="text-sm text-neutral-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
