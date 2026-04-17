import React, { useState, useEffect } from 'react';
import { Settings, RefreshCw, Play, CheckCircle, XCircle, Box, AlertTriangle, Link as LinkIcon, Save, BookOpen, Database, Copy, Filter, Package, Key, ExternalLink, Search, LayoutDashboard, FileText, Activity, Info, ChevronRight, Menu, X } from 'lucide-react';
import { ShopifyService } from './services/shopifyService';
import { PodbaseService } from './services/podbaseService';
import { ImageProcessor } from './services/imageProcessor';
import { AppSettings, SkuMapping, ProcessLog, ShopifyOrder, PodbaseOrder, PodbaseProduct, OrderWithStatus } from './types';

// Default Settings (Placeholders)
const DEFAULT_SETTINGS: AppSettings = {
  shopifyDomain: '', // Now loaded from env but kept for mapping logic
  shopifyAccessToken: '', // Unused in UI
  podbaseApiKey: '', // Unused in UI
  mappings: [
    // iPhone
    { shopifySku: 'IP17-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-4EY-2LR-225P' },
    { shopifySku: 'IP17P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-4EY-2QM-227G' },
    { shopifySku: 'IP17PMAX-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-4EY-2FY-22AP' },
    { shopifySku: 'IP17A-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-4EY-2JW-226N' },
    { shopifySku: 'IP16-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-3ZV-26V-22NY' },
    { shopifySku: 'IP16P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-3ZV-2UD-2203' },
    { shopifySku: 'IP16PMAX-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-3ZV-2M7-22PN' },
    { shopifySku: 'IP16PLUS-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-3ZV-2CS-22QN' },
    { shopifySku: 'IP16E-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-47I-2I2-224V' },
    { shopifySku: 'IP15-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-3OP-2IF-223Q' },
    { shopifySku: 'IP15P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-3OP-2OX-224P' },
    { shopifySku: 'IP15PMAX-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-3OP-2GX-2256' },
    { shopifySku: 'IP15PLUS-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-3OP-254-226J' },
    { shopifySku: 'IP14-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-36-6CP-223G' },
    { shopifySku: 'IP14P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-36-SIX-2244' },
    { shopifySku: 'IP14PMAX-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-36-AYO-223J' },
    { shopifySku: 'IP14PLUS-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-36-DLI-22GL' },
    { shopifySku: 'IP13-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-30-KKQ-2235' },
    { shopifySku: 'IP13P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-30-LUJ-223F' },
    { shopifySku: 'IP13PMAX-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-30-PF4-22CZ' },
    { shopifySku: 'IP13M-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-30-ECB-22GD' },
    { shopifySku: 'IP12-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-MMC-22Y2' },
    { shopifySku: 'IP12P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-CJJ-225V' },
    { shopifySku: 'IP12PMAX-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-UWI-22LY' },
    { shopifySku: 'IP12M-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-28J-22X1' },
    { shopifySku: 'IP11-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-3TD-22GZ' },
    { shopifySku: 'IP11P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-69J-225C' },
    { shopifySku: 'IP11PMAX-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-3HK-22IE' },
    { shopifySku: 'IP2022SE-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-28J-22X1' },
    { shopifySku: 'IP2020SE-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-28J-22X1' },
    { shopifySku: 'IPX-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-CJV-2252' },
    { shopifySku: 'IPXR-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-FBF-22T1' },
    { shopifySku: 'IP7-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-3TD-22GZ' },
    { shopifySku: 'IP7PL-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-69J-225C' },
    
    // Samsung
    { shopifySku: 'S25-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-4EY-2HY-226E' },
    { shopifySku: 'S25P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-4EY-2UY-2264' },
    { shopifySku: 'S25U-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-4EY-2K8-223G' },
    { shopifySku: 'S25E-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-4EY-2NB-223Q' },
    { shopifySku: 'S24-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-3ZV-226-223B' },
    { shopifySku: 'S24P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-3ZV-27M-225G' },
    { shopifySku: 'S24U-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-3ZV-26K-223G' },
    { shopifySku: 'S24FE-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-3ZV-2M7-22PN' },
    { shopifySku: 'S23-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-30-226-224F' },
    { shopifySku: 'S23P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-30-27M-224H' },
    { shopifySku: 'S23U-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-30-26K-224E' },
    { shopifySku: 'S23FE-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-30-G73-217U' },
    { shopifySku: 'S22-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-30-867-226D' },
    { shopifySku: 'S22P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-30-CWS-2258' },
    { shopifySku: 'S22U-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-30-DCO-223X' },
    { shopifySku: 'S21-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-44P-224K' },
    { shopifySku: 'S21P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-7LC-220X' },
    { shopifySku: 'S21U-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-M3G-222F' },
    { shopifySku: 'S21Fe-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-AQI-2242' },
    { shopifySku: 'S20-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-3EY-2247' },
    { shopifySku: 'S20P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-4GR-224Z' },
    { shopifySku: 'S20U-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-4JG-2242' },
    { shopifySku: 'S20Fe-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-Y3U-224H' },
    { shopifySku: 'S10-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-JKQ-2242' },
    { shopifySku: 'S10E-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-AKY-2247' },
    { shopifySku: 'S10L-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-24Y-221E' },
    { shopifySku: 'S10PL-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-Y3U-224H' },
    { shopifySku: 'S8-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-FL-21S-22CP' },
    { shopifySku: 'SA73-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'SA72-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'SA71-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'SA56-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'SA55-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'SA54-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'SA53-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'SA52-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'SA51-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'SA35-A56-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'SA35-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-4EY-2NB-223Q' },
    { shopifySku: 'SA34-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-30-246-2213' },
    { shopifySku: 'SA33-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: 'PBV-30-24Y-220F' },
    { shopifySku: 'SA32-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'SA26-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'SA25-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'SA23-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'SA22-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'SA17-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'SA16-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'SA15-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'SA14-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'SA13-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'SA12-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'N20-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'N20U-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'N10-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'N10PL-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'N9-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'ZFP7-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'ZFP6-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'ZFP5-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'ZFP4-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'ZF3-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },

    // Xiaomi
    { shopifySku: 'XM15-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'XM15P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'X15U-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'XM14-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'XM14P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'X14U-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'X14T-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'X14TP-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'XM13-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'XM13P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'XM13L-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'X13T-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'X12-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'X12P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'X12T-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'XM11L-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'X11L-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'X11T-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'XRN14-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'XRN14P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'XRN14PP-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'XRN13-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'XRN13P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'XRN13PP-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'XRN12P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'XRN12PP-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'XRN11P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'XRN11PP-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'XRN11TP-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'XRN10P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },

    // Google Pixel
    { shopifySku: 'PIX10-10P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'PIX10PXL-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'PIX9-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'PIX9PXL-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'PIX9A-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'PIX8-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'PIX8A-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'PIX8P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'PIX7-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'PIX7A-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'PIX7P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'PIX6-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'PIX6A-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'PIX6P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },

    // OnePlus
    { shopifySku: 'OP13-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'OP12-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'OP11-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'OP10P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'OPAP-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'OP9-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'OP9P-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'OP8-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },

    // Others
    { shopifySku: 'HWP30-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'HWP30L-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' },
    { shopifySku: 'MTGP21-GL-T', podbaseProductId: 'PBP-FL-5D2-224T', podbaseVariantId: '' }
  ],
  filterKeywords: ['Coque Premium - Personnalisable'] // Updated filter
};

function App() {
  // Tabs: 'dashboard' | 'settings' | 'guide' | 'catalog'
  const [activeTab, setActiveTab] = useState('orders');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('appSettings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  // Data State
  const [orders, setOrders] = useState<OrderWithStatus[]>([]);
  const [catalog, setCatalog] = useState<PodbaseProduct[]>([]);
  const [logs, setLogs] = useState<ProcessLog[]>([]);
  const [isFetching, setIsFetching] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [imageOverrides, setImageOverrides] = useState<Record<string, string>>({});
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Save settings on change
  useEffect(() => {
    localStorage.setItem('appSettings', JSON.stringify(settings));
  }, [settings]);

  // --- ACTIONS ---

  const handleFetchOrders = async () => {
    setIsFetching(true);
    addLog('pending', 'Système', 'Récupération des commandes Shopify...');

    try {
        const fetchedOrders = await ShopifyService.fetchOrders();
        
        // 1. Fetch Recent Podbase Orders for Comparison
        addLog('pending', 'Système', 'Vérification des commandes existantes chez Podbase...');
        const existingPodbaseOrders = await PodbaseService.getRecentOrders(100); // Fetch last 100
        
        addLog('info', 'Système', `🔍 ${existingPodbaseOrders.length} commandes récupérées depuis Podbase.`);

        // Helper to find matching Podbase order
        const findPodbaseMatch = (shopifyOrder: ShopifyOrder) => {
            if (!existingPodbaseOrders || existingPodbaseOrders.length === 0) return null;
            
            const orderStr = shopifyOrder.order_number.toString();
            const shopifyName = `${shopifyOrder.shipping_address.first_name} ${shopifyOrder.shipping_address.last_name}`.toLowerCase().trim();
            
            return existingPodbaseOrders.find((pOrder: any) => {
                // 1. Check External ID (Priority)
                if (pOrder.externalOrderId && pOrder.externalOrderId.includes(orderStr)) {
                    return true;
                }
                
                // 2. Check Name Match (Fallback)
                // Try multiple fields where name might be stored
                let podbaseName = '';
                
                if (pOrder.buyerInfo?.name) {
                    podbaseName = pOrder.buyerInfo.name;
                } else if (pOrder.deliveryAddress?.name) { // Sometimes in deliveryAddress
                    podbaseName = pOrder.deliveryAddress.name;
                } else if (pOrder.shippingAddress?.firstName && pOrder.shippingAddress?.lastName) {
                    podbaseName = `${pOrder.shippingAddress.firstName} ${pOrder.shippingAddress.lastName}`;
                } else if (pOrder.recipientName) {
                    podbaseName = pOrder.recipientName;
                }

                if (podbaseName && podbaseName.toLowerCase().trim() === shopifyName) {
                    return true;
                }
                
                return false;
            });
        };

        // Filter: Keep only orders with keywords in title OR mapped SKUs
        const filteredOrders = fetchedOrders.reduce((acc: ShopifyOrder[], order) => {
            const validItems = order.line_items.filter(item => {
                const title = (item.title || '').toLowerCase();
                const isPremium = title.includes('premium');
                const isCustomizable = title.includes('personnalisable');
                
                // Exclude premium cases that are not customizable
                if (isPremium && !isCustomizable) {
                    return false;
                }

                const keywords = settings.filterKeywords || ['coque'];
                const titleMatch = keywords.some(kw => title.includes(kw.toLowerCase()));
                const skuMatch = item.sku && settings.mappings.some(m => m.shopifySku === item.sku);
                
                return titleMatch || skuMatch;
            });

            if (validItems.length > 0) {
                acc.push({ ...order, line_items: validItems });
            }
            return acc;
        }, []).map(order => {
            // Check if already in Podbase
            const match = findPodbaseMatch(order);
            
            let initialStatus: OrderWithStatus['status'] = 'pending';
            let initialMessage: string | undefined = undefined;
            let initialPodbaseId: string | undefined = undefined;
            let initialTracking: string | undefined = undefined;

            if (match) {
                initialStatus = 'podbase_sent';
                initialMessage = `Déjà envoyée (Match: ${match.externalOrderId || 'Nom Client'})`;
                initialPodbaseId = match.id;
                initialTracking = match.tracking?.number || match.trackingNumber;
                
                if (initialTracking) {
                     initialStatus = 'podbase_sent'; 
                     initialMessage = `Déjà envoyée. Suivi disponible : ${initialTracking}`;
                }
            }

            return {
                ...order,
                status: initialStatus,
                statusMessage: initialMessage,
                podbaseId: initialPodbaseId,
                trackingNumber: initialTracking
            } as OrderWithStatus;
        });

        setOrders(filteredOrders);
        
        if (filteredOrders.length < fetchedOrders.length) {
            addLog('success', 'Système', `${filteredOrders.length} commandes pertinentes trouvées (filtrées sur ${fetchedOrders.length}).`);
        } else {
            addLog('success', 'Système', `${fetchedOrders.length} commandes trouvées.`);
        }
        
        if (existingPodbaseOrders.length > 0) {
             const matchedCount = filteredOrders.filter(o => o.podbaseId).length;
             addLog('info', 'Système', `${matchedCount} commandes reconnues comme déjà envoyées à Podbase.`);
        }

    } catch (err: any) {
        addLog('error', 'Système', `Erreur Fetch: ${err.message}`);
    } finally {
        setIsFetching(false);
    }
  };

  const handleFetchCatalog = async () => {
      setIsFetching(true);
      try {
          const data = await PodbaseService.getCatalog();
          setCatalog(data);
          addLog('success', 'Système', 'Catalogue Podbase mis à jour.');
      } catch (err: any) {
          addLog('error', 'Système', `Erreur Catalogue: ${err.message}`);
      } finally {
          setIsFetching(false);
      }
  };

  const processAllOrders = async (ordersToProcess: OrderWithStatus[]) => {
    if (ordersToProcess.length === 0) return;
    setIsProcessing(true);

    // Ensure catalog is loaded for validation
    let currentCatalog = catalog;
    if (currentCatalog.length === 0) {
        addLog('processing', 'Système', 'Chargement du catalogue pour validation...');
        try {
            currentCatalog = await PodbaseService.getCatalog();
            setCatalog(currentCatalog);
        } catch (e) {
            addLog('warning', 'Système', 'Impossible de charger le catalogue. La validation des IDs sera ignorée.');
        }
    }

    for (const order of ordersToProcess) {
        await processSingleOrder(order, currentCatalog);
    }

    setIsProcessing(false);
    addLog('success', 'Système', 'Traitement par lot terminé.');
  };

    const updateOrderStatus = (orderId: number, status: OrderWithStatus['status'], message?: string, podbaseId?: string, trackingNumber?: string) => {
        setOrders(prev => prev.map(o => 
            o.id === orderId 
                ? { ...o, status, statusMessage: message, podbaseId: podbaseId || o.podbaseId, trackingNumber: trackingNumber || o.trackingNumber } 
                : o
        ));
    };

    // NEW: Validate Order (Sync Tracking)
    // NEW: Force Check Status (Method 2: Targeted Search)
    const checkOrderStatus = async (order: OrderWithStatus) => {
        const orderRef = `#${order.order_number}`;
        updateOrderStatus(order.id, 'processing', 'Recherche ciblée chez Podbase...');
        addLog('processing', orderRef, `Recherche ciblée de la commande SHOPIFY-${order.order_number}...`);

        try {
            // Try finding by External ID first
            const match = await PodbaseService.findOrderByExternalId(`SHOPIFY-${order.order_number}`);
            
            if (match) {
                const tracking = match.tracking?.number || match.trackingNumber;
                addLog('success', orderRef, `Commande trouvée ! ID Podbase: ${match.id}`);
                
                if (tracking) {
                    updateOrderStatus(order.id, 'podbase_sent', `Trouvée. Suivi dispo: ${tracking}`, match.id, tracking);
                    addLog('success', orderRef, `Numéro de suivi récupéré: ${tracking}`);
                } else {
                    updateOrderStatus(order.id, 'podbase_sent', `Trouvée (Statut: ${match.status || 'En cours'})`, match.id);
                }
            } else {
                addLog('warning', orderRef, `Commande introuvable chez Podbase via recherche ciblée.`);
                updateOrderStatus(order.id, 'pending', undefined); // Revert to pending
            }

        } catch (error: any) {
            addLog('error', orderRef, `Erreur recherche: ${error.message}`);
            updateOrderStatus(order.id, 'error', `Erreur recherche: ${error.message}`);
        }
    };

    // NEW: Manual Link with Force Option
    const manualLinkOrder = async (order: OrderWithStatus) => {
        const podbaseId = window.prompt("Entrez l'ID de la commande Podbase (ex: PBO-123-ABC) :", order.podbaseId || '');
        
        if (!podbaseId || podbaseId.trim() === '') return;

        const cleanId = podbaseId.trim();
        const orderRef = `#${order.order_number}`;

        // Update local state immediately
        updateOrderStatus(order.id, 'processing', 'Vérification de l\'ID manuel...', cleanId);
        addLog('processing', orderRef, `Liaison manuelle avec l'ID Podbase: ${cleanId}...`);

        try {
            // Verify the ID exists
            const podbaseOrder = await PodbaseService.getOrder(cleanId);
            
            if (podbaseOrder) {
                const tracking = podbaseOrder.tracking?.number || podbaseOrder.trackingNumber;
                addLog('success', orderRef, `Commande liée avec succès ! Statut: ${podbaseOrder.status}`);
                
                if (tracking) {
                    updateOrderStatus(order.id, 'podbase_sent', `Liée. Suivi dispo: ${tracking}`, cleanId, tracking);
                } else {
                    updateOrderStatus(order.id, 'podbase_sent', `Liée (Statut: ${podbaseOrder.status || 'En cours'})`, cleanId);
                }
            }
        } catch (error: any) {
            // If validation fails, ask to force
            const confirmForce = window.confirm(`Impossible de vérifier l'ID "${cleanId}" via l'API (Erreur: ${error.message}).\n\nVoulez-vous forcer la liaison quand même ?\n(Cela permettra de valider le suivi manuellement ensuite)`);
            
            if (confirmForce) {
                addLog('warning', orderRef, `Liaison forcée manuellement avec l'ID ${cleanId}.`);
                updateOrderStatus(order.id, 'podbase_sent', 'Liée manuellement (Non vérifié)', cleanId);
            } else {
                addLog('error', orderRef, `Liaison annulée : ${error.message}`);
                updateOrderStatus(order.id, 'error', `ID non vérifié: ${error.message}`, cleanId);
            }
        }
    };

    const validateOrder = async (order: OrderWithStatus) => {
        const orderRef = `#${order.order_number}`;
        
        if (!order.podbaseId) {
            addLog('error', orderRef, 'Impossible de valider : ID Podbase manquant.');
            return;
        }

        updateOrderStatus(order.id, 'processing', 'Vérification du suivi...');
        addLog('processing', orderRef, `Vérification du statut chez Podbase (ID: ${order.podbaseId})...`);

        try {
            let trackingNumber = order.trackingNumber;
            let trackingUrl = undefined;

            // Try to fetch from API
            try {
                const podbaseOrder = await PodbaseService.getOrder(order.podbaseId);
                trackingNumber = podbaseOrder.tracking?.number || podbaseOrder.trackingNumber || trackingNumber;
                trackingUrl = podbaseOrder.tracking?.url || podbaseOrder.trackingUrl;
            } catch (apiError) {
                console.warn("API check failed during validate, falling back to manual or existing data", apiError);
            }

            // If still no tracking, ask user manually
            if (!trackingNumber) {
                const manualTracking = window.prompt(`Aucun suivi trouvé via l'API pour ${order.podbaseId}.\n\nEntrez le numéro de suivi manuellement pour mettre à jour Shopify (ou laissez vide pour annuler) :`);
                if (manualTracking && manualTracking.trim() !== '') {
                    trackingNumber = manualTracking.trim();
                    addLog('info', orderRef, `Numéro de suivi saisi manuellement : ${trackingNumber}`);
                }
            }

            if (trackingNumber) {
                addLog('success', orderRef, `Numéro de suivi prêt : ${trackingNumber}`);
                
                // Identify Line Items to Fulfill
                const lineItemIdsToFulfill = order.line_items
                    .filter(item => settings.mappings.some(m => m.shopifySku === item.sku))
                    .map(item => item.id);

                if (lineItemIdsToFulfill.length === 0) {
                     throw new Error("Aucun article éligible trouvé pour la mise à jour Shopify.");
                }

                // Update Shopify
                addLog('processing', orderRef, `Mise à jour Shopify (Fulfillment partiel)...`);
                
                const fulfillResponse = await fetch('/api/shopify/fulfill', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        orderId: order.id,
                        trackingNumber: trackingNumber,
                        trackingUrl: trackingUrl || `https://podbase.com/track/${trackingNumber}`,
                        lineItemIds: lineItemIdsToFulfill
                    })
                });

                const fulfillData = await fulfillResponse.json();

                if (!fulfillResponse.ok) {
                    if (fulfillData.error && (fulfillData.error.includes('permission') || fulfillData.error.includes('access'))) {
                         throw new Error(`ERREUR PERMISSION: Le Token Shopify actuel n'a pas les droits requis. Veuillez RÉINSTALLER l'app ou RÉGÉNÉRER le token après avoir ajouté "write_merchant_managed_fulfillment_orders".`);
                    } else {
                         throw new Error(`Échec Shopify: ${fulfillData.error || 'Erreur inconnue'}`);
                    }
                }

                addLog('success', orderRef, `Commande Shopify mise à jour avec le suivi !`);
                updateOrderStatus(order.id, 'success', 'Expédié avec suivi', order.podbaseId, trackingNumber);

            } else {
                addLog('warning', orderRef, `Pas de suivi disponible (API muette et pas de saisie manuelle).`);
                updateOrderStatus(order.id, 'podbase_sent', `En attente de suivi (ID: ${order.podbaseId})`, order.podbaseId);
            }

        } catch (error: any) {
            addLog('error', orderRef, `Erreur validation: ${error.message}`);
            updateOrderStatus(order.id, 'podbase_sent', `Erreur validation: ${error.message}`, order.podbaseId); // Keep as sent
        }
    };

    const processSingleOrder = async (order: OrderWithStatus, currentCatalog: PodbaseProduct[]) => {
    const orderRef = `#${order.order_number}`;
    updateOrderStatus(order.id, 'processing', 'Envoi vers Podbase...');
    addLog('processing', orderRef, 'Démarrage du traitement...');

    try {
        // 1. Analyze Items
        const podbaseItems = [];
        
        for (const item of order.line_items) {
            // Find mapping
            const mapping = settings.mappings.find(m => m.shopifySku === item.sku);
            
            if (!mapping) {
                if (!item.sku) {
                    addLog('error', orderRef, `Article "${item.title}" sans SKU. Veuillez ajouter un SKU dans Shopify.`);
                } else {
                    addLog('error', orderRef, `SKU inconnu: "${item.sku}". Ajoutez-le dans l'onglet Réglages > Mapping.`);
                }
                continue;
            }

            // Validate Mapping IDs
            if (!mapping.podbaseProductId || !mapping.podbaseVariantId) {
                addLog('error', orderRef, `Mapping incomplet pour ${item.sku}. ID Produit ou Variante manquant.`);
                continue;
            }

            let finalVariantId = mapping.podbaseVariantId.trim();
            let finalProductId = mapping.podbaseProductId.trim();

            // SMART VALIDATION: Check if ID exists in catalog
            if (currentCatalog.length > 0) {
                const product = currentCatalog.find(p => p.id === finalProductId);
                if (product) {
                    const variantExists = product.variants.some(v => v.id === finalVariantId);
                    if (!variantExists) {
                        addLog('warning', orderRef, `⚠️ ID Variante ${finalVariantId} introuvable dans le catalogue pour ${finalProductId}. Tentative de correction...`);
                        
                        // Try to find by name matching
                        // We assume the Shopify Title contains the model name (e.g. "iPhone 12 Mini")
                        const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
                        const targetName = normalize(item.title);
                        
                        const bestMatch = product.variants.find(v => targetName.includes(normalize(v.name)) || normalize(v.name).includes(targetName));
                        
                        if (bestMatch) {
                            finalVariantId = bestMatch.id;
                            addLog('success', orderRef, `✅ Correction: ID remplacé par ${finalVariantId} (${bestMatch.name})`);
                        } else {
                            addLog('error', orderRef, `❌ Impossible de trouver une variante correspondante pour "${item.title}". Vérifiez vos IDs.`);
                            // We continue anyway, maybe the catalog is incomplete?
                        }
                    }
                } else {
                     addLog('warning', orderRef, `⚠️ ID Produit ${finalProductId} introuvable dans le catalogue.`);
                }
            }

            // Find Image Property (Prefer 'crop' or 'recadr')
            const cropProp = item.properties.find(p => 
                typeof p.value === 'string' && 
                p.value.startsWith('http') && 
                (p.name.toLowerCase().includes('crop') || p.name.toLowerCase().includes('recadr'))
            );
            const imgProp = item.properties.find(p => typeof p.value === 'string' && p.value.startsWith('http'));
            
            const overriddenImageUrl = imageOverrides[`${order.id}-${item.id}`];
            const imgUrl = overriddenImageUrl || cropProp?.value || imgProp?.value;

            if (!imgUrl) {
                addLog('error', orderRef, `Aucune image trouvée pour l'article ${item.title}`);
                continue;
            }

            // 2. Process Image (Server-Side Resize/Crop)
            addLog('processing', orderRef, `Traitement image (2000x3400px) pour ${item.sku}...`);
            
            const processResponse = await fetch('/api/process-image', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ imageUrl: imgUrl, orderId: order.id })
            });

            if (!processResponse.ok) {
                throw new Error("Échec du traitement de l'image");
            }

            const { url: publicPrintUrl } = await processResponse.json();
            addLog('success', orderRef, `Image prête : ${publicPrintUrl}`);

            // 3. Prepare Podbase Item Payload (Open API)
            // Price must be an integer without decimal separator (e.g. 29.99 -> 2999)
            const priceFloat = item.price ? parseFloat(item.price) : 0;
            const priceInt = Math.round(priceFloat * 100);

            podbaseItems.push({
                externalProductId: `SHOPIFY-${item.variant_id}`,
                productId: mapping.podbaseProductId.trim(), // Trim to remove accidental spaces
                variantId: mapping.podbaseVariantId.trim(), // Trim to remove accidental spaces
                quantity: item.quantity,
                printFile: publicPrintUrl,
                title: item.title,
                price: priceInt
            });
        }

        if (podbaseItems.length === 0) {
            throw new Error("Aucun article valide pour Podbase dans cette commande (Vérifiez les mappings et images).");
        }

        // 4. Create Order in Podbase
        // Ensure phone number format
        let phone = order.shipping_address.phone;
        
        // Fallback if missing
        if (!phone) {
             phone = '+33600000000'; // Default dummy
        } else {
            // Clean characters
            phone = phone.replace(/[^0-9+]/g, '');
            
            // Handle French format (06... -> +336...)
            if (phone.startsWith('0') && phone.length === 10) {
                phone = '+33' + phone.substring(1);
            }
            // Handle numbers without + but likely international (e.g. 336...)
            else if (!phone.startsWith('+') && phone.length > 10) {
                phone = '+' + phone;
            }
            // Handle numbers without + that are short (assume FR)
            else if (!phone.startsWith('+')) {
                 phone = '+33' + phone;
            }
        }

        // Generate a unique suffix for retries to avoid 500 errors (Duplicate ID)
        const uniqueSuffix = `-${Date.now().toString().slice(-4)}`;

        const podbaseOrderPayload: PodbaseOrder = {
            externalOrderId: `SHOPIFY-${order.order_number}${uniqueSuffix}`,
            buyerInfo: {
                name: `${order.shipping_address.first_name} ${order.shipping_address.last_name}`,
                phone: phone,
                email: order.email
            },
            deliveryAddress: {
                line1: order.shipping_address.address1,
                line2: order.shipping_address.address2 || undefined,
                city: order.shipping_address.city,
                postalCode: order.shipping_address.zip,
                country: order.shipping_address.country_code,
                region: order.shipping_address.province_code || undefined
            },
            shippingTypeId: 'PBS-F7-7ZH-223S', // Default to Economy
            items: podbaseItems
        };

        // DEBUG: Log payload to console
        console.log('📦 Payload envoyé à Podbase:', JSON.stringify(podbaseOrderPayload, null, 2));
        addLog('processing', orderRef, `Payload généré (voir console F12). Envoi...`);

        addLog('processing', orderRef, `Envoi à Podbase...`);
        
        let result;
        try {
            // Attempt 1: Full Payload
            result = await PodbaseService.createOrder(podbaseOrderPayload);
        } catch (error: any) {
            // If 500, try removing optional fields that often cause issues
            if (error.message && error.message.includes('500')) {
                addLog('processing', orderRef, `Erreur 500 Podbase detected. Tentative de correction automatique (Nettoyage adresse)...`);
                
                // Clone payload
                const retryPayload = JSON.parse(JSON.stringify(podbaseOrderPayload));
                
                // Fix 1: Simplify Address
                if (retryPayload.deliveryAddress) {
                    delete retryPayload.deliveryAddress.region; // Remove region
                    delete retryPayload.deliveryAddress.line2;  // Remove line 2
                    
                    // Truncate Line 1 to 35 chars (common limit)
                    if (retryPayload.deliveryAddress.line1 && retryPayload.deliveryAddress.line1.length > 35) {
                        retryPayload.deliveryAddress.line1 = retryPayload.deliveryAddress.line1.substring(0, 35);
                    }
                    
                    // Clean Postal Code (remove spaces)
                    if (retryPayload.deliveryAddress.postalCode) {
                        retryPayload.deliveryAddress.postalCode = retryPayload.deliveryAddress.postalCode.replace(/\s/g, '');
                    }
                }

                // Fix 2: Simplify Phone
                if (retryPayload.buyerInfo) {
                    retryPayload.buyerInfo.phone = '+33600000000'; 
                }

                // Fix 3: Try Alternative Shipping Method (Express)
                // Sometimes Economy is not available for certain addresses, causing a crash
                if (retryPayload.shippingTypeId === 'PBS-F7-7ZH-223S') {
                    retryPayload.shippingTypeId = 'PBS-3K-HSP-223D'; // Switch to Express
                }

                try {
                    addLog('processing', orderRef, `Tentative 2 : Envoi avec adresse simplifiée et livraison Express...`);
                    result = await PodbaseService.createOrder(retryPayload);
                    addLog('success', orderRef, `Succès après correction automatique (Mode Express utilisé) !`);
                } catch (retryError: any) {
                    throw error; // Throw original error if retry fails
                }
            } else {
                throw error;
            }
        }

        addLog('success', orderRef, `Commande créée chez Podbase ! ID: ${result.id || 'N/A'}`);
        
        // STOP HERE: Update status to 'podbase_sent'
        updateOrderStatus(order.id, 'podbase_sent', 'Envoyé en production par Podbase', result.id);

    } catch (err: any) {
        let message = err.message;
        
        // Improve error message for common Podbase errors
        if (typeof message === 'string') {
            if (message.includes("products not found") || message.includes("One or more podbase products not found")) {
                message = "IDs Podbase incorrects (Produit ou Variante introuvable). Allez dans l'onglet 'Catalogue' pour trouver les bons IDs et corrigez-les dans 'Réglages > Mapping'.";
            } else if (message.includes("Print files are not images")) {
                message = "L'URL de l'image est inaccessible par Podbase. Vérifiez que l'image est publique.";
            }
        }

        addLog('error', orderRef, `Échec: ${message}`);
        updateOrderStatus(order.id, 'error', message);
        console.error(err);
    }
  };

  // --- HELPERS ---

  const addLog = (status: ProcessLog['status'], orderNumber: string, message: string) => {
    setLogs(prev => [{
        id: Math.random().toString(36),
        timestamp: new Date(),
        status,
        orderNumber,
        message
    }, ...prev]);
  };

  // --- RENDER ---

  const filteredOrders = orders.filter(order => {
    // Status filter
    if (statusFilter !== 'all' && order.status !== statusFilter) {
        return false;
    }

    // Search term filter
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
        order.order_number.toString().includes(term) ||
        order.shipping_address.first_name.toLowerCase().includes(term) ||
        order.shipping_address.last_name.toLowerCase().includes(term) ||
        order.shipping_address.city.toLowerCase().includes(term) ||
        order.line_items.some(item => item.title.toLowerCase().includes(term) || item.sku.toLowerCase().includes(term))
    );
  });

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800 font-sans overflow-hidden relative">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-6 flex items-center justify-between border-b border-slate-200 relative overflow-hidden">
          <div className="flex items-center gap-3 relative z-10">
            <div className="bg-blue-50 text-blue-600 p-2 rounded-xl border border-blue-100">
                <Box size={20} />
            </div>
            <div>
                <h1 className="font-bold text-sm text-slate-800 leading-tight tracking-wide">Flow<br/><span className="text-blue-600">Bridge</span></h1>
            </div>
          </div>
          <button className="lg:hidden text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1 rounded-md transition-colors" onClick={() => setIsSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto relative z-10">
            <button 
                onClick={() => { setActiveTab('orders'); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === 'orders' ? 'bg-blue-50 text-blue-600 border border-blue-100' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'}`}
            >
                <LayoutDashboard size={18} /> Commandes
            </button>
            <button 
                onClick={() => { setActiveTab('catalog'); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === 'catalog' ? 'bg-blue-50 text-blue-600 border border-blue-100' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'}`}
            >
                <Database size={18} /> Catalogue
            </button>
            <button 
                onClick={() => { setActiveTab('settings'); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === 'settings' ? 'bg-blue-50 text-blue-600 border border-blue-100' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'}`}
            >
                <Settings size={18} /> Réglages & Guide
            </button>
        </nav>

        <div className="p-4 border-t border-slate-200 relative z-10">
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex items-start gap-3">
                <Info size={16} className="text-blue-500 shrink-0 mt-0.5" />
                <p className="text-[10px] text-slate-500 leading-tight">
                    Besoin d'aide ? Consultez l'onglet Réglages pour voir le guide de configuration.
                </p>
            </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative z-10">
        {/* Mobile Header */}
        <header className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
                <div className="bg-blue-50 text-blue-600 p-1.5 rounded-lg border border-blue-100">
                    <Box size={18} />
                </div>
                <h1 className="font-bold text-sm text-slate-800 tracking-wide">Flow Bridge</h1>
            </div>
            <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-colors">
                <Menu size={20} />
            </button>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-8 w-full max-w-6xl mx-auto">
        
        {/* TAB: CATALOG */}
        {activeTab === 'catalog' && (
            <div className="space-y-6 animate-fade-in">
                <div className="bg-white border border-slate-200 shadow-sm p-6 rounded-2xl relative overflow-hidden">
                    <div className="relative z-10 flex justify-between items-center mb-6">
                        <div>
                            <h2 className="text-lg font-bold text-slate-800">Catalogue Podbase</h2>
                            <p className="text-sm text-slate-500">Utilisez ces IDs pour configurer votre mapping.</p>
                        </div>
                        <button 
                            onClick={handleFetchCatalog}
                            disabled={isFetching}
                            className="px-4 py-2 bg-blue-50 text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-100 hover:border-blue-300 transition flex items-center gap-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <RefreshCw size={18} className={isFetching ? 'animate-spin' : ''} />
                            Actualiser le Catalogue
                        </button>
                    </div>

                    <div className="grid gap-4 relative z-10">
                        {catalog.length === 0 ? (
                            <div className="text-center py-10 text-slate-500 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                                <p>Catalogue non chargé.</p>
                                <button onClick={handleFetchCatalog} className="text-blue-600 text-sm font-medium mt-2 hover:underline hover:text-blue-700">Charger les produits</button>
                            </div>
                        ) : (
                            catalog.map(product => (
                                <div key={product.id} className="border border-slate-200 bg-slate-50 rounded-lg p-4 hover:border-blue-300 transition shadow-sm hover:shadow-md">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-bold text-slate-800">{product.title}</h3>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-mono bg-white border border-slate-200 px-2 py-1 rounded text-slate-600" title="Product ID">{product.id}</span>
                                            <button 
                                                onClick={() => {
                                                    navigator.clipboard.writeText(product.id);
                                                    addLog('success', 'Système', `Product ID ${product.id} copié !`);
                                                }}
                                                className="text-slate-400 hover:text-blue-600 transition-colors"
                                                title="Copier Product ID"
                                            >
                                                <Copy size={14} />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="mt-3 grid gap-2">
                                        {product.variants.map(variant => (
                                            <div key={variant.id} className="flex items-center justify-between text-sm bg-white border border-slate-100 p-2 rounded shadow-sm">
                                                <div className="flex items-center gap-2">
                                                    <span className={`w-2 h-2 rounded-full ${variant.inStock !== false ? 'bg-green-500' : 'bg-red-500'}`} title={variant.inStock !== false ? 'En stock' : 'Rupture'}></span>
                                                    <span className="font-medium text-slate-700">{variant.name}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    {variant.sku && <span className="font-mono text-xs text-slate-500">{variant.sku}</span>}
                                                    <span className="font-mono text-xs bg-blue-50 border border-blue-100 px-2 py-0.5 rounded text-blue-600">{variant.id}</span>
                                                    <button 
                                                        onClick={() => {
                                                            navigator.clipboard.writeText(variant.id);
                                                            addLog('success', 'Système', `ID ${variant.id} copié !`);
                                                        }}
                                                        className="text-slate-400 hover:text-blue-600 transition-colors"
                                                        title="Copier ID"
                                                    >
                                                        <Copy size={14} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        )}

        {/* TAB: SETTINGS */}
        {activeTab === 'settings' && (
            <div className="space-y-6 animate-fade-in">
                <div className="bg-white border border-slate-200 shadow-sm p-6 rounded-2xl relative overflow-hidden">
                    <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-800 relative z-10"><Settings size={20} className="text-slate-500" /> Configuration API</h2>
                    
                    {/* NEW: Dynamic OAuth Form */}
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-6 relative z-10 shadow-sm">
                        <h3 className="font-bold text-slate-700 mb-2 flex items-center gap-2">
                            <Key size={18} /> Connexion Shopify (Mode Manuel)
                        </h3>
                        <p className="text-sm text-slate-600 mb-4">
                            Si vous avez un <strong className="text-slate-800">Client ID</strong> et un <strong className="text-slate-800">Secret</strong> (App Partenaire), utilisez ce formulaire pour générer votre token.
                        </p>
                        
                        <form onSubmit={async (e) => {
                            e.preventDefault();
                            const formData = new FormData(e.currentTarget);
                            const shop = formData.get('shop') as string;
                            const clientId = formData.get('clientId') as string;
                            const clientSecret = formData.get('clientSecret') as string;

                            if (!shop || !clientId || !clientSecret) return alert('Veuillez remplir tous les champs');

                            try {
                                const res = await fetch('/api/auth/shopify/login-dynamic', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ shop, clientId, clientSecret })
                                });
                                const data = await res.json();
                                if (data.url) {
                                    window.open(data.url, '_blank');
                                } else {
                                    alert('Erreur: ' + JSON.stringify(data));
                                }
                            } catch (err) {
                                alert('Erreur réseau');
                            }
                        }} className="space-y-3">
                            <div>
                                <label className="block text-xs font-bold text-slate-600 mb-1">Domaine de la boutique (ex: ma-boutique.myshopify.com)</label>
                                <input name="shop" type="text" placeholder="ma-boutique.myshopify.com" className="w-full text-sm p-2 bg-white border border-slate-200 rounded text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" required />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 mb-1">Client ID (API Key)</label>
                                    <input name="clientId" type="text" placeholder="3e11bc..." className="w-full text-sm p-2 bg-white border border-slate-200 rounded text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 mb-1">Client Secret</label>
                                    <input name="clientSecret" type="password" placeholder="shpss_..." className="w-full text-sm p-2 bg-white border border-slate-200 rounded text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" required />
                                </div>
                            </div>
                            
                            <div className="bg-blue-50 p-2 rounded border border-blue-100 text-xs text-blue-800 mb-2">
                                <strong className="text-blue-900">Important :</strong> Ajoutez cette URL de redirection dans votre Tableau de Bord Partenaire :<br/>
                                <code className="select-all bg-white px-1 py-0.5 rounded text-blue-700 border border-blue-200 mt-1 inline-block">{window.location.origin}/api/auth/shopify/callback-dynamic</code>
                            </div>

                            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-bold w-full shadow-sm transition-colors">
                                Connecter & Générer Token
                            </button>
                        </form>
                    </div>

                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 relative z-10">
                        <div className="flex gap-3">
                            <AlertTriangle className="text-yellow-600 shrink-0" />
                            <div>
                                <p className="text-yellow-800 font-medium text-sm">
                                    Les clés API sont gérées via le fichier <code className="bg-yellow-100 px-1 rounded">.env</code> pour la sécurité.
                                </p>
                                <p className="text-yellow-700 text-xs mt-1">
                                    Veuillez configurer <code className="bg-yellow-100 px-1 rounded">SHOPIFY_ACCESS_TOKEN</code> et <code className="bg-yellow-100 px-1 rounded">PODBASE_API_KEY</code> sur le serveur.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6 opacity-50 pointer-events-none relative z-10">
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Domaine Shopify</label>
                            <input 
                                type="text" 
                                className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-500"
                                value="Configuré dans .env"
                                readOnly
                            />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Token Admin Shopify</label>
                            <input 
                                type="password" 
                                className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-500"
                                value="****************"
                                readOnly
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-slate-600 mb-1">Clé API Podbase</label>
                            <input 
                                type="password" 
                                className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-500"
                                value="********************************"
                                readOnly
                            />
                        </div>
                    </div>
                </div>

                <div className="bg-white border border-slate-200 shadow-sm p-6 rounded-2xl relative overflow-hidden mb-6">
                    <h2 className="text-lg font-bold flex items-center gap-2 mb-4 text-slate-800 relative z-10"><Filter size={20} className="text-slate-500" /> Filtres de Commandes</h2>
                    <p className="text-sm text-slate-600 mb-3 relative z-10">
                        L'application ne récupérera que les commandes contenant au moins un produit dont le titre contient l'un de ces mots-clés (ou dont le SKU est mappé ci-dessous).
                    </p>
                    <div className="flex flex-wrap gap-2 mb-3 relative z-10">
                        {(settings.filterKeywords || []).map((keyword, idx) => (
                            <span key={idx} className="bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full text-sm flex items-center gap-2 shadow-sm">
                                {keyword}
                                <button 
                                    onClick={() => {
                                        const newKeywords = settings.filterKeywords.filter((_, i) => i !== idx);
                                        setSettings({...settings, filterKeywords: newKeywords});
                                    }}
                                    className="hover:text-blue-900 transition-colors"
                                >
                                    <XCircle size={14} />
                                </button>
                            </span>
                        ))}
                    </div>
                    <div className="flex gap-2 relative z-10">
                        <input 
                            id="newKeyword"
                            className="flex-1 p-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                            placeholder="Ajouter un mot-clé (ex: Coque, T-Shirt...)"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    const val = e.currentTarget.value.trim();
                                    if (val) {
                                        setSettings({
                                            ...settings, 
                                            filterKeywords: [...(settings.filterKeywords || []), val]
                                        });
                                        e.currentTarget.value = '';
                                    }
                                }
                            }}
                        />
                        <button 
                            onClick={() => {
                                const input = document.getElementById('newKeyword') as HTMLInputElement;
                                const val = input.value.trim();
                                if (val) {
                                    setSettings({
                                        ...settings, 
                                        filterKeywords: [...(settings.filterKeywords || []), val]
                                    });
                                    input.value = '';
                                }
                            }}
                            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 transition-colors"
                        >
                            Ajouter
                        </button>
                    </div>
                </div>

                <div className="bg-white border border-slate-200 shadow-sm p-6 rounded-2xl relative overflow-hidden">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4 relative z-10">
                        <h2 className="text-lg font-bold flex items-center gap-2 text-slate-800"><LinkIcon size={20} className="text-slate-500" /> Mapping Produits (SKU)</h2>
                        <div className="flex flex-wrap gap-2">
                            <button 
                                onClick={() => {
                                    if (confirm("Attention : Cela va remplacer votre liste actuelle par la liste par défaut (iPhone, Samsung, Pixel...). Continuer ?")) {
                                        setSettings({...settings, mappings: DEFAULT_SETTINGS.mappings});
                                    }
                                }}
                                className="text-sm bg-slate-50 text-slate-600 border border-slate-200 px-3 py-2 rounded-lg font-medium hover:bg-slate-100 transition-colors flex items-center gap-1"
                                title="Réinitialiser avec la liste complète des SKUs"
                            >
                                <RefreshCw size={14} /> Charger SKUs par défaut
                            </button>

                            <button 
                                onClick={() => {
                                    localStorage.setItem('appSettings', JSON.stringify(settings));
                                    addLog('success', 'Système', 'Configuration sauvegardée avec succès !');
                                    alert('Configuration sauvegardée !');
                                }}
                                className="bg-white border border-slate-200 shadow-sm hover:bg-slate-50 text-green-600 text-sm px-3 py-2 rounded-xl font-medium flex items-center gap-1"
                                title="Sauvegarder manuellement"
                            >
                                <Save size={14} /> Sauvegarder
                            </button>

                            <button 
                                onClick={() => {
                                    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(settings));
                                    const downloadAnchorNode = document.createElement('a');
                                    downloadAnchorNode.setAttribute("href", dataStr);
                                    downloadAnchorNode.setAttribute("download", "podbase_settings.json");
                                    document.body.appendChild(downloadAnchorNode);
                                    downloadAnchorNode.click();
                                    downloadAnchorNode.remove();
                                }}
                                className="bg-white border border-slate-200 shadow-sm hover:bg-slate-50 text-slate-700 text-sm px-3 py-2 rounded-xl font-medium flex items-center gap-1"
                                title="Exporter la configuration"
                            >
                                <Database size={14} /> Exporter
                            </button>

                            <button 
                                onClick={async () => {
                                    addLog('processing', 'Système', 'Démarrage du diagnostic des IDs...');
                                    try {
                                        const catalog = await PodbaseService.getCatalog();
                                        addLog('success', 'Système', `Catalogue téléchargé : ${catalog.length} produits trouvés.`);
                                        
                                        let errorCount = 0;
                                        let warningCount = 0;

                                        // Check each mapping
                                        const newMappings = [...settings.mappings];
                                        let hasUpdates = false;

                                        for (let i = 0; i < newMappings.length; i++) {
                                            const m = newMappings[i];
                                            if (!m.podbaseProductId || !m.podbaseVariantId) continue;

                                            const product = catalog.find(p => p.id === m.podbaseProductId);
                                            if (!product) {
                                                addLog('error', 'Diagnostic', `❌ SKU ${m.shopifySku}: Produit ${m.podbaseProductId} introuvable dans le catalogue.`);
                                                errorCount++;
                                                continue;
                                            }

                                            const variant = product.variants.find(v => v.id === m.podbaseVariantId);
                                            if (!variant) {
                                                addLog('warning', 'Diagnostic', `⚠️ SKU ${m.shopifySku}: Variante ${m.podbaseVariantId} introuvable. Recherche d'une correspondance...`);
                                                
                                                // Try to find correct variant by matching SKU parts (e.g. "IP12M" -> "iPhone 12 Mini")
                                                // This is heuristic
                                                const skuParts = m.shopifySku.split('-');
                                                const modelCode = skuParts[0]; // e.g. IP12M
                                                
                                                // Helper to fuzzy match
                                                const matchVariant = product.variants.find(v => {
                                                    const vName = v.name.toLowerCase().replace(/[^a-z0-9]/g, '');
                                                    // Define known mappings for common codes
                                                    if (modelCode === 'IP12M' && vName.includes('iphone12mini')) return true;
                                                    if (modelCode === 'IP13M' && vName.includes('iphone13mini')) return true;
                                                    if (modelCode === 'SA34' && vName.includes('a34')) return true;
                                                    if (modelCode === 'SA54' && vName.includes('a54')) return true;
                                                    return false;
                                                });

                                                if (matchVariant) {
                                                    addLog('success', 'Diagnostic', `✅ Correction trouvée pour ${m.shopifySku}: ${m.podbaseVariantId} -> ${matchVariant.id} (${matchVariant.name})`);
                                                    newMappings[i].podbaseVariantId = matchVariant.id;
                                                    hasUpdates = true;
                                                } else {
                                                    addLog('error', 'Diagnostic', `❌ Impossible de corriger ${m.shopifySku}. Variante inconnue.`);
                                                    errorCount++;
                                                }
                                            }
                                        }

                                        if (hasUpdates) {
                                            setSettings(prev => ({ ...prev, mappings: newMappings }));
                                            addLog('success', 'Diagnostic', 'Mise à jour des mappings effectuée avec les corrections trouvées.');
                                            alert('Diagnostic terminé. Des corrections ont été appliquées. Veuillez sauvegarder.');
                                        } else {
                                            addLog('info', 'Diagnostic', `Diagnostic terminé. ${errorCount} erreurs trouvées.`);
                                            alert(`Diagnostic terminé. ${errorCount} erreurs d'IDs détectées. Vérifiez les logs.`);
                                        }

                                    } catch (e: any) {
                                        addLog('error', 'Système', `Erreur diagnostic: ${e.message}`);
                                        alert('Erreur lors du téléchargement du catalogue.');
                                    }
                                }}
                                className="bg-white border border-slate-200 shadow-sm hover:bg-slate-50 text-purple-600 text-sm px-3 py-2 rounded-xl font-medium flex items-center gap-1"
                                title="Vérifier si les IDs existent dans le catalogue Podbase"
                            >
                                <CheckCircle size={14} /> Vérifier les IDs
                            </button>

                            <button 
                                onClick={() => {
                                    if (catalog.length === 0) {
                                        alert("Veuillez d'abord charger le catalogue dans l'onglet 'Catalogue'.");
                                        return;
                                    }

                                    const newMappings = [...settings.mappings];
                                    let matchCount = 0;

                                    // Helper to normalize strings for comparison
                                    const normalize = (str: string) => str.toLowerCase().replace(/[^a-z0-9]/g, '');

                                    // 1. Find the main product (Tough Case)
                                    // We assume most mappings are for the "Tough Phone Case"
                                    const toughCase = catalog.find(p => p.id === 'PBP-FL-5D2-224T' || p.title.includes('Tough'));
                                    
                                    if (!toughCase) {
                                        alert("Produit 'Tough Phone Case' introuvable dans le catalogue.");
                                        return;
                                    }

                                    newMappings.forEach(map => {
                                        // Only fill if empty
                                        if (map.podbaseVariantId) return;

                                        // Decode SKU to find Model Name
                                        // Ex: IP15P-GL-T -> iPhone 15 Pro
                                        const sku = map.shopifySku;
                                        let targetModel = '';

                                        // iPhone
                                        if (sku.startsWith('IP')) {
                                            const model = sku.split('-')[0].substring(2); // 15P, 15PMAX
                                            targetModel = 'iPhone ' + model
                                                .replace('PMAX', ' Pro Max')
                                                .replace('P', ' Pro')
                                                .replace('PLUS', ' Plus')
                                                .replace('MINI', ' Mini')
                                                .replace('M', ' Mini')
                                                .replace('SE', ' SE')
                                                .replace('X', ' X'); // Handle X, XR, XS manually if needed
                                            
                                            // Fix specific cases
                                            if (model === 'X') targetModel = 'iPhone X';
                                            if (model === 'XS') targetModel = 'iPhone XS';
                                            if (model === 'XR') targetModel = 'iPhone XR';
                                        }
                                        // Samsung S
                                        else if (sku.startsWith('S')) {
                                            const model = sku.split('-')[0].substring(1); // 23U, 23
                                            targetModel = 'Samsung Galaxy S' + model
                                                .replace('U', ' Ultra')
                                                .replace('P', ' Plus')
                                                .replace('FE', ' FE')
                                                .replace('E', 'e')
                                                .replace('L', ' Lite');
                                        }
                                        // Samsung Note
                                        else if (sku.startsWith('N')) {
                                            const model = sku.split('-')[0].substring(1);
                                            targetModel = 'Samsung Galaxy Note ' + model
                                                .replace('U', ' Ultra')
                                                .replace('PL', ' Plus')
                                                .replace('P', ' Plus');
                                        }
                                        // Pixel
                                        else if (sku.startsWith('PIX')) {
                                            const model = sku.split('-')[0].substring(3);
                                            targetModel = 'Google Pixel ' + model
                                                .replace('PXL', ' Pro XL')
                                                .replace('P', ' Pro')
                                                .replace('A', 'a');
                                        }
                                        // Xiaomi
                                        else if (sku.startsWith('XM') || sku.startsWith('X')) {
                                            // Complex logic for Xiaomi, simplified here
                                            // Try to match numbers
                                        }

                                        // Try to find variant matching this name
                                        if (targetModel) {
                                            const variant = toughCase.variants.find(v => {
                                                const vName = normalize(v.name);
                                                const tName = normalize(targetModel);
                                                return vName.includes(tName) || tName.includes(vName);
                                            });

                                            if (variant) {
                                                map.podbaseVariantId = variant.id;
                                                map.podbaseProductId = toughCase.id;
                                                matchCount++;
                                            }
                                        }
                                    });

                                    setSettings({...settings, mappings: newMappings});
                                    alert(`${matchCount} variantes trouvées et remplies automatiquement !`);
                                }}
                                className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-blue-700 shadow-sm transition-all flex items-center gap-2"
                            >
                                <RefreshCw size={16} /> Auto-Fill via Catalogue
                            </button>
                            <button 
                                onClick={() => setSettings({
                                    ...settings, 
                                    mappings: [...settings.mappings, { shopifySku: '', podbaseProductId: '', podbaseVariantId: '' }]
                                })}
                                className="text-sm text-blue-600 font-medium hover:text-blue-700 hover:underline px-2 transition-colors"
                            >
                                + Ajouter
                            </button>
                        </div>
                    </div>
                    <div className="space-y-3 relative z-10">
                        {settings.mappings.map((map, idx) => (
                            <div key={idx} className="flex gap-2 items-center bg-slate-50 border border-slate-200 p-2 rounded-lg hover:border-blue-300 transition-colors">
                                <div className="flex-1">
                                    <input 
                                        className="w-full text-sm p-2 border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" 
                                        placeholder="Shopify SKU (ex: CASE-IP14)"
                                        value={map.shopifySku}
                                        onChange={e => {
                                            const newMaps = [...settings.mappings];
                                            newMaps[idx].shopifySku = e.target.value;
                                            setSettings({...settings, mappings: newMaps});
                                        }}
                                    />
                                </div>
                                <span className="text-slate-400">→</span>
                                <div className="flex-1">
                                    <input 
                                        className={`w-full text-sm p-2 border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all ${map.podbaseProductId.includes(' ') ? 'border-yellow-500 bg-yellow-50' : ''}`}
                                        placeholder="Podbase Produit ID"
                                        value={map.podbaseProductId}
                                        onChange={e => {
                                            const newMaps = [...settings.mappings];
                                            newMaps[idx].podbaseProductId = e.target.value;
                                            setSettings({...settings, mappings: newMaps});
                                        }}
                                    />
                                    {map.podbaseProductId.includes(' ') && (
                                        <p className="text-[10px] text-yellow-600 mt-1">Attention: Cela ressemble à un titre. Utilisez l'ID (ex: PBP-...).</p>
                                    )}
                                </div>
                                <div className="flex-1">
                                    <input 
                                        className="w-full text-sm p-2 border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all" 
                                        placeholder="Podbase Variant ID"
                                        value={map.podbaseVariantId}
                                        onChange={e => {
                                            const newMaps = [...settings.mappings];
                                            newMaps[idx].podbaseVariantId = e.target.value;
                                            setSettings({...settings, mappings: newMaps});
                                        }}
                                    />
                                </div>
                                <button 
                                    onClick={() => {
                                        const newMaps = settings.mappings.filter((_, i) => i !== idx);
                                        setSettings({...settings, mappings: newMaps});
                                    }}
                                    className="text-red-500 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"
                                >
                                    <XCircle size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* GUIDE SECTION */}
                <div className="bg-white border border-slate-200 shadow-sm p-8 rounded-2xl prose max-w-none mt-8 relative overflow-hidden">
                    <h2 className="text-2xl font-bold text-slate-800 mb-4 relative z-10">Guide & Configuration des Produits</h2>
                    
                    <div className="bg-orange-50 border-l-4 border-orange-500 p-4 mb-6 relative z-10 rounded-r-lg">
                        <h3 className="text-orange-800 font-bold text-lg flex items-center gap-2 m-0">
                            <AlertTriangle size={20}/>
                            Pourquoi avez-vous des erreurs "SKU inconnu" ?
                        </h3>
                        <p className="text-orange-700 text-sm mt-2 mb-0">
                            L'application a besoin d'un <strong className="text-orange-900">Code (SKU)</strong> unique pour savoir quel produit Podbase correspond à quel produit Shopify.
                            <br/>
                            Si votre produit Shopify n'a pas de SKU, ou si ce SKU n'est pas déclaré dans les réglages de l'app, le traitement échouera.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8 relative z-10">
                        <div>
                            <h3 className="text-lg font-bold flex items-center gap-2 mb-3 text-slate-800">
                                <span className="bg-slate-100 text-slate-600 border border-slate-200 w-6 h-6 rounded-full flex items-center justify-center text-sm">1</span>
                                Côté Shopify (Obligatoire)
                            </h3>
                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-sm space-y-3 text-slate-700">
                                <p>Pour chaque variante de votre "Coque Premium" :</p>
                                <ol className="list-decimal pl-5 space-y-2 text-slate-600 marker:text-slate-400">
                                    <li>Allez dans votre Admin Shopify &gt; Produits.</li>
                                    <li>Ouvrez votre produit "Coque Premium".</li>
                                    <li>Descendez à la section <strong className="text-slate-800">Variantes</strong>.</li>
                                    <li>Cliquez sur "Modifier" pour une variante (ex: iPhone 14).</li>
                                    <li>
                                        Dans le champ <strong className="text-slate-800">SKU (Unité de gestion des stocks)</strong>, entrez un code unique.
                                        <br/>
                                        <em className="text-slate-500">Exemple : <code className="bg-slate-200 px-1 py-0.5 rounded text-slate-700">COQUE-IPHONE14</code></em>
                                    </li>
                                    <li>Sauvegardez.</li>
                                </ol>
                                <p className="text-xs text-slate-500 mt-2">
                                    Répétez pour toutes les variantes (iPhone 15, Samsung S23, etc.).
                                </p>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-lg font-bold flex items-center gap-2 mb-3 text-slate-800">
                                <span className="bg-blue-600 text-white shadow-sm w-6 h-6 rounded-full flex items-center justify-center text-sm">2</span>
                                Côté App (Réglages)
                            </h3>
                            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 text-sm space-y-3 text-slate-700">
                                <p>Une fois les SKU créés dans Shopify, dites à l'app à quoi ils correspondent chez Podbase :</p>
                                <ol className="list-decimal pl-5 space-y-2">
                                    <li>Allez dans l'onglet <strong>Réglages</strong> de cette app.</li>
                                    <li>Dans la section "Mapping Produits", cliquez sur <strong>+ Ajouter une liaison</strong>.</li>
                                    <li>
                                        <strong>Shopify SKU :</strong> Le code que vous venez de créer (ex: <code>COQUE-IPHONE14</code>).
                                    </li>
                                    <li>
                                        <strong>Podbase Product ID :</strong> L'identifiant du produit chez Podbase (ex: <code>tough_phone_case</code>).
                                    </li>
                                    <li>
                                        <strong>Podbase Variant ID :</strong> L'identifiant de la variante (ex: <code>iphone_14</code>).
                                    </li>
                                </ol>
                            </div>
                        </div>
                    </div>

                    <hr className="my-6 border-slate-200" />

                    <h3 className="text-lg font-bold mb-4 text-slate-800">Exemple Concret</h3>
                    <div className="overflow-x-auto rounded-lg border border-slate-200">
                        <table className="min-w-full text-sm text-left text-slate-700">
                            <thead className="bg-slate-50 font-bold text-slate-800 border-b border-slate-200">
                                <tr>
                                    <th className="p-3">Modèle Téléphone</th>
                                    <th className="p-3">SKU à mettre dans Shopify</th>
                                    <th className="p-3">Podbase Product ID</th>
                                    <th className="p-3">Podbase Variant ID</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                                <tr className="hover:bg-slate-50 transition-colors">
                                    <td className="p-3">iPhone 14</td>
                                    <td className="p-3 font-mono text-blue-600">COQUE-IP14</td>
                                    <td className="p-3 font-mono text-slate-600">tough_phone_case</td>
                                    <td className="p-3 font-mono text-slate-600">iphone_14</td>
                                </tr>
                                <tr className="hover:bg-slate-50 transition-colors">
                                    <td className="p-3">iPhone 15 Pro</td>
                                    <td className="p-3 font-mono text-blue-600">COQUE-IP15P</td>
                                    <td className="p-3 font-mono text-slate-600">tough_phone_case</td>
                                    <td className="p-3 font-mono text-slate-600">iphone_15_pro</td>
                                </tr>
                                <tr className="hover:bg-slate-50 transition-colors">
                                    <td className="p-3">Samsung S23</td>
                                    <td className="p-3 font-mono text-blue-600">COQUE-S23</td>
                                    <td className="p-3 font-mono text-slate-600">tough_phone_case</td>
                                    <td className="p-3 font-mono text-slate-600">samsung_s23</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <p className="text-xs text-slate-500 mt-2 relative z-10">
                        * Les IDs Podbase ci-dessus sont des exemples. Vérifiez les IDs exacts dans la documentation Podbase ou via l'onglet "Catalogue" si disponible.
                    </p>
                </div>
            </div>
        )}

        {/* TAB: ORDERS */}
        {activeTab === 'orders' && (
            <div className="space-y-6 animate-fade-in h-[calc(100vh-140px)] flex flex-col">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 shrink-0">
                    <div className="bg-white border border-slate-200 shadow-sm p-4 rounded-2xl flex items-center gap-4 hover:border-blue-300 transition-colors group">
                        <div className="bg-slate-100 p-3 rounded-lg text-slate-500 group-hover:text-blue-600 transition-colors"><Package size={24} /></div>
                        <div>
                            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Total</p>
                            <p className="text-2xl font-bold text-slate-800">{orders.length}</p>
                        </div>
                    </div>
                    <div className="bg-white border border-slate-200 shadow-sm p-4 rounded-2xl flex items-center gap-4 hover:border-yellow-300 transition-colors group">
                        <div className="bg-yellow-50 p-3 rounded-lg text-yellow-600 group-hover:scale-110 transition-transform"><RefreshCw size={24} /></div>
                        <div>
                            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">En attente</p>
                            <p className="text-2xl font-bold text-slate-800">{orders.filter(o => o.status === 'pending').length}</p>
                        </div>
                    </div>
                    <div className="bg-white border border-slate-200 shadow-sm p-4 rounded-2xl flex items-center gap-4 hover:border-green-300 transition-colors group">
                        <div className="bg-green-50 p-3 rounded-lg text-green-600 group-hover:scale-110 transition-transform"><CheckCircle size={24} /></div>
                        <div>
                            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Envoyées</p>
                            <p className="text-2xl font-bold text-slate-800">{orders.filter(o => o.status === 'success' || o.status === 'podbase_sent').length}</p>
                        </div>
                    </div>
                    <div className="bg-white border border-slate-200 shadow-sm p-4 rounded-2xl flex items-center gap-4 hover:border-red-300 transition-colors group">
                        <div className="bg-red-50 p-3 rounded-lg text-red-600 group-hover:scale-110 transition-transform"><AlertTriangle size={24} /></div>
                        <div>
                            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Erreurs</p>
                            <p className="text-2xl font-bold text-slate-800">{orders.filter(o => o.status === 'error' || o.status === 'partial_error').length}</p>
                        </div>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="bg-white border border-slate-200 shadow-sm p-4 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4 shrink-0">
                    <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
                        <button 
                            onClick={handleFetchOrders} 
                            disabled={isFetching || isProcessing}
                            className={`px-4 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 transition-all flex items-center gap-2 font-medium ${isFetching ? 'opacity-50' : ''}`}
                        >
                            <RefreshCw size={18} className={isFetching ? 'animate-spin text-blue-600' : 'text-slate-500'} />
                            <span>Actualiser</span>
                        </button>
                        
                        <div className="relative flex-1 sm:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input 
                                type="text" 
                                placeholder="Rechercher une commande..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder-slate-400"
                            />
                        </div>
                        
                        <div className="relative">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value as any)}
                                className="pl-10 pr-8 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all appearance-none"
                            >
                                <option value="all">Tous les statuts</option>
                                <option value="pending">En attente</option>
                                <option value="success">Terminé</option>
                                <option value="error">Erreur</option>
                            </select>
                        </div>
                    </div>
                    
                    <button 
                        onClick={() => processAllOrders(filteredOrders)}
                        disabled={isProcessing || filteredOrders.length === 0}
                        className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm w-full sm:w-auto px-6 py-2 font-bold rounded-xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        {isProcessing ? <RefreshCw className="animate-spin" size={20} /> : <Play size={20} />}
                        {isProcessing ? 'Traitement en cours...' : `Traiter ${filteredOrders.length} commande(s)`}
                    </button>
                </div>

                {/* Orders Table */}
                <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden flex-1 flex flex-col min-h-0">
                    <div className="overflow-auto flex-1">
                        <table className="min-w-full text-sm text-left relative">
                            <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200 sticky top-0 z-10">
                                <tr>
                                    <th className="p-4 whitespace-nowrap">Commande</th>
                                    <th className="p-4 whitespace-nowrap">Date</th>
                                    <th className="p-4 whitespace-nowrap">Client</th>
                                    <th className="p-4">Articles</th>
                                    <th className="p-4 whitespace-nowrap">Statut</th>
                                    <th className="p-4 text-right whitespace-nowrap">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="p-12 text-center text-slate-500">
                                            <div className="flex flex-col items-center gap-3">
                                                <Box size={48} className="text-slate-300" />
                                                <p>{searchTerm ? "Aucune commande ne correspond à votre recherche." : "Aucune commande chargée."}</p>
                                                {!searchTerm && (
                                                    <button onClick={handleFetchOrders} className="text-blue-600 font-medium hover:underline hover:text-blue-700 transition-colors">
                                                        Synchroniser avec Shopify
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredOrders.map(order => {
                                        const isProcessed = order.status === 'success' || order.status === 'podbase_sent';
                                        return (
                                        <tr key={order.id} className={`hover:bg-slate-50 transition-colors group ${isProcessed ? 'opacity-60 bg-slate-50/50' : ''}`}>
                                            <td className="p-4 font-bold text-slate-800 align-top">
                                                #{order.order_number}
                                            </td>
                                            <td className="p-4 text-slate-500 align-top">
                                                {new Date(order.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="p-4 align-top">
                                                <div className="font-medium text-slate-800">
                                                    {order.shipping_address.first_name} {order.shipping_address.last_name}
                                                </div>
                                                <div className="text-xs text-slate-500">
                                                    {order.shipping_address.city}, {order.shipping_address.country_code}
                                                </div>
                                            </td>
                                            <td className="p-4 align-top">
                                                <div className="space-y-1">
                                                    {order.line_items.map(item => {
                                                        const cropProp = item.properties.find(p => 
                                                            typeof p.value === 'string' && 
                                                            p.value.startsWith('http') && 
                                                            (p.name.toLowerCase().includes('crop') || p.name.toLowerCase().includes('recadr'))
                                                        );
                                                        const imgProp = item.properties.find(p => typeof p.value === 'string' && p.value.startsWith('http'));
                                                        const overriddenUrl = imageOverrides[`${order.id}-${item.id}`];
                                                        const displayUrl = overriddenUrl || cropProp?.value || imgProp?.value;

                                                        return (
                                                            <div key={item.id} className="text-xs bg-white p-2 rounded mb-2 border border-slate-200 flex gap-3 items-start shadow-sm" title={item.sku}>
                                                                {displayUrl ? (
                                                                    <div className="flex-shrink-0 flex flex-col items-center gap-1">
                                                                        <button 
                                                                            onClick={() => setSelectedImage(displayUrl)}
                                                                            className="block border border-slate-200 rounded overflow-hidden hover:border-blue-500 transition-colors cursor-pointer"
                                                                        >
                                                                            <img src={displayUrl} alt="Visual" className="w-12 h-12 object-cover opacity-90 hover:opacity-100 transition-opacity" />
                                                                        </button>
                                                                        <button 
                                                                            onClick={() => {
                                                                                const newUrl = prompt("Entrez la nouvelle URL de l'image (doit être un lien public commençant par http/https) :", displayUrl);
                                                                                if (newUrl && newUrl.startsWith('http')) {
                                                                                    setImageOverrides(prev => ({ ...prev, [`${order.id}-${item.id}`]: newUrl }));
                                                                                }
                                                                            }}
                                                                            className="text-[10px] text-blue-600 hover:text-blue-700 hover:underline mt-1"
                                                                        >
                                                                            Remplacer
                                                                        </button>
                                                                    </div>
                                                                ) : (
                                                                    <div className="flex-shrink-0 flex flex-col items-center gap-1">
                                                                        <div className="w-12 h-12 bg-slate-100 border border-slate-200 rounded flex items-center justify-center text-[10px] text-slate-400 text-center p-1">
                                                                            Pas d'image
                                                                        </div>
                                                                        <button 
                                                                            onClick={() => {
                                                                                const newUrl = prompt("Entrez la nouvelle URL de l'image (doit être un lien public commençant par http/https) :");
                                                                                if (newUrl && newUrl.startsWith('http')) {
                                                                                    setImageOverrides(prev => ({ ...prev, [`${order.id}-${item.id}`]: newUrl }));
                                                                                }
                                                                            }}
                                                                            className="text-[10px] text-blue-600 hover:text-blue-700 hover:underline mt-1"
                                                                        >
                                                                            Ajouter
                                                                        </button>
                                                                    </div>
                                                                )}
                                                                <div>
                                                                    <div><span className="font-bold text-slate-700">{item.quantity}x</span> <span className="text-slate-800">{item.title}</span></div>
                                                                    {item.variant_title && (
                                                                        <div className="text-slate-500 font-medium mt-0.5">
                                                                            {item.variant_title}
                                                                        </div>
                                                                    )}
                                                                    <div className="text-slate-400 mt-0.5 text-[10px] font-mono">SKU: {item.sku}</div>
                                                                    {overriddenUrl && (
                                                                        <div className="text-amber-600 font-bold mt-1 text-[10px] flex items-center gap-1"><AlertTriangle size={10} /> Image remplacée</div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </td>
                                            <td className="p-4 align-top">
                                                {order.status === 'pending' && (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                                                        En attente
                                                    </span>
                                                )}
                                                {order.status === 'processing' && (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-600 border border-blue-200">
                                                        <RefreshCw size={12} className="animate-spin" /> Traitement...
                                                    </span>
                                                )}
                                                {order.status === 'podbase_sent' && (
                                                    <div className="flex flex-col items-start gap-1">
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-600 border border-indigo-200">
                                                            <Package size={12} /> En Production
                                                        </span>
                                                        <span className="text-[10px] text-slate-500">
                                                            {order.statusMessage || 'Envoyé à Podbase'}
                                                        </span>
                                                    </div>
                                                )}
                                                {order.status === 'success' && (
                                                    <div className="flex flex-col items-start gap-1">
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-600 border border-green-200">
                                                            <CheckCircle size={12} /> Expédié
                                                        </span>
                                                        {order.trackingNumber && (
                                                            <a href={`https://podbase.com/track/${order.trackingNumber}`} target="_blank" rel="noreferrer" className="text-[10px] font-mono text-blue-600 hover:text-blue-700 hover:underline flex items-center gap-1">
                                                                Suivi: {order.trackingNumber}
                                                            </a>
                                                        )}
                                                    </div>
                                                )}
                                                {order.status === 'error' && (
                                                    <div className="flex flex-col items-start gap-1 max-w-[250px]">
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-600 border border-red-200">
                                                            <XCircle size={12} /> Erreur
                                                        </span>
                                                        {order.statusMessage && (
                                                            <span className="text-[11px] text-red-600 leading-tight bg-red-50 p-1.5 rounded border border-red-100 w-full break-words">
                                                                {order.statusMessage}
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                                {order.status === 'partial_error' && (
                                                    <div className="flex flex-col items-start gap-1 max-w-[250px]">
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-600 border border-amber-200">
                                                            <AlertTriangle size={12} /> Partiel
                                                        </span>
                                                        {order.statusMessage && (
                                                            <span className="text-[11px] text-amber-600 leading-tight bg-amber-50 p-1.5 rounded border border-amber-100 w-full break-words">
                                                                {order.statusMessage}
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="p-4 text-right align-top">
                                                {order.status === 'podbase_sent' || order.status === 'partial_error' ? (
                                                    <button 
                                                        onClick={() => validateOrder(order)}
                                                        disabled={isProcessing || order.status === 'processing'}
                                                        className="text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed px-3 py-1.5 rounded transition flex items-center gap-1 ml-auto shadow-sm"
                                                    >
                                                        <RefreshCw size={14} /> Valider / Sync
                                                    </button>
                                                ) : (
                                                    <div className="flex justify-end gap-2">
                                                        {order.status === 'pending' && (
                                                            <>
                                                                <button
                                                                    onClick={() => checkOrderStatus(order)}
                                                                    className="text-xs text-slate-500 hover:text-blue-600 underline px-2 transition-colors"
                                                                    title="Vérifier si cette commande existe déjà chez Podbase"
                                                                >
                                                                    Vérifier
                                                                </button>
                                                                <button
                                                                    onClick={() => manualLinkOrder(order)}
                                                                    className="text-xs text-slate-500 hover:text-blue-600 underline px-2 transition-colors"
                                                                    title="Lier manuellement un ID Podbase (ex: PBO-123)"
                                                                >
                                                                    Lier ID
                                                                </button>
                                                            </>
                                                        )}
                                                        <button 
                                                            onClick={() => processSingleOrder(order, catalog)}
                                                            disabled={isProcessing || order.status === 'processing' || order.status === 'success'}
                                                            className={`text-sm font-medium px-3 py-1.5 rounded transition border ${
                                                                order.status === 'success' 
                                                                    ? 'text-slate-400 border-transparent cursor-not-allowed' 
                                                                    : 'text-blue-600 border-blue-200 hover:bg-blue-50 hover:border-blue-300 shadow-sm'
                                                            }`}
                                                        >
                                                            {order.status === 'success' ? 'Terminé' : order.status === 'error' ? 'Réessayer' : 'Envoyer en Prod'}
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    )})
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Logs Drawer / Section */}
                <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden text-slate-700 font-mono text-sm shrink-0 h-48 flex flex-col relative">
                    <div className="p-3 bg-slate-50 border-b border-slate-200 font-bold text-slate-800 flex items-center justify-between shrink-0 relative z-10">
                        <div className="flex items-center gap-2">
                            <span className="text-slate-600">Journal d'activités</span>
                            {isProcessing && <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse shadow-sm"></span>}
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-xs text-slate-500">{logs.length} entrées</span>
                            {logs.length > 0 && (
                                <button 
                                    onClick={() => setLogs([])}
                                    className="text-xs text-slate-400 hover:text-slate-600 transition-colors"
                                >
                                    Effacer
                                </button>
                            )}
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-2 relative z-10 custom-scrollbar">
                        {logs.length === 0 && <span className="text-slate-400 italic">Aucune activité récente...</span>}
                        {logs.map(log => (
                            <div key={log.id} className="flex gap-3 text-xs">
                                <span className="text-slate-500 shrink-0 w-16">{log.timestamp.toLocaleTimeString()}</span>
                                <span className={`font-bold shrink-0 w-24 ${
                                    log.status === 'error' ? 'text-red-600' :
                                    log.status === 'success' ? 'text-green-600' :
                                    log.status === 'processing' ? 'text-blue-600' : 'text-yellow-600'
                                }`}>
                                    [{log.status.toUpperCase()}]
                                </span>
                                <span className="font-bold shrink-0 w-16 text-slate-700">{log.orderNumber}</span>
                                <span className="break-all text-slate-600">{log.message}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        )}
      </main>

      {/* Photo Viewer Modal */}
      {selectedImage && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-4xl max-h-full">
            <button 
              className="absolute -top-10 right-0 text-white hover:text-slate-300 transition-colors"
              onClick={() => setSelectedImage(null)}
            >
              <X size={32} />
            </button>
            <img 
              src={selectedImage} 
              alt="Preview" 
              className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

export default App;
