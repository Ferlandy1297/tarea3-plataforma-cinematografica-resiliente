export type CatalogUpdate<
  T extends { id: string | number }
> = Partial<Omit<T, "id">>;

export type CatalogIdentity<
  T extends { id: string | number }
> = Pick<T, "id">;

export type CatalogProjection<
  T,
  K extends keyof T
> = Pick<T, K>;
