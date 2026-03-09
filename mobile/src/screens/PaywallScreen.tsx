import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import Purchases, { PurchasesOffering } from 'react-native-purchases';
import { useSubscription } from '../context/SubscriptionContext';

export const PaywallScreen = () => {
    const { purchasePackage, loading } = useSubscription();
    const [offering, setOffering] = useState<PurchasesOffering | null>(null);

    useEffect(() => {
        const fetchOfferings = async () => {
            try {
                const offerings = await Purchases.getOfferings();
                if (offerings.current !== null) {
                    setOffering(offerings.current);
                }
            } catch (e) {
                console.error("Error fetching offerings", e);
            }
        };
        fetchOfferings();
    }, []);

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Unlock Premium Market Alerts</Text>
            <Text style={styles.subtitle}>
                Get near real-time insights for Crypto and Stocks delivered right to your chat feed.
            </Text>

            <View style={styles.card}>
                <Text style={styles.cardTitle}>14-Day Free Trial</Text>
                <Text style={styles.cardDesc}>Then {offering?.monthly?.product.priceString}/month</Text>

                <TouchableOpacity
                    style={styles.button}
                    onPress={() => offering?.monthly && purchasePackage(offering.monthly)}
                >
                    <Text style={styles.buttonText}>Start Free Trial</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    container: { flex: 1, padding: 20, backgroundColor: '#f8f9fa', justifyContent: 'center' },
    title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 10 },
    subtitle: { fontSize: 16, textAlign: 'center', color: '#6c757d', marginBottom: 40 },
    card: { backgroundColor: '#fff', padding: 20, borderRadius: 12, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
    cardTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
    cardDesc: { fontSize: 16, color: '#495057', textAlign: 'center', marginBottom: 20 },
    button: { backgroundColor: '#007bff', padding: 15, borderRadius: 8, alignItems: 'center' },
    buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' }
});
