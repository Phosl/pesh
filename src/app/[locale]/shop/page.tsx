import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageIntro } from "@/components/page-intro";
import { ProductCard } from "@/features/shop/product-card";
import shopStyles from "@/features/shop/shop.module.scss";
import { getDictionary, isLocale } from "@/i18n";
import {
  areProductsIndexable,
  buildPageMetadata,
  getSeoCopy,
} from "@/lib/seo";
import { contentRepository } from "@/server/content";
import pageStyles from "@/styles/pages.module.scss";

interface ShopPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: ShopPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const [copy, products] = await Promise.all([
    Promise.resolve(getSeoCopy(locale).shop),
    contentRepository.listProducts(locale),
  ]);
  return buildPageMetadata({
    locale,
    pathname: "/shop",
    title: copy.title,
    description: copy.description,
    indexable: areProductsIndexable(products),
  });
}

export default async function ShopPage({ params }: ShopPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dictionary = getDictionary(locale);
  const products = await contentRepository.listProducts(locale);

  return (
    <div className={pageStyles.page}>
      <PageIntro eyebrow={dictionary.shop.eyebrow} title={dictionary.shop.title} intro={dictionary.shop.intro} />
      <aside className={shopStyles.notice} aria-label={dictionary.common.privatePreview}>
        <strong>{dictionary.common.privatePreview}</strong>
        <p>{dictionary.shop.demoNotice} {dictionary.shop.priceNotice}</p>
      </aside>
      <div className={shopStyles.grid}>
        {products.map((product, index) => (
          <ProductCard key={product.id} locale={locale} product={product} eager={index === 0} />
        ))}
      </div>
    </div>
  );
}
