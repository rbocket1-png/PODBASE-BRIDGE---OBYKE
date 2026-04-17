import { PodbaseOrder, PodbaseProduct } from '../types';

export const PodbaseService = {
  /**
   * Fetches the product catalog via local proxy.
   */
  getCatalog: async (): Promise<PodbaseProduct[]> => {
    try {
      const response = await fetch('/api/podbase/catalog');
      if (!response.ok) {
        throw new Error('Failed to fetch catalog');
      }
      return await response.json();
    } catch (error) {
      console.error('Catalog Fetch Error:', error);
      throw error;
    }
  },

  /**
   * Fetches recent orders from Podbase via local proxy.
   */
  getRecentOrders: async (limit: number = 100): Promise<any[]> => {
    try {
      const response = await fetch(`/api/podbase/orders?limit=${limit}`);
      if (!response.ok) {
        // If listing fails, we return empty array to not block the main flow
        console.warn('Failed to list Podbase orders');
        return [];
      }
      const data = await response.json();
      // Ensure we return an array (handle pagination wrapper if exists)
      return Array.isArray(data) ? data : (data.orders || data.items || []);
    } catch (error) {
      console.error('Recent Orders Fetch Error:', error);
      return [];
    }
  },

  /**
   * Tries to find an order by its External ID (Shopify ID).
   * Useful when listing all orders is not allowed.
   */
  findOrderByExternalId: async (externalId: string): Promise<any | null> => {
    try {
      // Try filtering endpoint if supported
      // Common patterns: ?externalId=... or ?external_id=... or ?ref=...
      const queries = [
          `externalId=${externalId}`,
          `external_id=${externalId}`,
          `ref=${externalId}`,
          `search=${externalId}`
      ];

      for (const q of queries) {
          const response = await fetch(`/api/podbase/orders?${q}`);
          if (response.ok) {
              const data = await response.json();
              const list = Array.isArray(data) ? data : (data.orders || data.items || []);
              // Strict check to ensure we found the right one
              const match = list.find((o: any) => o.externalOrderId === externalId || o.externalOrderId?.includes(externalId));
              if (match) return match;
          }
      }
      return null;
    } catch (error) {
      console.warn(`Failed to find order ${externalId}:`, error);
      return null;
    }
  },

  /**
   * Fetches an order from Podbase via local proxy.
   */
  getOrder: async (id: string): Promise<any> => {
    try {
      const response = await fetch(`/api/podbase/orders/${id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch order');
      }
      return await response.json();
    } catch (error) {
      console.error('Order Fetch Error:', error);
      throw error;
    }
  },

  /**
   * Submits an order to Podbase via local proxy.
   */
  createOrder: async (order: PodbaseOrder): Promise<any> => {
    console.log("Submitting Order to Podbase:", JSON.stringify(order, null, 2));

    const response = await fetch('/api/podbase/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(order)
    });

    if (!response.ok) {
        let errorMsg = 'Order failed';
        try {
            const err = await response.json();
            errorMsg = err.details || err.error || JSON.stringify(err);
        } catch (e) {
            // If JSON parse fails, it might be a text error (like "fetch failed" from backend)
            const text = await response.text();
            errorMsg = text || `HTTP ${response.status}`;
        }
        throw new Error(errorMsg);
    }
    return await response.json();
  }
};