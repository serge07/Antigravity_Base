import React, { createContext, useContext, useEffect, useState } from 'react';
import Purchases, { CustomerInfo, LOG_LEVEL } from 'react-native-purchases';
import { useAuth } from './AuthContext';

interface SubscriptionContextType {
    customerInfo: CustomerInfo | null;
    isSubscribed: boolean;
    isInFreeTrial: boolean;
    loading: boolean;
    purchasePackage: (pack: any) => Promise<void>;
}

const SubscriptionContext = createContext<SubscriptionContextType>({} as SubscriptionContextType);
export const useSubscription = () => useContext(SubscriptionContext);

const RC_API_KEY = "YOUR_REVENUECAT_API_KEY"; // Platform specific switch needed IRL

export const SubscriptionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initRevenueCat = async () => {
            Purchases.setLogLevel(LOG_LEVEL.DEBUG);
            Purchases.configure({ apiKey: RC_API_KEY, appUserID: user?.uid });

            try {
                const info = await Purchases.getCustomerInfo();
                setCustomerInfo(info);
            } catch (e) {
                console.error("Failed to get customer info", e);
            }
            setLoading(false);
        };

        if (user) {
            initRevenueCat();
        } else {
            setLoading(false);
        }
    }, [user]);

    const purchasePackage = async (pack: any) => {
        try {
            setLoading(true);
            const { customerInfo } = await Purchases.purchasePackage(pack);
            setCustomerInfo(customerInfo);
        } catch (e: any) {
            if (!e.userCancelled) {
                console.error("Purchase error", e);
            }
        } finally {
            setLoading(false);
        }
    };

    // Determine active status: active entitlements mean they have paid OR have a valid trial
    const isSubscribed = typeof customerInfo?.entitlements.active['PremiumAccess'] !== "undefined";
    const isInFreeTrial = false; // Add logic here to track a 14-day flag against the 'firstSeen' date if handled custom, or rely wholly on the RC introductory price flag

    return (
        <SubscriptionContext.Provider value={{ customerInfo, isSubscribed, isInFreeTrial, loading, purchasePackage }}>
            {children}
        </SubscriptionContext.Provider>
    );
};
