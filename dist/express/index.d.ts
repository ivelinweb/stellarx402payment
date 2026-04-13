import { RequestHandler } from 'express';
import { h as StellarNetwork } from '../types-CDiXbgb8.js';
import { F as FacilitatorConfig } from '../facilitator-uLkkDU6l.js';
import 'zod';

interface RouteConfig {
    price: string;
    asset?: string;
    description?: string;
    mimeType?: string;
    maxTimeoutSeconds?: number;
}
type RoutesConfig = Record<string, RouteConfig>;
interface PaymentMiddlewareConfig {
    payTo: string;
    routes: RoutesConfig;
    facilitator?: FacilitatorConfig;
    network?: StellarNetwork;
    asset?: string;
}
declare function paymentMiddleware(config: PaymentMiddlewareConfig): RequestHandler;

export { FacilitatorConfig, type PaymentMiddlewareConfig, type RouteConfig, type RoutesConfig, StellarNetwork, paymentMiddleware };
