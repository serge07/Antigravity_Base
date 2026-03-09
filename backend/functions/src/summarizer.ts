import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import OpenAI from 'openai';

// Ensure you set this environment variable in Firebase Config
// firebase functions:config:set openai.api_key="YOUR_API_KEY"
const openai = new OpenAI({
    apiKey: functions.config().openai?.api_key || 'DUMMY_KEY_FOR_LOCAL_TESTING',
});

// Triggered when the Watcher publishes a message
export const summarizer = functions.pubsub
    .topic('raw-market-events')
    .onPublish(async (message, context) => {
        try {
            const payload = message.json;
            console.log(`Received raw event for ${payload.symbol}:`, payload);

            // 1. Call LLM for Summarization
            const prompt = `You are an expert financial analyst. 
      Analyze this breaking market event: ${JSON.stringify(payload)}
      
      Generate a JSON response with exactly two keys:
      1. "summary_text": A punchy, 2-sentence summary highlighting the immediate action or risk.
      2. "detail_text": A bulleted breakdown explaining the "why", potential market impact, and technical levels if applicable.`;

            const completion = await openai.chat.completions.create({
                messages: [{ role: 'user', content: prompt }],
                model: 'gpt-4-turbo-preview', // Or gpt-4o-mini depending on latency needs
                response_format: { type: 'json_object' },
            });

            const responseContent = completion.choices[0]?.message?.content;
            if (!responseContent) throw new Error('No content returned from OpenAI');

            const { summary_text, detail_text } = JSON.parse(responseContent);

            // 2. Write to Real-time Database (Firestore)
            const messageDoc = {
                asset: payload.symbol,
                summary_text,
                detail_text,
                type: payload.type,
                timestamp: admin.firestore.FieldValue.serverTimestamp(),
                rawEventId: context.eventId,
            };

            await admin.firestore().collection('alerts').add(messageDoc);
            console.log(`Successfully generated and saved alert for ${payload.symbol}`);

        } catch (error) {
            console.error('Error in summarizer:', error);
        }
    });
