import http, { type ApiResponse } from "@/lib/http";
import { normalizeApiError } from "./bookingApi";
import type { LedgerType, WalletData, WalletEligibilityData } from "@/types/payment";

export interface WalletParams {
  page?: number;
  limit?: number;
  type?: LedgerType | string;
}

export const walletApi = {
  async get(params: WalletParams = {}): Promise<WalletData> {
    try {
      const { data } = await http.get<ApiResponse<WalletData>>("/wallet", { params });
      return data.data;
    } catch (err) {
      throw normalizeApiError(err);
    }
  },
  async getEligibility(serviceId?: string, subtotal?: number): Promise<WalletEligibilityData> {
    try {
      const { data } = await http.get<ApiResponse<WalletEligibilityData>>("/wallet/eligibility", {
        params: { serviceId, subtotal },
      });
      return data.data;
    } catch (err) {
      throw normalizeApiError(err);
    }
  },
};
