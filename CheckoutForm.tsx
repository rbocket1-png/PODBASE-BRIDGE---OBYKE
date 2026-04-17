import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import os from 'os';
import dns from 'dns';

// Fix for Node 17+ preferring IPv6 which can cause "fetch failed" in some containers
if (dns.setDefaultResultOrder) {
  dns.setDefaultResultOrder('ipv4first');
}

const app = express();

app.use(cors());
app.use(express.json());

// ES Module fix for __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Use /tmp for Vercel/Serverless compatibility
// On local, we can use a local folder, but /tmp is safer for the crash issue.
const isProduction = process.env.NODE_ENV === 'production';
const uploadsDir = isProduction ? path.join(os.tmpdir(), 'uploads') : path.join(__dirname, '../uploads');

// Ensure uploads directory exists (Lazy creation or safe creation)
try {
    if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
    }
} catch (err) {
    console.warn('Could not create uploads directory on startup (might be read-only):', err);
}

// Serve static files from uploads directory
app.use('/uploads', express.static(uploadsDir));

// --- API ROUTES ---

// 1. Shopify Proxy
app.get('/api/shopify/orders', async (req, res) => {
  const shop = process.env.SHOPIFY_SHOP_DOMAIN;
  const token = process.env.SHOPIFY_ACCESS_TOKEN;
  
  if (!shop || !token) {
    return res.status(500).json({ error: 'Shopify credentials missing in .env' });
  }

  try {
    const response = await fetch(`https://${shop}/admin/api/2024-01/orders.json?status=open&fulfillment_status=unfulfilled&limit=100`, {
      headers: {
        'X-Shopify-Access-Token': token,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Shopify Error:', errorText);
      return res.status(response.status).json({ 
        error: 'Shopify API Error', 
        details: `Impossible de se connecter à Shopify. Vérifiez votre token (shpat_...) et les permissions (read_orders). Erreur: ${errorText}` 
      });
    }

    const data = await response.json();
    res.json(data);
  } catch (error: any) {
    console.error('Shopify Fetch Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// 2. Podbase Proxy
app.get('/api/podbase/catalog', async (req, res) => {
  const apiKey = process.env.PODBASE_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'Podbase API Key missing in .env' });
  }

  try {
    const endpoints = [
        'https://open-api.podbase.com/catalog',
        'https://open-api.podbase.com/catalog/',
        'https://open-api.podbase.com/api/v1/catalog',
        'https://open-api.podbase.com/v1/catalog'
    ];

    let lastError;
    let successResponse;

    for (const url of endpoints) {
        try {
            console.log(`Trying Podbase Catalog API: ${url}`);
            const response = await fetch(url, {
                headers: {
                    'x-api-key': apiKey,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                successResponse = await response.json();
                break;
            } else {
                const text = await response.text();
                console.warn(`Failed ${url}: ${response.status} ${text.substring(0, 100)}`);
                lastError = { status: response.status, details: text };
                if (response.status !== 404) break;
            }
        } catch (err: any) {
            console.warn(`Network Error ${url}: ${err.message}`);
            lastError = { status: 500, details: err.message };
        }
    }

    if (successResponse) {
        return res.json(successResponse);
    }

    if (lastError) {
        console.warn('Podbase API failed, returning mock catalog for demo purposes.');
        return res.json([
            {
            id: 'prod_iphone_hard',
            title: 'Coque Rigide iPhone (Demo)',
            variants: [
                { id: 'var_i14', title: 'iPhone 14', sku: 'IP14-H' },
                { id: 'var_i15', title: 'iPhone 15', sku: 'IP15-H' }
            ]
            }
        ]);
    }
  } catch (error: any) {
    console.error('Podbase Catalog Error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/podbase/orders', async (req, res) => {
  const apiKey = process.env.PODBASE_API_KEY;
  const orderData = req.body;

  if (!apiKey) {
    return res.status(500).json({ error: 'Podbase API Key missing in .env' });
  }

  try {
    // List of potential API endpoints to try
    const endpoints = [
        'https://open-api.podbase.com/orders',
        'https://open-api.podbase.com/orders/',
        'https://open-api.podbase.com/api/v1/orders',
        'https://open-api.podbase.com/v1/orders'
    ];

    let lastError;
    let successResponse;

    for (const url of endpoints) {
        try {
            console.log(`Trying Podbase API: ${url}`);
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'x-api-key': apiKey,
                    'Content-Type': 'application/json',
                    'User-Agent': 'PodbaseBridge/1.0'
                },
                body: JSON.stringify(orderData)
            });

            if (response.ok) {
                successResponse = await response.json();
                break; // Success!
            } else {
                const text = await response.text();
                console.warn(`Failed ${url}: ${response.status} ${text.substring(0, 100)}`);
                lastError = { status: response.status, details: text };
                
                // If it's not a 404, it might be a real error (like 400 Bad Request), so stop trying other URLs
                if (response.status !== 404) {
                    break;
                }
            }
        } catch (err: any) {
            console.warn(`Network Error ${url}: ${err.message}`);
            lastError = { status: 500, details: err.message, cause: err.cause };
        }
    }

    if (successResponse) {
        return res.json(successResponse);
    }

    // If we get here, all attempts failed
    console.error('All Podbase API endpoints failed.');
    res.status(lastError?.status || 500).json({ 
        error: 'Podbase Order Failed', 
        details: lastError?.details || 'Unknown error',
        lastAttempt: lastError 
    });

  } catch (error: any) {
    console.error('Podbase Order Network Error:', error);
    
    // Extract detailed cause if available
    const cause = error.cause ? JSON.stringify(error.cause, Object.getOwnPropertyNames(error.cause)) : 'Unknown cause';
    const code = error.code || 'NoCode';
    
    res.status(500).json({ 
        error: `Network Error: ${error.message}`, 
        details: `Code: ${code}, Cause: ${cause}` 
    });
  }
});

// 2c. Podbase List Orders Proxy
app.get('/api/podbase/orders', async (req, res) => {
    const apiKey = process.env.PODBASE_API_KEY;
    const { limit = 100, page = 1 } = req.query;
  
    if (!apiKey) {
      return res.status(500).json({ error: 'Podbase API Key missing in .env' });
    }
  
    try {
      const endpoints = [
          `https://open-api.podbase.com/orders?limit=${limit}&page=${page}`,
          `https://open-api.podbase.com/api/v1/orders?limit=${limit}&page=${page}`,
          `https://open-api.podbase.com/v1/orders?limit=${limit}&page=${page}`
      ];
  
      let lastError;
      let successResponse;
  
      for (const url of endpoints) {
          try {
              console.log(`Listing Podbase Orders: ${url}`);
              const response = await fetch(url, {
                  headers: {
                      'x-api-key': apiKey,
                      'Content-Type': 'application/json'
                  }
              });
  
              if (response.ok) {
                  successResponse = await response.json();
                  break;
              } else {
                  const text = await response.text();
                  lastError = { status: response.status, details: text };
                  if (response.status !== 404) break;
              }
          } catch (err: any) {
              lastError = { status: 500, details: err.message };
          }
      }
  
      if (successResponse) {
          return res.json(successResponse);
      }
  
      res.status(lastError?.status || 500).json({ 
          error: 'Podbase Order List Failed', 
          details: lastError?.details || 'Unknown error' 
      });
  
    } catch (error: any) {
      console.error('Podbase List Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

// 2b. Podbase Get Order Proxy
app.get('/api/podbase/orders/:id', async (req, res) => {
    const apiKey = process.env.PODBASE_API_KEY;
    const { id } = req.params;
  
    if (!apiKey) {
      return res.status(500).json({ error: 'Podbase API Key missing in .env' });
    }
  
    try {
      const endpoints = [
          `https://open-api.podbase.com/orders/${id}`,
          `https://open-api.podbase.com/api/v1/orders/${id}`,
          `https://open-api.podbase.com/v1/orders/${id}`
      ];
  
      let lastError;
      let successResponse;
  
      for (const url of endpoints) {
          try {
              console.log(`Fetching Podbase Order: ${url}`);
              const response = await fetch(url, {
                  headers: {
                      'x-api-key': apiKey,
                      'Content-Type': 'application/json'
                  }
              });
  
              if (response.ok) {
                  successResponse = await response.json();
                  break;
              } else {
                  const text = await response.text();
                  lastError = { status: response.status, details: text };
                  if (response.status !== 404) break;
              }
          } catch (err: any) {
              lastError = { status: 500, details: err.message };
          }
      }
  
      if (successResponse) {
          return res.json(successResponse);
      }
  
      res.status(lastError?.status || 500).json({ 
          error: 'Podbase Order Fetch Failed', 
          details: lastError?.details || 'Unknown error' 
      });
  
    } catch (error: any) {
      console.error('Podbase Fetch Error:', error);
      res.status(500).json({ error: error.message });
    }
  });

// 5. Image Proxy (Stream processed image directly)
// We add /image.png to the path to satisfy strict URL validators that check for extensions
app.get('/api/image-proxy/image.png', async (req, res) => {
  const { url } = req.query;

  if (!url || typeof url !== 'string') {
    return res.status(400).send('Missing url parameter');
  }

  try {
    // Download image
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Failed to fetch image: ${response.statusText}`);
    
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Process with Sharp (Resize/Crop)
    // We output as PNG directly to the response stream
    const processedImageBuffer = await sharp(buffer)
      .resize(2000, 3400, {
        fit: 'cover',
        position: 'center'
      })
      .png()
      .toBuffer();

    res.set('Content-Type', 'image/png');
    res.set('Cache-Control', 'public, max-age=86400'); // Cache for 24h
    res.send(processedImageBuffer);

  } catch (error: any) {
    console.error('Image Proxy Error:', error);
    res.status(500).send(`Image Error: ${error.message}`);
  }
});

// Legacy endpoint wrapper (returns the proxy URL instead of a file URL)
app.post('/api/process-image', async (req, res) => {
  const { imageUrl, orderId } = req.body;

  if (!imageUrl) {
    return res.status(400).json({ error: 'Missing imageUrl' });
  }

  // OPTIMIZATION: Use wsrv.nl (images.weserv.nl) as a reliable, public image proxy/resizer.
  // This solves multiple issues:
  // 1. Ensures the URL is public and accessible by Podbase (bypassing local/preview auth).
  // 2. Handles resizing (2000x3400) and cropping (cover).
  // 3. Forces output to PNG (required by Podbase if original is WebP/HEIC).
  // 4. Removes query parameters from the filename to satisfy strict validators.
  
  try {
      // Clean the source URL (remove existing query params to avoid confusion)
      const sourceUrl = new URL(imageUrl);
      // We keep the query params for Shopify as they might contain the version (?v=...) which is important for caching
      // but wsrv.nl handles encoded URLs correctly.
      
      const wsrvUrl = new URL('https://wsrv.nl/');
      wsrvUrl.searchParams.set('url', imageUrl);
      wsrvUrl.searchParams.set('w', '2000');
      wsrvUrl.searchParams.set('h', '3400');
      wsrvUrl.searchParams.set('fit', 'cover');
      wsrvUrl.searchParams.set('a', 'center'); // Alignment
      wsrvUrl.searchParams.set('output', 'png'); // Force PNG
      wsrvUrl.searchParams.set('q', '85'); // Quality
      wsrvUrl.searchParams.set('n', '-1'); // No limit on resolution

      // We append &.png to the end of the string representation to trick Podbase's strict regex validator
      // if it checks for file extensions at the end of the URL.
      const finalUrl = wsrvUrl.toString() + '&.png';

      return res.json({ url: finalUrl });

  } catch (e) {
      console.error('Error generating wsrv.nl URL:', e);
      // Fallback to original if something goes wrong (unlikely)
      return res.json({ url: imageUrl });
  }
});

// 6. Shopify Fulfillment
app.post('/api/shopify/fulfill', async (req, res) => {
  const { orderId, trackingNumber, trackingUrl, lineItemIds } = req.body;
  const shop = process.env.SHOPIFY_SHOP_DOMAIN;
  const token = process.env.SHOPIFY_ACCESS_TOKEN;
  
  if (!shop || !token) {
    return res.status(500).json({ error: 'Shopify credentials missing' });
  }

  try {
    // 1. Get Fulfillment Order ID (Required for 2024 API)
    const fulfillmentOrdersUrl = `https://${shop}/admin/api/2024-01/orders/${orderId}/fulfillment_orders.json`;
    console.log(`Fetching fulfillment orders for ${orderId}: ${fulfillmentOrdersUrl}`);
    
    const fulfillmentOrdersResponse = await fetch(fulfillmentOrdersUrl, {
      headers: { 
          'X-Shopify-Access-Token': token,
          'Content-Type': 'application/json'
      }
    });
    
    if (!fulfillmentOrdersResponse.ok) {
        const errText = await fulfillmentOrdersResponse.text();
        console.error('Failed to fetch fulfillment orders:', errText);
        throw new Error(`Failed to fetch fulfillment orders: ${errText}`);
    }

    const fulfillmentData = await fulfillmentOrdersResponse.json();
    
    // Logic for Partial Fulfillment
    let lineItemsByFulfillmentOrder = [];

    if (lineItemIds && Array.isArray(lineItemIds) && lineItemIds.length > 0) {
        // Filter for specific line items
        const targetIds = new Set(lineItemIds.map(id => Number(id)));
        
        for (const fo of fulfillmentData.fulfillment_orders) {
            if (fo.status !== 'open' && fo.status !== 'in_progress') continue;

            const matchingItems = fo.line_items.filter((item: any) => targetIds.has(item.line_item_id));
            
            if (matchingItems.length > 0) {
                lineItemsByFulfillmentOrder.push({
                    fulfillment_order_id: fo.id,
                    fulfillment_order_line_items: matchingItems.map((item: any) => ({
                        id: item.id,
                        quantity: item.quantity // Fulfill full quantity of this line item
                    }))
                });
            }
        }
    } else {
        // Fallback: Fulfill everything in the first open fulfillment order (Legacy behavior)
        const fulfillmentOrder = fulfillmentData.fulfillment_orders?.find((fo: any) => fo.status === 'open');
        if (fulfillmentOrder) {
            lineItemsByFulfillmentOrder.push({
                fulfillment_order_id: fulfillmentOrder.id
            });
        }
    }

    if (lineItemsByFulfillmentOrder.length === 0) {
        console.warn('No open fulfillment order found for these items.');
        return res.json({ success: false, message: 'No open fulfillment orders found for the specified items. They might be already fulfilled.' });
    }

    // 2. Create Fulfillment
    const fulfillmentPayload = {
      fulfillment: {
        line_items_by_fulfillment_order: lineItemsByFulfillmentOrder,
        tracking_info: {
          number: trackingNumber,
          url: trackingUrl,
          company: 'Podbase'
        }
      }
    };

    const fulfillUrl = `https://${shop}/admin/api/2024-01/fulfillments.json`;
    console.log(`Creating fulfillment on ${fulfillUrl}`, JSON.stringify(fulfillmentPayload, null, 2));

    const fulfillResponse = await fetch(fulfillUrl, {
      method: 'POST',
      headers: {
        'X-Shopify-Access-Token': token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(fulfillmentPayload)
    });

    if (!fulfillResponse.ok) {
        const errorText = await fulfillResponse.text();
        console.error('Fulfillment creation failed:', errorText);
        throw new Error(`Fulfillment failed: ${errorText}`);
    }

    res.json({ success: true });

  } catch (error: any) {
    console.error('Shopify Fulfillment Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// 7. Shopify OAuth Helper (Dynamic)
app.post('/api/auth/shopify/login-dynamic', (req, res) => {
    const { shop, clientId, clientSecret } = req.body;
    
    if (!shop || !clientId || !clientSecret) {
        return res.status(400).json({ error: 'Missing shop, clientId, or clientSecret' });
    }

    const scopes = 'read_orders,write_orders,read_fulfillments,write_fulfillments,read_merchant_managed_fulfillment_orders,write_merchant_managed_fulfillment_orders';
    
    // Store credentials temporarily (in memory for this demo, or pass via state)
    // For statelessness, we'll encode them in the state param (encrypted in prod, base64 here for simplicity)
    const state = Buffer.from(JSON.stringify({ clientId, clientSecret })).toString('base64');

    const protocol = req.headers['x-forwarded-proto'] || 'https';
    const host = req.headers.host;
    const redirectUri = `${protocol}://${host}/api/auth/shopify/callback-dynamic`;

    const installUrl = `https://${shop}/admin/oauth/authorize?client_id=${clientId}&scope=${scopes}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}`;
    
    res.json({ url: installUrl });
});

app.get('/api/auth/shopify/callback-dynamic', async (req, res) => {
    const { code, shop, state } = req.query;

    if (!code || !shop || !state) {
        return res.status(400).send('Missing code, shop, or state');
    }

    try {
        // Decode credentials from state
        const { clientId, clientSecret } = JSON.parse(Buffer.from(state as string, 'base64').toString());

        const tokenResponse = await fetch(`https://${shop}/admin/oauth/access_token`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                client_id: clientId,
                client_secret: clientSecret,
                code
            })
        });

        const data = await tokenResponse.json();

        if (data.access_token) {
            res.send(`
                <html>
                    <body style="font-family: sans-serif; padding: 40px; text-align: center; background: #f0fdf4;">
                        <div style="max-width: 600px; margin: 0 auto; background: white; padding: 40px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                            <h1 style="color: #166534; margin-bottom: 20px;">✅ Connexion Réussie !</h1>
                            <p style="color: #374151; margin-bottom: 20px;">Le Token d'accès a été récupéré.</p>
                            
                            <div style="background: #f3f4f6; padding: 15px; border-radius: 6px; font-family: monospace; font-size: 18px; word-break: break-all; border: 1px solid #d1d5db; margin-bottom: 20px;">
                                ${data.access_token}
                            </div>

                            <p style="color: #ef4444; font-weight: bold;">⚠️ DERNIÈRE ÉTAPE :</p>
                            <p style="color: #374151;">Copiez ce token et collez-le dans votre fichier <code>.env</code> (variable <code>SHOPIFY_ACCESS_TOKEN</code>).</p>
                            <p style="font-size: 12px; color: #6b7280; margin-top: 20px;">(Si vous avez toujours l'erreur "Application not found", vérifiez que vous avez bien sélectionné "Distribution Personnalisée" pour cette boutique dans votre Tableau de Bord Partenaire).</p>
                        </div>
                    </body>
                </html>
            `);
        } else {
            res.status(500).json(data);
        }
    } catch (error: any) {
        console.error('OAuth Error:', error);
        res.status(500).send(`OAuth Error: ${error.message}`);
    }
});

export default app;
