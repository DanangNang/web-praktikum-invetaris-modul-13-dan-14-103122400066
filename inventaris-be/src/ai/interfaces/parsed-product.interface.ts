export interface ParsedProduct {
    name: string;
    sku?: string;
    price?: number;
    stock?: number;
    minStock?: number;
    categoryName?: string;
}