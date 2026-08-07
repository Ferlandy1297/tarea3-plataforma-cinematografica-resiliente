import type {
  CatalogIdentity,
  CatalogProjection,
  CatalogUpdate
} from "../types/catalog.types.js";

export class DataCatalogManager<T extends { id: string | number }> {
  private readonly itemsById: Map<T["id"], T>;

  public constructor(initialItems: readonly T[] = []) {
    this.itemsById = new Map<T["id"], T>();
    this.addMany(initialItems);
  }

  public get size(): number {
    return this.itemsById.size;
  }

  public getAll(): T[] {
    return Array.from(this.itemsById.values(), (item: T) => ({ ...item }));
  }

  public getById(id: CatalogIdentity<T>["id"]): T | undefined {
    const item = this.itemsById.get(id);
    return item === undefined ? undefined : { ...item };
  }

  public add(item: T): T {
    // Politica definida: si el id ya existe, el registro se reemplaza completo.
    const storedItem: T = { ...item };
    this.itemsById.set(storedItem.id, storedItem);
    return { ...storedItem };
  }

  public addMany(items: readonly T[]): T[] {
    return items.map((item: T) => this.add(item));
  }

  public replaceAll(items: readonly T[]): void {
    this.itemsById.clear();
    this.addMany(items);
  }

  public remove(id: T["id"]): boolean {
    return this.itemsById.delete(id);
  }

  public filter(predicate: (item: Readonly<T>) => boolean): T[] {
    return this.getAll().filter((item: T) => predicate(item));
  }

  public findBy<K extends keyof T>(
    field: K,
    value: T[K]
  ): T[] {
    return this.filter((item: Readonly<T>) => item[field] === value);
  }

  public update(
    id: T["id"],
    changes: CatalogUpdate<T>
  ): T | undefined {
    const currentItem = this.itemsById.get(id);

    if (currentItem === undefined) {
      return undefined;
    }

    const updatedItem: T = {
      ...currentItem,
      ...changes,
      id: currentItem.id
    };
    this.itemsById.set(id, updatedItem);

    return { ...updatedItem };
  }

  public select<K extends keyof T>(
    keys: readonly K[]
  ): Array<CatalogProjection<T, K>> {
    return this.getAll().map((item: T) => {
      const projection: Partial<CatalogProjection<T, K>> = {};

      keys.forEach((key: K) => {
        projection[key] = item[key];
      });

      return projection as CatalogProjection<T, K>;
    });
  }
}
