import React, { useEffect, useState } from 'react';
import { View, FlatList, StyleSheet, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { collection, query, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { db } from '../../firebaseConfig';
import { useSubscription } from '../context/SubscriptionContext';
import { PaywallScreen } from './PaywallScreen';
import { AlertMessage, MessageBubble } from '../components/MessageBubble';

export const ChatFeedScreen = () => {
    const { isSubscribed, loading: subLoading } = useSubscription();
    const [messages, setMessages] = useState<AlertMessage[]>([]);
    const [mode, setMode] = useState<'summary' | 'detail'>('summary');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isSubscribed) return;

        // Real-Time Listener to Firestore "alerts" collection
        const q = query(collection(db, 'alerts'), orderBy('timestamp', 'desc'), limit(50));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const newMessages = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as AlertMessage[];

            setMessages(newMessages);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [isSubscribed]);

    if (subLoading) return <View style={styles.center}><ActivityIndicator size="large" /></View>;
    if (!isSubscribed) return <PaywallScreen />;

    return (
        <View style={styles.container}>
            {/* Global Toggle Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Market Alerts</Text>
                <View style={styles.toggleContainer}>
                    <TouchableOpacity
                        style={[styles.toggleBtn, mode === 'summary' && styles.activeToggle]}
                        onPress={() => setMode('summary')}
                    >
                        <Text style={[styles.toggleText, mode === 'summary' && styles.activeToggleText]}>Summary</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.toggleBtn, mode === 'detail' && styles.activeToggle]}
                        onPress={() => setMode('detail')}
                    >
                        <Text style={[styles.toggleText, mode === 'detail' && styles.activeToggleText]}>Detail</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Chat Feed */}
            {loading ? (
                <ActivityIndicator style={styles.loader} />
            ) : (
                <FlatList
                    data={messages}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => <MessageBubble message={item} globalMode={mode} />}
                    inverted={true} // new messages appear at bottom (standard chat)
                    contentContainerStyle={styles.listContent}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    container: { flex: 1, backgroundColor: '#f8f9fa', paddingTop: 50 },
    header: {
        paddingHorizontal: 20,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderColor: '#e9ecef',
        backgroundColor: '#fff',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 10,
    },
    headerTitle: { fontSize: 20, fontWeight: 'bold' },
    toggleContainer: { flexDirection: 'row', backgroundColor: '#e9ecef', borderRadius: 20, padding: 3 },
    toggleBtn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 18 },
    activeToggle: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 },
    toggleText: { fontSize: 13, fontWeight: '500', color: '#6c757d' },
    activeToggleText: { color: '#212529', fontWeight: 'bold' },
    loader: { marginTop: 40 },
    listContent: { paddingVertical: 20 }
});
