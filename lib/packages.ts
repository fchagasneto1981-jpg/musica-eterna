export type PackageId = "essencial" | "premium" | "surpresa_completa" | "presente_completo";

export type PackageConfig = {
  id: PackageId;
  name: string;
  price: number;
  priceLabel: string;
  stylesCount: number;
  hasVideo: boolean;
};

export const PACKAGES: Record<PackageId, PackageConfig> = {
  essencial: {
    id: "essencial",
    name: "Essencial",
    price: 39.9,
    priceLabel: "R$ 39,90",
    stylesCount: 1,
    hasVideo: false
  },
  premium: {
    id: "premium",
    name: "Premium",
    price: 69.9,
    priceLabel: "R$ 69,90",
    stylesCount: 2,
    hasVideo: false
  },
  surpresa_completa: {
    id: "surpresa_completa",
    name: "Surpresa Completa",
    price: 99.9,
    priceLabel: "R$ 99,90",
    stylesCount: 3,
    hasVideo: false
  },
  presente_completo: {
    id: "presente_completo",
    name: "Presente Completo",
    price: 149.9,
    priceLabel: "R$ 149,90",
    stylesCount: 1,
    hasVideo: true
  }
};

export const packageOptions = Object.values(PACKAGES);

export function getPackage(packageId: string | null | undefined) {
  if (!packageId || !(packageId in PACKAGES)) return null;
  return PACKAGES[packageId as PackageId];
}

export function getPackageByName(packageName: string | null | undefined) {
  return packageOptions.find((item) => item.name === packageName) ?? null;
}
