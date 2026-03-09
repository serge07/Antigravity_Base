import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, LayoutAnimation } from 'react-native';

export interface AlertMessage {
    id: string;
    asset: string;
    summary_text: string;
    detail_text: string;
    type: string;
    timestamp: any;
}

interface Props {
    message: AlertMessage;
    globalMode: 'summary' | 'detail';
}

export const MessageBubble: React.FC<Props> = ({ message, globalMode }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    const toggleExpand = () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setIsExpanded(!isExpanded);
    };

    const showDetail = globalMode === 'detail' || isExpanded;

    return (
        <TouchableOpacity onPress={toggleExpand} activeOpacity={0.8} style={styles.bubble}>
            <View style={styles.header}>
                <Text style={styles.asset}>{message.asset}</Text>
                <Text style={styles.type}>• {message.type.replace('_', ' ').toUpperCase()}</Text>
            </View>

            {/* Always show summary in summary mode unless expanded manually */}
            {(!showDetail || isExpanded) && (
                <Text style={[styles.text, styles.summaryText]}>{message.summary_text}</Text>
            )}

            {/* Show detail if globally toggled or tapped inline */}
            {showDetail && (
                <View style={styles.detailContainer}>
                    <Text style={[styles.text, styles.detailText]}>{message.detail_text}</Text>
                </View>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    bubble: {
        backgroundColor: '#ffffff',
        padding: 15,
        borderRadius: 12,
        marginBottom: 12,
        marginHorizontal: 16,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    asset: {
        fontWeight: 'bold',
        fontSize: 16,
        color: '#343a40',
    },
    type: {
        fontSize: 12,
        color: '#adb5bd',
        marginLeft: 6,
    },
    text: {
        fontSize: 15,
        color: '#495057',
        lineHeight: 22,
    },
    summaryText: {
        fontWeight: '500',
    },
    detailContainer: {
        marginTop: 10,
        paddingTop: 10,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderColor: '#e9ecef',
    },
    detailText: {
        fontWeight: '400',
    }
});
