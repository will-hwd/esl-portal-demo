/**
 * Simulated backend payload: nested article used to drive bindings.
 */
export interface Article {
  sku: string;
  name: string;
  price: {
    current: number;
    currency: string;
    was?: number;
  };
  product: {
    imageUrl: string;
    barcode: string;
  };
  dates: {
    updated: string;
  };
}

export const MOCK_ARTICLE: Article = {
  sku: "ESL-DEMO-001",
  name: "Organic Oats 500g",
  price: {
    current: 4.99,
    currency: "EUR",
    was: 6.49,
  },
  product: {
    imageUrl: "https://picsum.photos/seed/esl-demo/200/200",
    barcode: "5901234123457",
  },
  dates: {
    updated: "2026-04-25",
  },
};
