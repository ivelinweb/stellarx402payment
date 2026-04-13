import { l as SupportedPaymentKind, P as PaymentPayload, b as PaymentRequirements, V as VerifyResponse, S as SettleResponse } from './types-CDiXbgb8.js';

interface FacilitatorConfig {
    url: string;
    createAuthHeaders?: () => Promise<{
        verify: Record<string, string>;
        settle: Record<string, string>;
        supported: Record<string, string>;
    }>;
}
interface SupportedResponse {
    kinds: SupportedPaymentKind[];
    extensions?: string[];
    signers?: Record<string, string[]>;
}
declare function useFacilitator(facilitator?: FacilitatorConfig): {
    verify: (payload: PaymentPayload, paymentRequirements: PaymentRequirements) => Promise<VerifyResponse>;
    settle: (payload: PaymentPayload, paymentRequirements: PaymentRequirements) => Promise<SettleResponse>;
    supported: () => Promise<SupportedResponse>;
};

export { type FacilitatorConfig as F, type SupportedResponse as S, useFacilitator as u };
