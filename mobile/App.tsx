import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { AuthProvider } from './src/context/AuthContext';
import { SubscriptionProvider } from './src/context/SubscriptionContext';
import { ChatFeedScreen } from './src/screens/ChatFeedScreen';

export default function App() {
    return (
        <AuthProvider>
            <SubscriptionProvider>
                <View style={styles.container}>
                    <ChatFeedScreen />
                    <StatusBar style="auto" />
                </View>
            </SubscriptionProvider>
        </AuthProvider>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
});
