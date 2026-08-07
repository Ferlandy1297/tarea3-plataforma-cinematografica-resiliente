export class DataCatalogManager {
    itemsById;
    constructor(initialItems = []) {
        this.itemsById = new Map();
        this.addMany(initialItems);
    }
    get size() {
        return this.itemsById.size;
    }
    getAll() {
        return Array.from(this.itemsById.values(), (item) => ({ ...item }));
    }
    getById(id) {
        const item = this.itemsById.get(id);
        return item === undefined ? undefined : { ...item };
    }
    add(item) {
        // Politica definida: si el id ya existe, el registro se reemplaza completo.
        const storedItem = { ...item };
        this.itemsById.set(storedItem.id, storedItem);
        return { ...storedItem };
    }
    addMany(items) {
        return items.map((item) => this.add(item));
    }
    replaceAll(items) {
        this.itemsById.clear();
        this.addMany(items);
    }
    remove(id) {
        return this.itemsById.delete(id);
    }
    filter(predicate) {
        return this.getAll().filter((item) => predicate(item));
    }
    findBy(field, value) {
        return this.filter((item) => item[field] === value);
    }
    update(id, changes) {
        const currentItem = this.itemsById.get(id);
        if (currentItem === undefined) {
            return undefined;
        }
        const updatedItem = {
            ...currentItem,
            ...changes,
            id: currentItem.id
        };
        this.itemsById.set(id, updatedItem);
        return { ...updatedItem };
    }
    select(keys) {
        return this.getAll().map((item) => {
            const projection = {};
            keys.forEach((key) => {
                projection[key] = item[key];
            });
            return projection;
        });
    }
}
//# sourceMappingURL=data-catalog.manager.js.map